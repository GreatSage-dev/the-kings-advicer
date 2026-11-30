#!/usr/bin/env node
/**
 * query-brain.mjs — Offline query engine for The King's Advicer knowledge graph.
 * Queries bundled 3,867 genuine unique winners (1,005 outside + 302 C11-B + 60 C10-B + 2,500 DoraHacks/Devfolio ecosystem)
 * + 22 GitHub workflow forensics + 1,281-node Graphify graph.
 *
 * Examples:
 *   node scripts/query-brain.mjs --stats
 *   node scripts/query-brain.mjs --tracks "World ID,Uniswap v4,Circle USDC,Open Innovation"
 *   node scripts/query-brain.mjs --tracks "Church Ops & Admin,Discipleship & Bible Study,Sermon Clipper,Care & Community"
 *   node scripts/query-brain.mjs --workflow C2
 *   node scripts/query-brain.mjs --condition C10B --limit 8
 *   node scripts/query-brain.mjs --framing F2 --query "voice"
 *   node scripts/query-brain.mjs --neighbors "creat_premise_inversion"
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "data");
const WINNERS_PATH = path.join(DATA_DIR, "outside_winners_1005.json");
const COMMUNITY_WINNERS_PATH = path.join(DATA_DIR, "community_meme_winners_302.json");
const VERTICAL_WINNERS_PATH = path.join(DATA_DIR, "vertical_practitioner_60.json");
const ECOSYSTEM_WINNERS_PATH = path.join(DATA_DIR, "ecosystem_winners_2500.json");
const WORKFLOW_FORENSICS_PATH = path.join(DATA_DIR, "workflow_forensics_22.json");
const GRAPH_PATH = path.join(DATA_DIR, "graph.json");

const CONDITION_ALIASES = {
  c1: "cond_c1_tabletop_spectacle",
  c2: "cond_c2_day_zero_primitive",
  c3: "cond_c3_venture_incubator",
  c4: "cond_c4_medium_theme_jam",
  c5: "cond_c5_enterprise_fintech",
  c6: "cond_c6_scientific_edge_hw",
  c7: "cond_c7_deterministic_benchmark",
  c8: "cond_c8_design_vibecoding",
  c9: "cond_c9_ml_leaderboard",
  c10: "cond_c10_conservative_corp",
  c10b: "cond_c10b_vertical_practitioner",
  c11: "cond_c11_zero_sponsor_open",
  c11b: "cond_c11b_community_meme_sprint",
};

const FRAMING_ALIASES = {
  f1: "frame_f1_giant_compression",
  f2: "frame_f2_polarity_flip",
  f3: "frame_f3_crime_scene_denominator",
  f4: "frame_f4_unacceptable_dilemma",
  f5: "frame_f5_physical_verb_dare",
  f6: "frame_f6_trojan_indirect_value",
  f7: "frame_f7_disarming_honesty_refusal",
};

function parseArgs(argv) {
  const args = { limit: 10, explicitLimit: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--stats") args.stats = true;
    else if (k === "--json") args.json = true;
    else if (k === "--condition" && argv[i + 1]) args.condition = argv[++i];
    else if (k === "--framing" && argv[i + 1]) args.framing = argv[++i];
    else if (k === "--creativity" && argv[i + 1]) args.creativity = argv[++i];
    else if (k === "--precedent" && argv[i + 1]) args.precedent = argv[++i];
    else if (k === "--scamper" && argv[i + 1]) args.scamper = argv[++i];
    else if (k === "--query" && argv[i + 1]) args.query = argv[++i];
    else if (k === "--neighbors" && argv[i + 1]) args.neighbors = argv[++i];
    else if (k === "--tracks" && argv[i + 1]) args.tracks = argv[++i];
    else if (k === "--workflow") {
      const next = argv[i + 1];
      args.workflow = next && !next.startsWith("--") ? argv[++i] : "all";
    } else if (k === "--limit" && argv[i + 1]) {
      args.limit = Math.max(1, parseInt(argv[++i], 10) || 10);
      args.explicitLimit = true;
    }
  }
  return args;
}

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing bundled data file: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function resolveAlias(val, map) {
  if (!val) return null;
  const low = val.trim().toLowerCase();
  return map[low] || val.trim();
}

function computeStats(outsideWinners, graph, communityWinners = [], verticalWinners = [], workflowForensics = [], ecosystemWinners = []) {
  const combined = [...outsideWinners, ...communityWinners, ...verticalWinners, ...ecosystemWinners];
  const countBy = (arr, key) => {
    const out = {};
    for (const item of arr) {
      const k = item[key] || "unknown";
      out[k] = (out[k] || 0) + 1;
    }
    return Object.fromEntries(Object.entries(out).sort((a, b) => b[1] - a[1]));
  };
  return {
    total_outside_winners: outsideWinners.length,
    total_community_winners: communityWinners.length,
    total_vertical_winners: verticalWinners.length,
    total_ecosystem_winners: ecosystemWinners.length,
    total_combined_winners: combined.length,
    total_workflow_forensics_repos: workflowForensics.length,
    graph_nodes: (graph.nodes || []).length,
    graph_edges: (graph.links || []).length,
    by_condition: countBy(combined, "condition"),
    by_framing_outside_only: countBy(outsideWinners, "framing_formula"),
    by_creativity: countBy(combined, "creativity_type"),
    by_precedent: countBy(combined, "precedent_strategy"),
    by_sponsor_benefit: countBy(combined, "sponsor_benefit"),
    workflow_by_built_first: countBy(workflowForensics, "built_first"),
  };
}

function getNeighbors(graph, nodeQuery, limit) {
  const nodes = graph.nodes || [];
  const links = graph.links || [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const lowQ = nodeQuery.toLowerCase();
  const targetNode =
    nodeMap.get(nodeQuery) ||
    nodes.find((n) => (n.label || "").toLowerCase().includes(lowQ) || n.id.toLowerCase().includes(lowQ));

  if (!targetNode) {
    return { error: `No graph node matched '${nodeQuery}'`, matches: [] };
  }
  const connected = [];
  for (const e of links) {
    if (e.source === targetNode.id) {
      const other = nodeMap.get(e.target);
      connected.push({ direction: "out", relation: e.relation, id: e.target, label: other?.label || e.target, confidence: e.confidence });
    } else if (e.target === targetNode.id) {
      const other = nodeMap.get(e.source);
      connected.push({ direction: "in", relation: e.relation, id: e.source, label: other?.label || e.source, confidence: e.confidence });
    }
  }
  return {
    node: { id: targetNode.id, label: targetNode.label, source_file: targetNode.source_file, community: targetNode.community },
    total_edges: connected.length,
    sample_neighbors: connected.slice(0, limit),
  };
}

const LAYER_RULES = [
  {
    name: "Layer 1 (Ingress / Identity / Voice / Sensing)",
    keywords: [
      "voice", "elevenlabs", "world id", "worldcoin", "tlsnotary", "zkpass",
      "privy", "dynamic", "lit", "camera", "vision", "sensor", "hardware",
      "telegram", "whatsapp", "nfc", "qr",
    ],
  },
  {
    name: "Layer 2 (Core Compute / Hook / ZK / Model / Enclave)",
    keywords: [
      "uniswap", "hook", "fhe", "fhenix", "inca", "inco", "aztec", "noir",
      "risc zero", "succinct", "sp1", "stylus", "eigenlayer", "avs", "tee",
      "phala", "marlin", "openai", "anthropic", "claude", "mistral", "gemini",
      "vlm", "llm", "agent", "langgraph", "mcp",
    ],
  },
  {
    name: "Layer 3 (Settlement / Storage / Cross-Chain / Rail)",
    keywords: [
      "circle", "usdc", "stripe", "plaid", "layerzero", "wormhole",
      "chainlink", "ccip", "walrus", "filecoin", "arweave", "celestia",
      "avail", "supabase", "neon", "cloudflare", "base", "solana", "sui",
      "aptos", "arbitrum", "optimism", "polygon",
    ],
  },
];

const BAIT_KEYWORDS = [
  "open track", "open innovation", "open ai", "general",
  "best ai", "ai wrapper", "anything", "social",
];

const SPECIFIC_PRIMITIVE_KEYWORDS = [
  "world id", "worldcoin", "tlsnotary", "zkpass", "elevenlabs", "camera",
  "sensor", "hardware", "uniswap", "hook", "fhe", "fhenix", "aztec", "noir",
  "risc zero", "succinct", "sp1", "stylus", "eigenlayer", "tee", "phala",
  "marlin", "circle", "usdc", "stripe", "plaid", "layerzero", "wormhole",
  "chainlink", "ccip", "walrus", "filecoin", "arweave", "celestia", "supabase",
  "neon", "cloudflare", "solana", "sui", "aptos", "arbitrum", "optimism", "polygon",
  "rust", "zk",
];

const TRACK_STOPWORDS = new Set([
  "track", "best", "use", "open", "for", "the", "and", "with",
  "api", "sdk", "innovation", "general", "bounty", "prize", "main",
]);

const VERTICAL_DOMAIN_KEYWORDS = [
  "church", "ministry", "discipleship", "pastoral", "care", "evangelism",
  "outreach", "operations", "ops", "admin", "nonprofit", "civic", "social good",
  "accessibility", "translation", "education", "edtech", "classroom", "teacher",
  "health", "clinical", "nursing", "clinic", "legal", "justice", "smb", "volunteer",
  "bible", "sermon", "faith", "community",
];

const VERTICAL_CROWD_BAIT_KEYWORDS = [
  "bible study", "devotional", "sermon clip", "sermon summary", "sermon repurpos",
  "chatbot", "companion", "prayer bot", "chms rebuild", "open track",
  "open innovation", "general", "best ai", "ai wrapper", "anything",
];

const VERTICAL_SNIPER_KEYWORDS = [
  "ops", "operations", "admin", "translation", "accessibility", "care",
  "governance", "legal", "clinical", "nonprofit", "outreach", "civic",
  "nursing", "smb", "volunteer",
];

const MAIN_CROWD_RE = /\b(main\s*track|mainnet\s*track|grand\s*prize|overall\s*track|open\s*track|open\s*innovation|general\s*track|best\s*ai|ai\s*wrapper)\b/i;
const BOUNTY_HINT_RE = /\b(bounty|sponsor|challenge|partner)\b/i;

function parseTrackEntry(rawItem) {
  const bracketMatch = rawItem.match(/\[([^\]]+)\]/);
  const track = rawItem.replace(/\[[^\]]*\]/g, "").trim();
  let submissions = null;
  let prize_usd = null;
  let slots = null;
  if (bracketMatch) {
    const meta = bracketMatch[1];
    const subsMatch = meta.match(/\bsubs?\s*=\s*(\d+)/i);
    const prizeMatch = meta.match(/\bprize\s*=\s*\$?([\d,]+(?:\.\d+)?)/i);
    const slotsMatch = meta.match(/\bslots?\s*=\s*(\d+)/i);
    if (subsMatch) submissions = parseInt(subsMatch[1], 10);
    if (prizeMatch) prize_usd = parseFloat(prizeMatch[1].replace(/,/g, ""));
    if (slotsMatch) slots = Math.max(1, parseInt(slotsMatch[1], 10));
    else if (submissions !== null) slots = 1;
  }
  const subs_per_slot =
    submissions !== null && slots !== null && slots > 0
      ? Number((submissions / slots).toFixed(1))
      : null;
  const ev_per_entry =
    submissions !== null && submissions > 0 && prize_usd !== null
      ? Number((prize_usd / submissions).toFixed(2))
      : null;
  return { track, submissions, prize_usd, slots, subs_per_slot, ev_per_entry };
}

function hasKeyword(text, kw) {
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

/**
 * Classifies candidate hackathon tracks/sponsors into atomic stack layers,
 * flags crowd-bait tracks, parses [subs=N, prize=$X, slots=K] EV metadata,
 * prevents unknown non-SDK tracks from defaulting to HIGH_EV_SNIPER, detects
 * C10-B vertical rooms, and recommends an optimal focus stack.
 */
function analyzeTracks(tracksCsv, winners) {
  const parsedEntries = tracksCsv.split(/,(?![^\[]*\])/).map((s) => s.trim()).filter(Boolean).map(parseTrackEntry);
  const trackNames = parsedEntries.map((e) => e.track);
  const analyzed = parsedEntries.map(({ track, submissions, prize_usd, slots, subs_per_slot, ev_per_entry }) => {
    const matchedLayer = LAYER_RULES.find((rule) => rule.keywords.some((kw) => hasKeyword(track, kw)));
    const layer = matchedLayer ? matchedLayer.name : "Main / Domain Track";
    const isSpecificPrimitive = SPECIFIC_PRIMITIVE_KEYWORDS.some((kw) => hasKeyword(track, kw));
    const isBait = BAIT_KEYWORDS.some((kw) => hasKeyword(track, kw)) && !isSpecificPrimitive;

    let crowding_risk;
    const density = subs_per_slot !== null ? subs_per_slot : submissions;
    if (density !== null) {
      if (density >= 40) crowding_risk = "HIGH_CROWD_BAIT";
      else if (density <= 15) crowding_risk = "HIGH_EV_SNIPER";
      else crowding_risk = "MODERATE_CROWD";
    } else if (isBait || (MAIN_CROWD_RE.test(track) && !isSpecificPrimitive)) {
      crowding_risk = "HIGH_CROWD_BAIT";
    } else if (isSpecificPrimitive) {
      crowding_risk = "HIGH_EV_SNIPER";
    } else if (BOUNTY_HINT_RE.test(track)) {
      crowding_risk = "LIKELY_LOW_CROWD_VERIFY";
    } else {
      crowding_risk = "UNKNOWN_CROWDING_VERIFY";
    }

    const lowTrack = track.toLowerCase();
    const tokens = lowTrack.split(/[^a-z0-9]+/).filter((t) => t.length >= 2 && !TRACK_STOPWORDS.has(t));
    let matchedWinners = winners.filter((w) => {
      const hay = `${w.project} ${w.section} ${w.raw_idea} ${w.precedent} ${w.domain || ""} ${w.rail_bridged || ""} ${w.event || ""}`.toLowerCase();
      return hay.includes(lowTrack);
    });
    if (matchedWinners.length === 0 && tokens.length > 0) {
      matchedWinners = winners.filter((w) => {
        const hay = `${w.project} ${w.section} ${w.raw_idea} ${w.precedent} ${w.domain || ""} ${w.rail_bridged || ""} ${w.event || ""}`.toLowerCase();
        return tokens.some((tok) => hasKeyword(hay, tok));
      });
    }

    return {
      track,
      layer,
      crowding_risk,
      submissions,
      prize_usd,
      slots,
      subs_per_slot,
      ev_per_entry,
      matching_winners_count: matchedWinners.length,
      sample_precedents: matchedWinners.slice(0, 3).map((w) => ({
        id: w.id,
        project: w.project,
        framing_formula: w.framing_formula,
      })),
    };
  });

  const isVerticalNoSdkRoom =
    analyzed.length > 0 &&
    analyzed.every((a) => a.layer === "Main / Domain Track") &&
    trackNames.some((t) => VERTICAL_DOMAIN_KEYWORDS.some((kw) => hasKeyword(t, kw)));

  const track_mode = isVerticalNoSdkRoom ? "vertical_practitioner_no_sdk" : "sdk_3_layer_stack";
  const warnings = [];

  if (isVerticalNoSdkRoom) {
    for (const a of analyzed) {
      a.layer = "Vertical Domain Track";
      if (a.submissions === null) {
        const lowT = a.track.toLowerCase();
        const isVerticalBait =
          VERTICAL_CROWD_BAIT_KEYWORDS.some((kw) => lowT.includes(kw)) ||
          BAIT_KEYWORDS.some((kw) => hasKeyword(a.track, kw)) ||
          MAIN_CROWD_RE.test(a.track);
        a.crowding_risk = isVerticalBait ? "HIGH_CROWD_BAIT" : "HIGH_EV_SNIPER";
      }
    }

    const sniperTracks = analyzed
      .filter((a) => a.crowding_risk === "HIGH_EV_SNIPER")
      .sort((a, b) => (b.ev_per_entry ?? -1) - (a.ev_per_entry ?? -1));
    const moderateTracks = analyzed
      .filter((a) => a.crowding_risk === "MODERATE_CROWD")
      .sort((a, b) => (b.ev_per_entry ?? -1) - (a.ev_per_entry ?? -1));
    const primaryPick =
      sniperTracks.find((a) => VERTICAL_SNIPER_KEYWORDS.some((kw) => hasKeyword(a.track, kw))) ||
      sniperTracks[0] ||
      moderateTracks[0] ||
      analyzed[0] ||
      null;
    const selectedStack = primaryPick ? [primaryPick.track] : [];

    warnings.push(
      "No-SDK Vertical Practitioner Room (C10-B) detected: skip 3-layer crypto/SDK stacking. Run Judge-Company Collision Check first, bridge an existing zero-IT rail (Planning Center/CSV/SMS/WhatsApp/YouTube/FHIR), enforce HITL approval + server-side RBAC/PII masking, and keep hosting <= $20/mo."
    );
    const baitTracks = analyzed.filter((a) => a.crowding_risk === "HIGH_CROWD_BAIT");
    if (baitTracks.length > 0) {
      warnings.push(
        `Crowd-Bait Warning: ${baitTracks.map((b) => b.track).join(", ")} flagged HIGH_CROWD_BAIT — avoid generic standalone devotional/chatbot/sermon-clipper wrappers here.`
      );
    }

    return {
      track_mode,
      input_tracks: trackNames,
      analyzed,
      stack_recommendation: {
        main_or_domain_track: primaryPick ? primaryPick.track : null,
        recommended_primary_track: primaryPick ? primaryPick.track : null,
        layer_1_ingress: null,
        layer_2_compute: null,
        layer_3_settlement: null,
        selected_stack: selectedStack,
      },
      warnings,
    };
  }

  const pickBest = (layerName) =>
    analyzed.find((a) => a.layer === layerName && a.crowding_risk === "HIGH_EV_SNIPER") ||
    analyzed.find((a) => a.layer === layerName && layerName !== "Main / Domain Track") ||
    null;

  const domainCandidates = analyzed
    .filter((a) => a.layer === "Main / Domain Track" && a.crowding_risk !== "HIGH_CROWD_BAIT")
    .sort((a, b) => {
      const rank = { HIGH_EV_SNIPER: 3, LIKELY_LOW_CROWD_VERIFY: 2, MODERATE_CROWD: 1, UNKNOWN_CROWDING_VERIFY: 0 };
      const diff = (rank[b.crowding_risk] || 0) - (rank[a.crowding_risk] || 0);
      if (diff !== 0) return diff;
      return (b.ev_per_entry ?? -1) - (a.ev_per_entry ?? -1);
    });
  const mainPick =
    domainCandidates.find((a) => a.crowding_risk === "HIGH_EV_SNIPER" || a.crowding_risk === "LIKELY_LOW_CROWD_VERIFY" || a.crowding_risk === "MODERATE_CROWD") ||
    null;
  const l1Pick = pickBest(LAYER_RULES[0].name);
  const l2Pick = pickBest(LAYER_RULES[1].name);
  const l3Pick = pickBest(LAYER_RULES[2].name);

  const selectedStack = [mainPick, l1Pick, l2Pick, l3Pick].filter(Boolean).map((a) => a.track);

  const unknownTracks = analyzed.filter((a) => a.crowding_risk === "UNKNOWN_CROWDING_VERIFY");
  if (unknownTracks.length > 0) {
    warnings.push(
      `Unverified Crowding Warning: ${unknownTracks.map((u) => u.track).join(", ")} are outside bundled SDK/vertical lists. Verify live submission counts and sponsor bounties before choosing — never skip sponsor bounties in favor of an unverified Main Track.`
    );
  }
  if (trackNames.length > 4) {
    warnings.push(
      `Frankenstein Bounty-Farming Risk: >4 tracks (${trackNames.length}) provided. Lock 1 Main Track + 2-3 orthogonal sponsors across Layers 1-3.`
    );
  }
  for (const rule of LAYER_RULES) {
    const colliding = analyzed.filter((a) => a.layer === rule.name);
    if (colliding.length > 1) {
      warnings.push(
        `Layer Collision Warning: ${colliding.map((c) => c.track).join(" vs. ")} collide in ${rule.name}. Keep only one per layer.`
      );
    }
  }
  const baitTracks = analyzed.filter((a) => a.crowding_risk === "HIGH_CROWD_BAIT");
  if (baitTracks.length > 0) {
    warnings.push(
      `Crowd-Bait Warning: ${baitTracks.map((b) => b.track).join(", ")} flagged HIGH_CROWD_BAIT — avoid generic wrapper positioning here unless using a Contrarian Premise Inversion.`
    );
  }
  if (selectedStack.length <= 1) {
    warnings.push(
      "Bounty-Stacking Opportunity: Across 3,957 verified winners (DoraHacks + Devfolio), teams entering 2+ stackable tracks/bounties win at ~2x the rate (even for 1st place). Check the rulebook: if bounties are stackable, layer 1-3 orthogonal low-subs/slot bounties instead of solo-entering one track."
    );
  } else {
    warnings.push(
      "Rulebook Stacking Check: Confirm in the official hackathon rules that selected tracks/bounties are stackable and NOT mutually exclusive (some events auto-DQ multi-track submissions)."
    );
  }

  return {
    track_mode,
    input_tracks: trackNames,
    analyzed,
    stack_recommendation: {
      main_or_domain_track: mainPick ? mainPick.track : null,
      layer_1_ingress: l1Pick ? l1Pick.track : null,
      layer_2_compute: l2Pick ? l2Pick.track : null,
      layer_3_settlement: l3Pick ? l3Pick.track : null,
      selected_stack: selectedStack,
    },
    warnings,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const outsideWinners = loadJson(WINNERS_PATH);
  const communityWinners = fs.existsSync(COMMUNITY_WINNERS_PATH) ? loadJson(COMMUNITY_WINNERS_PATH) : [];
  const verticalWinners = fs.existsSync(VERTICAL_WINNERS_PATH) ? loadJson(VERTICAL_WINNERS_PATH) : [];
  const ecosystemWinners = fs.existsSync(ECOSYSTEM_WINNERS_PATH) ? loadJson(ECOSYSTEM_WINNERS_PATH) : [];
  const workflowForensics = fs.existsSync(WORKFLOW_FORENSICS_PATH) ? loadJson(WORKFLOW_FORENSICS_PATH) : [];
  const winners = [...outsideWinners, ...communityWinners, ...verticalWinners, ...ecosystemWinners];
  const graph = loadJson(GRAPH_PATH);

  if (args.tracks) {
    const res = analyzeTracks(args.tracks, winners);
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log("=== PHASE 0 TRACK SELECTION & STACK ANALYSIS ===\n");
      console.log(`Track Mode: ${res.track_mode}\n`);
      for (const a of res.analyzed) {
        console.log(`- ${a.track}`);
        const slotsStr = a.slots && a.slots > 1 ? `, ${a.slots} slots = ${a.subs_per_slot}/slot` : "";
        const evStr = a.ev_per_entry !== null ? ` | EV/entry: $${a.ev_per_entry} (${a.submissions} subs${slotsStr}, $${a.prize_usd})` : "";
        console.log(`  Layer: ${a.layer} | Crowding: ${a.crowding_risk}${evStr} | Precedents: ${a.matching_winners_count}`);
        for (const p of a.sample_precedents) {
          console.log(`    -> [${p.id}] ${p.project} (${p.framing_formula})`);
        }
      }
      console.log("\nRecommended Track / Stack:", res.stack_recommendation.selected_stack.join(" -> ") || "None");
      if (res.warnings.length > 0) {
        console.log("\nWarnings:");
        for (const w of res.warnings) console.log(`  ! ${w}`);
      }
    }
    return;
  }

  if (args.workflow) {
    const wfArg = args.workflow;
    const condResolved = resolveAlias(wfArg, CONDITION_ALIASES);
    const lowWf = wfArg.trim().toLowerCase();
    const matched =
      lowWf === "all"
        ? workflowForensics
        : workflowForensics.filter((w) => {
            if (w.condition === condResolved || w.category.toLowerCase() === lowWf) return true;
            const hay = `${w.project} ${w.hackathon} ${w.category} ${w.condition} ${w.format} ${w.built_first} ${w.mid_sprint_pivot} ${w.bounty_layering} ${w.endgame_pattern} ${w.repo_habit}`.toLowerCase();
            return hay.includes(lowWf);
          });

    const sliceLimit = args.explicitLimit ? args.limit : matched.length;
    const out = matched.slice(0, sliceLimit);
    if (args.json) {
      console.log(JSON.stringify({ filter: wfArg, total_matched: matched.length, showing: out.length, results: out }, null, 2));
    } else {
      console.log(`Matched ${matched.length} GitHub workflow forensic records (showing ${out.length}):\n`);
      for (const w of out) {
        console.log(`- [${w.id}] ${w.project} (${w.hackathon}, ${w.year}) — ${w.github_url}`);
        console.log(`  Condition: ${w.condition} | Category: ${w.category} | Built First: ${w.built_first} | Layering: ${w.bounty_layering}`);
        console.log(`  Pivot: ${w.mid_sprint_pivot}`);
        console.log(`  Endgame: ${w.endgame_pattern}`);
        console.log(`  Repo Habit: ${w.repo_habit}\n`);
      }
    }
    return;
  }

  if (args.stats) {
    const s = computeStats(outsideWinners, graph, communityWinners, verticalWinners, workflowForensics, ecosystemWinners);
    if (args.json) {
      console.log(JSON.stringify(s, null, 2));
    } else {
      console.log(`=== THE KING'S ADVICER KNOWLEDGE BRAIN ===`);
      console.log(`Total Combined Unique Winners: ${s.total_combined_winners} (Outside: ${s.total_outside_winners}, Community: ${s.total_community_winners}, Vertical: ${s.total_vertical_winners}, Ecosystem: ${s.total_ecosystem_winners}) | Workflow Forensics Repos: ${s.total_workflow_forensics_repos}`);
      console.log(`Graph Nodes: ${s.graph_nodes} | Graph Edges: ${s.graph_edges}\n`);
      console.log("Winners by Condition:", s.by_condition);
      console.log("Outside Winners by Framing:", s.by_framing_outside_only);
      console.log("Winners by Precedent:", s.by_precedent);
      console.log("Winners by Creativity:", s.by_creativity);
      console.log("GitHub Workflow Built First:", s.workflow_by_built_first);
    }
    return;
  }

  if (args.neighbors) {
    const res = getNeighbors(graph, args.neighbors, args.limit);
    if (res.error) {
      console.error(res.error);
      process.exit(1);
    }
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`NODE: ${res.node.id} | "${res.node.label}" | Total Edges: ${res.total_edges}`);
      for (const n of res.sample_neighbors) {
        console.log(`  [${n.direction}] --${n.relation}--> ${n.id}: ${n.label}`);
      }
    }
    return;
  }

  const condFilter = resolveAlias(args.condition, CONDITION_ALIASES);
  const frameFilter = resolveAlias(args.framing, FRAMING_ALIASES);
  const creatFilter = args.creativity?.trim().toLowerCase();
  const precFilter = args.precedent?.trim().toLowerCase();
  const scampFilter = args.scamper?.trim().toLowerCase();
  const qFilter = args.query?.trim().toLowerCase();

  let matched = winners.filter((w) => {
    if (condFilter && w.condition !== condFilter) return false;
    if (frameFilter && w.framing_formula !== frameFilter) return false;
    if (creatFilter && !(w.creativity_type || "").toLowerCase().includes(creatFilter)) return false;
    if (precFilter && !(w.precedent_strategy || "").toLowerCase().includes(precFilter)) return false;
    if (scampFilter && !(w.scamper_operator || "").toLowerCase().includes(scampFilter)) return false;
    if (qFilter) {
      const hay = `${w.project || ""} ${w.section || ""} ${w.raw_idea || ""} ${w.precedent || ""} ${w.domain || ""} ${w.rail_bridged || ""} ${w.event || ""} ${w.platform || ""}`.toLowerCase();
      if (!hay.includes(qFilter)) return false;
    }
    return true;
  });

  // Also check graph nodes for C8-C11 / peer concepts if query given and needed
  const out = matched.slice(0, args.limit);
  if (args.json) {
    console.log(JSON.stringify({ total_matched: matched.length, showing: out.length, results: out }, null, 2));
  } else {
    console.log(`Matched ${matched.length} verified winners (showing ${out.length}):\n`);
    for (const w of out) {
      console.log(`- [${w.id}] ${w.project}`);
      console.log(`  Condition: ${w.condition} | Frame: ${w.framing_formula} | Creativity: ${w.creativity_type} | Source: ${w.source_url || w.precedent || "bundled"}`);
      console.log(`  Idea: ${w.raw_idea}\n`);
    }
  }
}

main();
