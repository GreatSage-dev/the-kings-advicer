#!/usr/bin/env node
/**
 * test.mjs — Deterministic verification suite for The King's Advicer skill.
 * Verifies bundled datasets, graphify integrity, zero excluded handles, link validity,
 * query-brain.mjs queries, and positive/negative frame-lint.mjs checks.
 *
 * Run: node scripts/test.mjs
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { lintBirthFrame } from "./frame-lint.mjs";
import { validateResearchGate } from "./research-gate.mjs";
import { auditSubmission, auditReadmeText, scanRulebookText } from "./submit-audit.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log("Running The King's Advicer deterministic test suite...\n");

await check("Required files and 5 references exist", () => {
  const req = [
    "SKILL.md",
    "README.md",
    "data/outside_winners_1005.json",
    "data/community_meme_winners_302.json",
    "data/vertical_practitioner_60.json",
    "data/ecosystem_winners_2500.json",
    "data/workflow_forensics_22.json",
    "data/graph.json",
    "references/01-conditional-routing-matrix.md",
    "references/02-dual-brain-wall-walk-and-scamper.md",
    "references/03-framing-engineering-and-hooks.md",
    "references/04-contrastive-loser-traps-and-habits.md",
    "references/05-empirical-winner-index.md",
    "scripts/query-brain.mjs",
    "scripts/research-gate.mjs",
    "scripts/frame-lint.mjs",
    "scripts/submit-audit.mjs",
  ];
  for (const rel of req) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
  }
});

await check("SKILL.md YAML frontmatter declares name: the-kings-advicer", () => {
  const skill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  assert.match(skill, /^---\r?\nname:\s*the-kings-advicer\r?\n/);
  assert.match(skill, /description:/);
  for (const ref of [
    "references/01-conditional-routing-matrix.md",
    "references/02-dual-brain-wall-walk-and-scamper.md",
    "references/03-framing-engineering-and-hooks.md",
    "references/04-contrastive-loser-traps-and-habits.md",
    "references/05-empirical-winner-index.md",
    "scripts/query-brain.mjs",
    "scripts/research-gate.mjs",
    "scripts/frame-lint.mjs",
    "scripts/submit-audit.mjs",
  ]) {
    assert.ok(skill.includes(ref), `SKILL.md missing link to ${ref}`);
  }
});

check("Bundled outside_winners_1005.json has exactly 1,005 external winners", () => {
  const winners = JSON.parse(fs.readFileSync(path.join(ROOT, "data/outside_winners_1005.json"), "utf8"));
  assert.equal(winners.length, 1005);
  assert.ok(winners.every((w) => w.condition && w.framing_formula && w.creativity_type));
});

check("Bundled community_meme_winners_302.json has exactly 302 verified C11-B winners", () => {
  const winners = JSON.parse(fs.readFileSync(path.join(ROOT, "data/community_meme_winners_302.json"), "utf8"));
  assert.equal(winners.length, 302);
  assert.ok(winners.every((w) => w.condition === "cond_c11b_community_meme_sprint" && w.framing_formula && w.creativity_type));
});

check("Bundled vertical_practitioner_60.json has exactly 60 verified C10-B winners (20 faith, 20 civic/nonprofit, 20 nocode/vertical)", () => {
  const vert = JSON.parse(fs.readFileSync(path.join(ROOT, "data/vertical_practitioner_60.json"), "utf8"));
  assert.equal(vert.length, 60);
  const subCounts = vert.reduce((acc, w) => {
    acc[w.sub_vertical] = (acc[w.sub_vertical] || 0) + 1;
    return acc;
  }, {});
  assert.equal(subCounts.faith_church, 20);
  assert.equal(subCounts.nonprofit_civic, 20);
  assert.equal(subCounts.nocode_vertical, 20);
  assert.ok(vert.every((w) => w.condition === "cond_c10b_vertical_practitioner" && /^https:\/\//.test(w.source_url || "")));
  assert.ok(vert.every((w) => !/_\d+$/.test((w.project || "").trim())), "Zero _N synthetic suffixed projects allowed");
  const creatCounts = vert.reduce((acc, w) => {
    acc[w.creativity_type] = (acc[w.creativity_type] || 0) + 1;
    return acc;
  }, {});
  assert.equal(creatCounts["Category Port"], 29);
  assert.equal(creatCounts["Domain-Native Joint"], 22);
  assert.equal(creatCounts["Premise Inversion (Access/Safety)"], 9);
  const railBridgedCount = vert.filter((w) => w.bridges_existing_rail === true).length;
  assert.equal(railBridgedCount, 47);
});

await check("Zero synthetic duplicate dataset exists and raw_idea entries across all 3,867 winners are unique", () => {
  assert.equal(
    fs.existsSync(path.join(ROOT, "data/extra_winners_2000.json")),
    false,
    "Deprecated synthetic extra_winners_2000.json must not exist"
  );
  const outside = JSON.parse(fs.readFileSync(path.join(ROOT, "data/outside_winners_1005.json"), "utf8"));
  const community = JSON.parse(fs.readFileSync(path.join(ROOT, "data/community_meme_winners_302.json"), "utf8"));
  const vertical = JSON.parse(fs.readFileSync(path.join(ROOT, "data/vertical_practitioner_60.json"), "utf8"));
  const ecosystem = JSON.parse(fs.readFileSync(path.join(ROOT, "data/ecosystem_winners_2500.json"), "utf8"));
  assert.equal(ecosystem.length, 2500, "Expected exactly 2,500 verified ecosystem winners");
  assert.ok(ecosystem.every((w) => /^https:\/\//.test(w.source_url || "")), "Every ecosystem winner must have an https:// source_url");
  assert.equal(ecosystem.filter((w) => w.platform === "dorahacks").length, 930);
  assert.equal(ecosystem.filter((w) => w.platform === "devfolio").length, 1570);
  assert.ok(
    ecosystem.every((w) => w.why_it_won && w.smart_loser_contrast && w.wall && w.creativity_node),
    "Every enriched ecosystem winner must include why_it_won, smart_loser_contrast, wall, and creativity_node"
  );
  const all = [...outside, ...community, ...vertical, ...ecosystem];
  assert.ok(
    all.every((w) => !/_\d+$/.test((w.project || "").trim())),
    "Zero _N synthetic suffixed projects allowed"
  );
  const uniqueIdeas = new Set(all.map((w) => (w.raw_idea || "").trim().toLowerCase()));
  assert.equal(uniqueIdeas.size, 3867, "Expected every raw_idea across all 3,867 records to be unique");
});

check("Bundled workflow_forensics_22.json has 22 unique GitHub-audited winners with workflow metadata", () => {
  const workflows = JSON.parse(fs.readFileSync(path.join(ROOT, "data/workflow_forensics_22.json"), "utf8"));
  assert.equal(workflows.length, 22);
  const repos = new Set();
  for (const wf of workflows) {
    assert.ok(wf.id && wf.project && wf.condition && wf.category, `Missing core identifiers on ${wf.id}`);
    assert.match(wf.github_url || "", /^https:\/\/github\.com\/[^/]+\/[^/]+/, `Invalid GitHub URL on ${wf.project}`);
    assert.ok(wf.built_first && wf.mid_sprint_pivot && wf.endgame_pattern && wf.repo_habit, `Missing workflow metadata on ${wf.project}`);
    repos.add(wf.github_url.toLowerCase());
  }
  assert.equal(repos.size, 22, "Expected 22 unique GitHub repository URLs");
});

check("Bundled graph.json has 3,867 nodes, 20,376 links, zero dangling endpoints, and conditional craft + README activation", () => {
  const graph = JSON.parse(fs.readFileSync(path.join(ROOT, "data/graph.json"), "utf8"));
  assert.equal(graph.nodes.length, 3867);
  assert.equal(graph.links.length, 20376);
  const ids = new Set(graph.nodes.map((n) => n.id));
  for (const e of graph.links) {
    assert.ok(ids.has(e.source), `Dangling source ${e.source}`);
    assert.ok(ids.has(e.target), `Dangling target ${e.target}`);
  }
  const condIds = graph.nodes.filter((n) => n.id.startsWith("cond_")).map((n) => n.id);
  assert.equal(condIds.length, 13);
  for (const cid of condIds) {
    const bps = graph.links.filter((l) => l.target === cid && l.relation === "readme_blueprint_for");
    const traps = graph.links.filter((l) => l.target === cid && l.relation === "readme_trap_in");
    assert.equal(bps.length, 1, `Expected exactly 1 conditional README blueprint for ${cid}, got ${bps.length}`);
    assert.equal(traps.length, 2, `Expected 2 universal README traps for ${cid}, got ${traps.length}`);
  }
});

check("Zero excluded builder handles or removed down-scoping gate anywhere in package", () => {
  const walk = (dir) => {
    let files = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === ".git" || entry.name === "node_modules") continue;
        files = files.concat(walk(full));
      } else {
        files.push(full);
      }
    }
    return files;
  };
  const forbidden = ["pro" + "mzy", "great" + "sage", "promise " + "philip", "li" + "no", "gate_time_" + "team_feasibility"];
  for (const file of walk(ROOT)) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const content = fs.readFileSync(file, "utf8").toLowerCase();
    for (const term of forbidden) {
      if (rel === "README.md" && term === "great" + "sage") continue;
      assert.ok(!content.includes(term), `Forbidden string '${term}' found in ${rel}`);
    }
  }
});

check("query-brain.mjs runs --stats, --tracks, --condition, --framing, and --neighbors cleanly", () => {
  const runQ = (args) =>
    spawnSync(process.execPath, [path.join(ROOT, "scripts/query-brain.mjs"), ...args], {
      encoding: "utf8",
    });

  const statsRes = runQ(["--stats", "--json"]);
  assert.equal(statsRes.status, 0, statsRes.stderr);
  const stats = JSON.parse(statsRes.stdout);
  assert.equal(stats.total_outside_winners, 1005);
  assert.equal(stats.total_vertical_winners, 60);
  assert.equal(stats.total_ecosystem_winners, 2500);
  assert.equal(stats.total_combined_winners, 3867);
  assert.equal(stats.total_workflow_forensics_repos, 22);
  assert.equal(stats.graph_nodes, 3867);

  // Conditional craft patterns surface ONLY for matched conditions (C2 gets all 5; C9 & C11-B get 0)
  const c2Nb = JSON.parse(runQ(["--neighbors", "cond_c2_day_zero_primitive", "--limit", "10", "--json"]).stdout);
  const c2Pats = c2Nb.sample_neighbors.filter((n) => n.relation === "elevates_condition").map((n) => n.id);
  assert.equal(c2Pats.length, 5, `Expected 5 conditional craft patterns on C2, got ${c2Pats.length}`);
  assert.ok(c2Pats.includes("pat_l1_l2_protocol_test_depth"), "Expected L1/L2 protocol test depth pattern on C2");
  const c9Nb = JSON.parse(runQ(["--neighbors", "cond_c9_ml_leaderboard", "--limit", "10", "--json"]).stdout);
  assert.equal(c9Nb.sample_neighbors.filter((n) => n.relation === "elevates_condition").length, 0, "C9 should not activate non-quant craft patterns");
  const c11bNb = JSON.parse(runQ(["--neighbors", "cond_c11b_community_meme_sprint", "--limit", "10", "--json"]).stdout);
  assert.equal(c11bNb.sample_neighbors.filter((n) => n.relation === "elevates_condition").length, 0, "C11-B should not activate B2B/protocol craft patterns");

  const wfAllRes = runQ(["--workflow", "--json"]);
  assert.equal(wfAllRes.status, 0, wfAllRes.stderr);
  const wfAllJson = JSON.parse(wfAllRes.stdout);
  assert.equal(wfAllJson.total_matched, 22, "Bare --workflow should return all 22 forensics repos");
  assert.equal(wfAllJson.showing, 22);

  const wfC2Res = runQ(["--workflow", "C2", "--json"]);
  assert.equal(wfC2Res.status, 0, wfC2Res.stderr);
  const wfC2Json = JSON.parse(wfC2Res.stdout);
  assert.ok(wfC2Json.total_matched >= 5, "Expected 5+ verified C2 GitHub workflow records");
  assert.ok(wfC2Json.results.every((r) => r.condition === "cond_c2_day_zero_primitive" && r.github_url.startsWith("https://github.com/")));

  const tracksRes = runQ(["--tracks", "World ID,Uniswap v4,Circle USDC,Open Innovation", "--json"]);
  assert.equal(tracksRes.status, 0, tracksRes.stderr);
  const tJson = JSON.parse(tracksRes.stdout);
  assert.equal(tJson.track_mode, "sdk_3_layer_stack");
  const findTrack = (name) => tJson.analyzed.find((a) => a.track === name);
  assert.equal(findTrack("Open Innovation")?.crowding_risk, "HIGH_CROWD_BAIT");
  assert.ok(findTrack("World ID")?.layer.startsWith("Layer 1"), "World ID should map to Layer 1");
  assert.ok(findTrack("Uniswap v4")?.layer.startsWith("Layer 2"), "Uniswap v4 should map to Layer 2");
  assert.ok(findTrack("Circle USDC")?.layer.startsWith("Layer 3"), "Circle USDC should map to Layer 3");

  const vertTracksRes = runQ(["--tracks", "Church Ops & Admin,Discipleship & Bible Study,Sermon Clipper,Care & Community", "--json"]);
  assert.equal(vertTracksRes.status, 0, vertTracksRes.stderr);
  const vtJson = JSON.parse(vertTracksRes.stdout);
  assert.equal(vtJson.track_mode, "vertical_practitioner_no_sdk");
  const findVertTrack = (name) => vtJson.analyzed.find((a) => a.track === name);
  assert.equal(findVertTrack("Discipleship & Bible Study")?.crowding_risk, "HIGH_CROWD_BAIT");
  assert.equal(findVertTrack("Sermon Clipper")?.crowding_risk, "HIGH_CROWD_BAIT");
  assert.equal(findVertTrack("Church Ops & Admin")?.crowding_risk, "HIGH_EV_SNIPER");
  assert.equal(vtJson.stack_recommendation?.recommended_primary_track, "Church Ops & Admin");
  assert.ok(vtJson.analyzed.some((a) => (a.sample_precedents || []).some((p) => p.id.startsWith("VP"))), "Expected VP precedents on vertical track analysis");
  assert.ok((vtJson.warnings || []).some((w) => w.includes("C10-B")), "Expected C10-B warning on vertical track analysis");

  // Regression 1a: BCH BLAZE Mainnet Track + Bounties (no counts) must NOT call Mainnet Track HIGH_EV_SNIPER
  const blazeRes = runQ(["--tracks", "BCH BLAZE Mainnet Track,XO Bounty,Paytaca DID Bounty", "--json"]);
  assert.equal(blazeRes.status, 0, blazeRes.stderr);
  const blazeJson = JSON.parse(blazeRes.stdout);
  assert.equal(blazeJson.analyzed.find((a) => a.track === "BCH BLAZE Mainnet Track")?.crowding_risk, "HIGH_CROWD_BAIT");
  assert.equal(blazeJson.analyzed.find((a) => a.track === "XO Bounty")?.crowding_risk, "LIKELY_LOW_CROWD_VERIFY");
  assert.equal(blazeJson.analyzed.find((a) => a.track === "Paytaca DID Bounty")?.crowding_risk, "LIKELY_LOW_CROWD_VERIFY");
  assert.notEqual(blazeJson.stack_recommendation?.main_or_domain_track, "BCH BLAZE Mainnet Track");

  // Regression 1b: Unknown non-SDK tracks must warn and flag UNKNOWN_CROWDING_VERIFY
  const unkRes = runQ(["--tracks", "Some Unknown Chain Track,Another Custom Track", "--json"]);
  assert.equal(unkRes.status, 0, unkRes.stderr);
  const unkJson = JSON.parse(unkRes.stdout);
  assert.ok(unkJson.analyzed.every((a) => a.crowding_risk === "UNKNOWN_CROWDING_VERIFY"));
  assert.ok((unkJson.warnings || []).some((w) => w.includes("Unverified Crowding Warning")));

  // Regression 1c: Numeric [subs=N, prize=$X] EV math prioritizes low-crowd high-EV bounty over crowded Mainnet Track
  const evRes = runQ(["--tracks", "Mainnet Track [subs=138, prize=$5000],Paytaca DID Bounty [subs=6, prize=$1000]", "--json"]);
  assert.equal(evRes.status, 0, evRes.stderr);
  const evJson = JSON.parse(evRes.stdout);
  const evMain = evJson.analyzed.find((a) => a.track === "Mainnet Track");
  const evBounty = evJson.analyzed.find((a) => a.track === "Paytaca DID Bounty");
  assert.equal(evMain?.crowding_risk, "HIGH_CROWD_BAIT");
  assert.equal(evMain?.ev_per_entry, 36.23);
  assert.equal(evBounty?.crowding_risk, "HIGH_EV_SNIPER");
  assert.equal(evBounty?.ev_per_entry, 166.67);
  assert.equal(evJson.stack_recommendation?.main_or_domain_track, "Paytaca DID Bounty");

  // Regression 1d: Multi-winner slot math (slots=K -> subs_per_slot) spots low subs/slot bounties like Build with XO (55/8 = 6.9)
  const slotRes = runQ(["--tracks", "Mainnet Track [subs=138, prize=$5000, slots=3],Build with XO [subs=55, prize=$5400, slots=8]", "--json"]);
  assert.equal(slotRes.status, 0, slotRes.stderr);
  const slotJson = JSON.parse(slotRes.stdout);
  const slotMain = slotJson.analyzed.find((a) => a.track === "Mainnet Track");
  const slotXo = slotJson.analyzed.find((a) => a.track === "Build with XO");
  assert.equal(slotMain?.slots, 3);
  assert.equal(slotMain?.subs_per_slot, 46);
  assert.equal(slotMain?.crowding_risk, "HIGH_CROWD_BAIT");
  assert.equal(slotXo?.slots, 8);
  assert.equal(slotXo?.subs_per_slot, 6.9);
  assert.equal(slotXo?.crowding_risk, "HIGH_EV_SNIPER");
  assert.equal(slotJson.stack_recommendation?.main_or_domain_track, "Build with XO");

  const condRes = runQ(["--condition", "C2", "--framing", "F2", "--json", "--limit", "5"]);
  assert.equal(condRes.status, 0, condRes.stderr);
  const condJson = JSON.parse(condRes.stdout);
  assert.ok(condJson.total_matched > 0, "Expected C2 + F2 outside winner matches");

  const c10bRes = runQ(["--condition", "C10B", "--json", "--limit", "5"]);
  assert.equal(c10bRes.status, 0, c10bRes.stderr);
  const c10bJson = JSON.parse(c10bRes.stdout);
  assert.equal(c10bJson.total_matched, 155, "Expected 155 C10B vertical practitioner winners (60 curated + 95 ecosystem)");

  const c11bRes = runQ(["--condition", "C11B", "--json", "--limit", "5"]);
  assert.equal(c11bRes.status, 0, c11bRes.stderr);
  const c11bJson = JSON.parse(c11bRes.stdout);
  assert.equal(c11bJson.total_matched, 315, "Expected 315 C11B community winners (302 curated + 13 ecosystem)");

  const graphRes = runQ(["--neighbors", "frame_f1_giant_compression", "--json", "--limit", "5"]);
  assert.equal(graphRes.status, 0, graphRes.stderr);
  const gJson = JSON.parse(graphRes.stdout);
  assert.ok(gJson.total_edges >= 500, `Expected 500+ edges on frame_f1_giant_compression, got ${gJson.total_edges}`);
});

check("frame-lint.mjs accepts crisp Birth Frames (exit 0) and rejects slop/stack-dumps (exit 1)", () => {
  const goodFrame =
    "Cursor for Surgery. Microsurgery demands sub-millimeter precision while manual robot joysticks drift under fatigue. " +
    "Robosurge uses vision-language trajectory guardrails inside ROS to snap surgical tips safely. " +
    "Move the scalpel arm in front of the judge and trigger an automatic collision stop in 2 seconds.";
  const goodRes = lintBirthFrame(goodFrame);
  assert.equal(goodRes.ok, true, `Expected good frame to pass: ${goodRes.failures.join("; ")}`);

  const slopFrame =
    "Our seamless decentralized paradigm leverages Next.js, LangGraph, Solidity, and Supabase to empower next-gen " +
    "orchestration and unlock holistic synergy across trustless AI ecosystems.";
  const slopRes = lintBirthFrame(slopFrame);
  assert.equal(slopRes.ok, false, "Expected AF1 + AF3 slop frame to fail");
  assert.ok(slopRes.foundSlop.length >= 4, "Should catch multiple slop words");
  assert.ok(slopRes.stackHitsInOpener.length >= 3, "Should catch SDK Stack-Dump opener (AF1)");

  const cliPass = spawnSync(process.execPath, [path.join(ROOT, "scripts/frame-lint.mjs"), "--text", goodFrame], {
    encoding: "utf8",
  });
  assert.equal(cliPass.status, 0);

  const cliFail = spawnSync(process.execPath, [path.join(ROOT, "scripts/frame-lint.mjs"), "--text", slopFrame], {
    encoding: "utf8",
  });
  assert.equal(cliFail.status, 1);

  // Regression 3a: Exact BCH BLAZE technical jargon wall fails AF6 (exit 1)
  const bchJargon =
    "Cindr solves Unbounded Script Unrolling and Mempool Concurrency Bottlenecks with a Burn-to-Mint CashTokens Loop Covenant on CashVM UTXO precompiles.";
  const jargonRes = lintBirthFrame(bchJargon);
  assert.equal(jargonRes.ok, false, "Expected AF6 technical jargon wall to fail");
  assert.ok(jargonRes.failures.some((f) => f.includes("AF6")));
  const cliJargonFail = spawnSync(process.execPath, [path.join(ROOT, "scripts/frame-lint.mjs"), "--text", bchJargon], {
    encoding: "utf8",
  });
  assert.equal(cliJargonFail.status, 1);

  // Regression 3b: Bethany plain-English opener passes (exit 0)
  const bethanyOpener =
    "Bethany — Church that comes home. Church AI over plain landlines for homebound seniors. " +
    "Bethany gives a congregation one phone number that works from any rotary landline without a screen or smartphone. " +
    "Open /judge to dial 1 and hear the pastor message in 10 seconds.";
  const bethanyRes = lintBirthFrame(bethanyOpener);
  assert.equal(bethanyRes.ok, true, `Expected Bethany opener to pass: ${bethanyRes.failures.join("; ")}`);

  // Regression 3c: Empirically calibrated AF7 --hero (<=12w H1) & --tagline (11-25w 1-2 sentence cards)
  const heroGood1 = lintBirthFrame("Bridge anything to Bitcoin Cash.", { hero: true });
  assert.equal(heroGood1.ok, true, `Expected short hero 1 to pass: ${heroGood1.failures.join("; ")}`);
  const heroGood2 = lintBirthFrame("Dollars in, dollars out.", { hero: true });
  assert.equal(heroGood2.ok, true, `Expected short hero 2 to pass: ${heroGood2.failures.join("; ")}`);

  const heroWall = lintBirthFrame(
    "First sentence explains the app. Second sentence in the same paragraph triggers wall of text.",
    { hero: true }
  );
  assert.equal(heroWall.ok, false, "Expected 2-sentence hero paragraph to fail AF7");
  assert.ok(heroWall.failures.some((f) => /AF7/i.test(f)), "Expected AF7 failure on 2-sentence hero paragraph");

  const heroBloat = lintBirthFrame(
    "This bloated hero headline uses fourteen words to explain a simple cross-chain bridge concept.",
    { hero: true }
  );
  assert.equal(heroBloat.ok, false, "Expected 14-word bloated hero headline to fail AF7");
  assert.ok(heroBloat.failures.some((f) => /AF7/i.test(f)), "Expected AF7 failure on bloated hero headline");

  // Real BCH BLAZE 2026 winning taglines (14-18 words, 2 crisp sentences) MUST PASS --tagline!
  const jaminTagline = lintBirthFrame("Sell BCH or PUSD for cash. A contract, not a middleman, holds the coins.", { tagline: true });
  assert.equal(jaminTagline.ok, true, `Expected real BLAZE winner Jamin to pass --tagline: ${jaminTagline.failures.join("; ")}`);
  const atPriceTagline = lintBirthFrame("Non-custodial limit orders for Bitcoin Cash. Set your price; a CashScript covenant fills it on Mainnet.", { tagline: true });
  assert.equal(atPriceTagline.ok, true, `Expected real BLAZE winner AtPrice to pass --tagline: ${atPriceTagline.failures.join("; ")}`);
  const wallTagline = lintBirthFrame(
    "This submission card rambles on for more than thirty five words explaining every single database table and frontend library we installed over the weekend because nobody edited the description down before the deadline clock hit zero on Sunday afternoon.",
    { tagline: true }
  );
  assert.equal(wallTagline.ok, false, "Expected >35 word tagline wall to fail AF7");
  assert.ok(wallTagline.failures.some((f) => /AF7/i.test(f)));
});

check("research-gate.mjs enforces primary research receipts (exit 0) and blocks bluffs/ungrounded candidates (exit 1)", () => {
  const validDossier = [
    "| **[R1]** | `CHANGELOG` | https://github.com/uniswap/v4-core/releases/tag/v4.0.0 | 2026-09-12 | Dynamic fee hooks ship native flash-accounting deltas per swap tick |",
    "| **[R2]** | `GITHUB_ISSUE` | https://github.com/uniswap/v4-periphery/issues/312 | #312 (2026-10-04) | Builders report silent pool revert when hook flags mismatch salt bits |",
    "| **[R3]** | `CROWD_CHECK` | https://ethglobal.com/showcase?events=bangkok | 2025-11 | 18 prior teams submitted simple TWAMM wrappers without invariant checks |",
  ].join("\n");

  const validReport = [
    "## Primary Research Receipts",
    validDossier,
    "",
    "## Candidate 1: HookGuard *(Channel: Category Port)*",
    "- **Grounded In:** `[R2]`, `[R3]`",
    "- Blocks silent flag-bit mismatches before hook deployment.",
    "",
    "## Candidate 2: DeltaRouter *(Channel: Brand-New Native)*",
    "- **Grounded In:** `[R1]`",
    "- Streams per-tick flash-accounting diffs to risk monitors.",
    "",
    "## Candidate 3: ZeroPool *(Channel: Contrarian Inversion)*",
    "- **Grounded In:** `[R1]`, `[R3]`",
    "- Replaces swap pools with pure debt-clearing hook loops.",
  ].join("\n");

  const runRG = (args) =>
    spawnSync(process.execPath, [path.join(ROOT, "scripts/research-gate.mjs"), ...args], {
      encoding: "utf8",
    });

  // 1. Valid full report passes unit & CLI (exit 0)
  const goodFull = validateResearchGate(validReport);
  assert.equal(goodFull.ok, true, `Expected valid report to pass: ${goodFull.failures.join("; ")}`);
  assert.equal(goodFull.receiptCount, 3);
  assert.equal(goodFull.candidateCount, 3);
  const cliFullPass = runRG(["--text", validReport]);
  assert.equal(cliFullPass.status, 0, cliFullPass.stderr);

  // 2. Valid dossier-only passes CLI (exit 0)
  const cliDossierPass = runRG(["--dossier-only", "--text", validDossier]);
  assert.equal(cliDossierPass.status, 0, cliDossierPass.stderr);

  // 3a. Devpost-only bluff fails (exit 1)
  const devpostOnly = [
    "- [R1] CHANGELOG https://kuk.devpost.com/details/dates 2026-11 Sponsor prize theme listed on challenge overview page.",
    "- [R2] CROWD_CHECK https://kuk.devpost.com/project-gallery 2026-11 Checked previous Devpost submissions gallery entries.",
    "- [R3] USER_COMPLAINT https://devpost.com/software/sample-app 2026-10 Only read another Devpost project writeup text.",
  ].join("\n");
  assert.equal(validateResearchGate(devpostOnly, { dossierOnly: true }).ok, false);
  assert.equal(runRG(["--dossier-only", "--text", devpostOnly]).status, 1);

  // 3b. Bare marketing homepage fails
  const homepageBluff = [
    "- [R1] CHANGELOG https://stripe.com/ 2026-10 Looked at Stripe homepage headline for fintech ideas.",
    "- [R2] GITHUB_ISSUE https://github.com/stripe/stripe-node/issues/99 #99 2026-10 Webhook signature verification error under edge runtime.",
    "- [R3] CROWD_CHECK https://ethglobal.com/showcase/abc 2026-09 Reviewed prior showcase payments wrappers in track.",
  ].join("\n");
  assert.equal(validateResearchGate(homepageBluff, { dossierOnly: true }).ok, false);

  // 4a. Ungrounded Candidate 2 omits [R#] citation -> fails (exit 1)
  const ungroundedCandidate = validReport.replace("- **Grounded In:** `[R1]`", "- **Grounded In:** thin air");
  assert.equal(validateResearchGate(ungroundedCandidate).ok, false);
  assert.equal(runRG(["--text", ungroundedCandidate]).status, 1);

  // 4b. Dangling [R9] citation fails (exit 1)
  const danglingReport = validReport.replace("- **Grounded In:** `[R1]`", "- **Grounded In:** `[R9]`");
  assert.equal(validateResearchGate(danglingReport).ok, false);

  // 5a. [UNVERIFIED] stamp intentionally fails (exit 1)
  const unverifiedText = `[UNVERIFIED — NO LIVE RESEARCH]\n${validDossier}`;
  assert.equal(validateResearchGate(unverifiedText, { dossierOnly: true }).ok, false);
  assert.equal(runRG(["--dossier-only", "--text", unverifiedText]).status, 1);

  // 5b. Placeholder host example.com fails
  const placeholderText = validDossier.replace("https://github.com/uniswap/v4-periphery/issues/312", "https://example.com/issues/312");
  assert.equal(validateResearchGate(placeholderText, { dossierOnly: true }).ok, false);

  // 6. Same source type across all 3 receipts (CHANGELOG only) fails
  const sameTypeOnly = [
    "| **[R1]** | `CHANGELOG` | https://github.com/org/repo/releases/tag/v1.0.0 | 2026-09-01 | Release v1.0.0 introduces primary webhook dispatch handler. |",
    "| **[R2]** | `CHANGELOG` | https://github.com/org/repo/releases/tag/v1.1.0 | 2026-09-15 | Release v1.1.0 adds async queue retries for failed dispatches. |",
    "| **[R3]** | `CHANGELOG` | https://github.com/org/repo/releases/tag/v1.2.0 | 2026-10-01 | Release v1.2.0 exposes raw JSON event logs for operators. |",
  ].join("\n");
  assert.equal(validateResearchGate(sameTypeOnly, { dossierOnly: true }).ok, false);

  // 7. BCH BLAZE Calendar Reality Failure: claiming C2 (<90-day) on a May 15, 2026 upgrade when today is 2026-11-26 -> FAIL
  const staleC2Report = [
    "**Room Diagnosis:** C2 Day-Zero Primitive Launch (<90-day Layla upgrade)",
    "| **[R1]** | `CHANGELOG` | https://gitlab.com/GeneralProtocols/research/chips/-/blob/master/2026-may.md | 2026-05-15 | Layla May 2026 BCH upgrade specification activated May 15, 2026. |",
    "| **[R2]** | `GITHUB_ISSUE` | https://github.com/CashScript/cashscript/issues/190 | #190 (2026-09-01) | Covenant builders hit compiler friction without live mainnet verification. |",
    "| **[R3]** | `CROWD_CHECK` | https://dorahacks.io/hackathon/bch-blaze-2026/buidl | 2026-11 | Mainnet Track received 138 entries targeting retail BCH payments. |",
    "## Candidate 1: StaleC2 *(Channel: Brand-New Native)*",
    "- **Grounded In:** `[R1]`, `[R2]`",
  ].join("\n");
  const staleRes = validateResearchGate(staleC2Report, { today: "2026-11-26" });
  assert.equal(staleRes.ok, false, "Expected stale C2 claim to fail Calendar Reality gate");
  assert.ok(staleRes.failures.some((f) => f.includes("Calendar Reality Failure")));
  assert.equal(runRG(["--today", "2026-11-26", "--text", staleC2Report]).status, 1);

  // 8. Past-Date Future-Tense Hallucination Failure: "ahead of the May 2026 mainnet hard fork" on 2026-11-26 -> FAIL
  const futureHallucination = [
    validDossier,
    "Runs on Chipnet ahead of the May 2026 mainnet hard fork.",
    "## Candidate 1: PhantomFork *(Channel: Brand-New Native)*",
    "- **Grounded In:** `[R1]`, `[R2]`",
  ].join("\n");
  const hallRes = validateResearchGate(futureHallucination, { today: "2026-11-26" });
  assert.equal(hallRes.ok, false, "Expected past-date future-tense hallucination to fail");
  assert.ok(hallRes.failures.some((f) => f.includes("Date Hallucination Failure")));

  // 9. --require-step0 gate blocks missing Step Zero block and passes when complete
  const noStep0Res = validateResearchGate(validReport, { today: "2026-10-15", requireStep0: true });
  assert.equal(noStep0Res.ok, false, "Expected --require-step0 to reject report missing Step Zero");
  const withStep0 = [
    "## Step Zero: Mandatory Eligibility & Cutoff",
    "- Network: BCH Mainnet",
    "- Deadline: 2026-11-22 14:00 UTC",
    "- Deliverables: Live working URL, demo video, and Telegram roll call",
    validReport,
  ].join("\n");
  const step0Pass = validateResearchGate(withStep0, { today: "2026-10-15", requireStep0: true });
  assert.equal(step0Pass.ok, true, `Expected complete Step Zero report to pass: ${step0Pass.failures.join("; ")}`);
  assert.equal(runRG(["--require-step0", "--today", "2026-10-15", "--text", withStep0]).status, 0);

  // 10. [R4] DATA_SOURCE receipt enforcement: Wild Domain Jump / live API claim without [R4] FAILS (exit 1)
  const wildNoR4 = [
    withStep0,
    "",
    "## Candidate 4: UntestedFeed *(Channel 4: Wild Domain Jump)*",
    "- **Grounded In:** `[R1]`, `[R3]`",
    "- Pulls live public telemetry feeds and decodes cryptic bulletins offline.",
  ].join("\n");
  const wildFail = validateResearchGate(wildNoR4, { today: "2026-10-15", requireStep0: true });
  assert.equal(wildFail.ok, false, "Expected Channel 4 Wild Domain Jump without DATA_SOURCE [R4] to fail");
  assert.ok(wildFail.failures.some((f) => f.includes("DATA_SOURCE")), `Unexpected failure: ${wildFail.failures.join("; ")}`);
  assert.equal(runRG(["--require-step0", "--require-data-receipt", "--today", "2026-10-15", "--text", wildNoR4]).status, 1);

  // 10b. DATA_SOURCE receipt missing HTTP status code or sample snippet FAILS (exit 1)
  const badR4MissingStatus = [
    validDossier,
    "| **[R4]** | `DATA_SOURCE` | https://api.public-feed.gov/v1/bulletins?format=json | 2026-10-15 | Endpoint supposedly returns live JSON bulletins for operators. |",
  ].join("\n");
  const badR4Res = validateResearchGate(badR4MissingStatus, { dossierOnly: true, requireDataReceipt: true });
  assert.equal(badR4Res.ok, false, "Expected DATA_SOURCE without HTTP status and sample line to fail");
  assert.ok(badR4Res.failures.some((f) => f.includes("HTTP status code")));
  assert.ok(badR4Res.failures.some((f) => f.includes("real sample payload")));

  // 10c. Valid [R4] DATA_SOURCE (URL + 200 OK + sample line) cited by Channel 4 PASSES (exit 0)
  const validWithR4 = [
    "## Step Zero: Mandatory Eligibility & Cutoff",
    "- Network: Web",
    "- Deadline: 2026-11-30 22:00 UTC",
    "- Deliverables: Live working URL, GitHub repo, and 3-minute demo video",
    "## Primary Research Receipts",
    validDossier,
    "| **[R4]** | `DATA_SOURCE` | https://api.public-feed.gov/v1/bulletins?format=json | 2026-10-15 (HTTP 200 OK) | sample: `{\"id\":\"B-42\",\"text\":\"Temporary closure east lane until 1800Z\"}` |",
    "",
    "## Candidate 4: TestedJump *(Channel 4: Wild Domain Jump)*",
    "- **Grounded In:** `[R1]`, `[R4]`",
    "- Pulls live public telemetry feeds and summarizes unstructured text bulletins locally.",
  ].join("\n");
  const r4Pass = validateResearchGate(validWithR4, { today: "2026-10-15", requireStep0: true, requireDataReceipt: true });
  assert.equal(r4Pass.ok, true, `Expected complete [R4] Wild Domain Jump report to pass: ${r4Pass.failures.join("; ")}`);
  assert.equal(runRG(["--require-step0", "--require-data-receipt", "--today", "2026-10-15", "--text", validWithR4]).status, 0);
});

await check("submit-audit.mjs blocks blank demo_url, 404 POST fakeouts, auth walls, and unconfirmed rulebook traps (exit 1) and passes valid live apps (exit 0)", async () => {
  // 1. Offline checks: blank demo_url + BCH BLAZE rulebook traps -> FAIL
  const blazeRules = [
    "Projects must include at least one feature that involves sending Bitcoin Cash (BCH) mainnet transactions.",
    "Projects must have a live, usable demo that judges can simply click a website link to open.",
    "Projects must have a WizardConnect integration.",
    "Submissions must include a short presentation based on the Widget Factory template.",
    "At least one representative must attend Roll Call and confirm in Telegram.",
  ].join("\n");
  const traps = scanRulebookText(blazeRules);
  assert.equal(traps.mainnet_required, true);
  assert.equal(traps.rollcall_or_chat, true);
  assert.equal(traps.specific_wallet_or_sdk, true);
  assert.equal(traps.pitch_deck_template, true);

  const badOffline = await auditSubmission({
    demoUrl: "",
    githubUrl: "https://github.com/org/repo",
    videoUrl: "",
    rulesText: blazeRules,
    bounties: [],
    skipNetwork: true,
  });
  assert.equal(badOffline.ok, false);
  assert.ok(badOffline.failures.some((f) => f.includes("--demo-url is blank")));
  assert.ok(badOffline.failures.some((f) => f.includes("RULEBOOK_GATE [MAINNET]")));
  assert.ok(badOffline.failures.some((f) => f.includes("RULEBOOK_GATE [ROLL_CALL/CHAT]")));
  assert.ok(badOffline.warnings.some((w) => w.includes("ZERO_BOUNTIES_SELECTED")));

  // 2. Single-track-ban rulebook check (HackRU style) -> FAIL if 2 tracks entered
  const banRes = await auditSubmission({
    demoUrl: "https://app.example.org",
    githubUrl: "https://github.com/org/repo",
    videoUrl: "https://youtu.be/abc123",
    rulesText: "You must submit your hack to be considered for one track only. Submitting multiple times to more than one track will lead to an automatic disqualification.",
    tracks: ["Social Good", "Education"],
    skipNetwork: true,
  });
  assert.equal(banRes.ok, false);
  assert.ok(banRes.failures.some((f) => f.includes("SINGLE_TRACK_BAN_VIOLATION")));

  // 3. Real local HTTP server test: catches static-JSON 404 POST fakeout & 401 auth wall, passes real 200 GET + 200 POST!
  const server = http.createServer((req, res) => {
    if (req.url === "/auth-wall") {
      res.writeHead(401, { "Content-Type": "text/plain" });
      res.end("Vercel Authentication Required");
      return;
    }
    if (req.method === "POST" && req.url === "/api/ok") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.method === "POST" && req.url === "/api/deleted") {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<html><body>Live App</body></html>");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  try {
    // 3a. Default mode MUST reject 127.0.0.1 as LOCALHOST_OR_PLACEHOLDER
    const localReject = await auditSubmission({
      demoUrl: base,
      githubUrl: "https://github.com/org/repo",
      videoUrl: "https://youtu.be/abc123",
      skipNetwork: true,
    });
    assert.equal(localReject.ok, false);
    assert.equal(localReject.checks.demo_url_format, "LOCALHOST_OR_PLACEHOLDER");

    // 3b. Real live TCP HTTP check: 200 GET + 200 POST passes
    const livePass = await auditSubmission({
      demoUrl: base,
      probePosts: ["/api/ok"],
      noGithubRequired: true,
      noVideoRequired: true,
      bounties: ["XO"],
      allowLocalhost: true,
    });
    assert.equal(livePass.ok, true, `Expected live 200 GET + 200 POST to pass: ${livePass.failures.join("; ")}`);
    assert.equal(livePass.checks.demo_http_status, 200);
    assert.equal(livePass.checks.post_probes["/api/ok"], 200);

    // 3c. Real live TCP HTTP check: 200 GET + 404 POST (static-JSON fakeout!) MUST FAIL
    const live404Post = await auditSubmission({
      demoUrl: base,
      probePosts: ["/api/deleted"],
      noGithubRequired: true,
      noVideoRequired: true,
      bounties: ["XO"],
      allowLocalhost: true,
    });
    assert.equal(live404Post.ok, false, "Expected 404 POST route to fail LIVE_POST_BROKEN");
    assert.ok(live404Post.failures.some((f) => f.includes("LIVE_POST_BROKEN")));

    // 3d. Real live TCP HTTP check: 401 Auth Wall MUST FAIL
    const liveAuthWall = await auditSubmission({
      demoUrl: `${base}/auth-wall`,
      noGithubRequired: true,
      noVideoRequired: true,
      bounties: ["XO"],
      allowLocalhost: true,
    });
    assert.equal(liveAuthWall.ok, false, "Expected 401 auth wall to fail LIVE_DEMO_AUTH_WALL");
    assert.ok(liveAuthWall.failures.some((f) => f.includes("LIVE_DEMO_AUTH_WALL")));

    // 3e. Clean full offline pass with confirmed BLAZE traps + crisp 17-word tagline
    const cleanPass = await auditSubmission({
      demoUrl: "https://atprice.cash",
      githubUrl: "https://github.com/org/atprice",
      videoUrl: "https://youtu.be/abc123",
      rulesText: blazeRules,
      tracks: ["Mainnet Track"],
      bounties: ["Build With XO"],
      confirmed: ["mainnet", "rollcall", "wallet", "deck"],
      tagline: "Non-custodial limit orders for Bitcoin Cash. Set your price; a 113-byte covenant fills it.",
      skipNetwork: true,
    });
    assert.equal(cleanPass.ok, true, `Expected clean submission to pass: ${cleanPass.failures.join("; ")}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

await check("submit-audit.mjs auditReadmeText blocks boilerplate stubs and LLM text-only wallpaper, and passes visual proof-first READMEs", async () => {
  // 1. Untouched Next.js boilerplate -> FAIL
  const boiler = auditReadmeText("This is a Next.js project bootstrapped with create-next-app. Run npm run dev to start.");
  assert.equal(boiler.ok, false);
  assert.ok(boiler.failures.some((f) => f.includes("README_BOILERPLATE_OR_STUB")));

  // 2. LLM text-only wallpaper (ASCII box + folder tree + table + 0 screenshots) -> FAIL
  const llmWallpaper = [
    "# Autonomous Synergy Protocol",
    "An end-to-end decentralized orchestration layer for next-generation agent workflows across multiple chains and runtimes with full observability.",
    "```",
    "┌─────────┐   ┌──────────┐",
    "│  Agent  │──►│ Contract │",
    "└─────────┘   └──────────┘",
    "├── src/",
    "└── contracts/",
    "```",
    "| Module | Status |",
    "| --- | --- |",
    "| Engine | Ready |",
    "Run npm install and npm run dev to start testing locally on your machine right now.",
  ].join("\n");
  const wallRes = auditReadmeText(llmWallpaper);
  assert.equal(wallRes.ok, false);
  assert.ok(wallRes.failures.some((f) => f.includes("README_LLM_TEXT_WALLPAPER")));

  // 3. Empirical 1st-place proof-first README (punchline + live demo + video + real screenshot + Mermaid) -> PASS with 0 warnings
  const winnerReadme = [
    "# Parity",
    "**Same asset. Different price.** A parity radar for tokenized real-world assets built on the CoinMarketCap v5 RWA API.",
    "The S&P 500 has nine tokenized wrappers that traded a median 103 bps apart every hour over the last 30 days. Parity compares every wrapper against the listed stock and flags mispricing live.",
    "**Live demo:** https://parity-radar.vercel.app  ",
    "**Demo video:** https://youtu.be/sFDu41z_SCc (2:41)",
    "![Parity radar](docs/radar.png)",
    "## Architecture",
    "```mermaid",
    "flowchart LR",
    "  A[CMC RWA API] --> B[Normalizer] --> C[Spread Engine]",
    "```",
  ].join("\n\n");
  const winRes = auditReadmeText(winnerReadme);
  assert.equal(winRes.ok, true, `Expected visual proof-first README to pass: ${winRes.failures.join("; ")}`);
  assert.equal(winRes.warnings.length, 0, `Expected 0 warnings on clean README, got: ${winRes.warnings.join("; ")}`);

  // 4. Wiring into auditSubmission({ readmeText })
  const wiredFail = await auditSubmission({
    demoUrl: "https://atprice.cash",
    githubUrl: "https://github.com/org/atprice",
    videoUrl: "https://youtu.be/abc123",
    bounties: ["Build With XO"],
    readmeText: llmWallpaper,
    skipNetwork: true,
  });
  assert.equal(wiredFail.ok, false);
  assert.ok(wiredFail.failures.some((f) => f.includes("README_LLM_TEXT_WALLPAPER")));

  // 5. Condition-aware README checks (C7 expects Security + >=250 words; C11 expects Video; C1 catches >1200-word bloat)
  const c7Warn = auditReadmeText(winnerReadme, { condition: "C7" });
  assert.equal(c7Warn.ok, true);
  assert.equal(c7Warn.stats.condition, "C7");
  assert.equal(c7Warn.stats.archetype, "deep_settlement");
  assert.ok(c7Warn.warnings.some((w) => w.includes("README_MISSING_SECURITY [C7]")));
  assert.ok(c7Warn.warnings.some((w) => w.includes("README_TOO_THIN [C7]")));

  const c1Bloat = auditReadmeText(winnerReadme + "\n\n" + "word ".repeat(1250), { condition: "C1" });
  assert.equal(c1Bloat.stats.archetype, "fast_tactile_jam");
  assert.ok(c1Bloat.warnings.some((w) => w.includes("README_LENGTH_BLOAT [C1]")));
});

console.log(`\nSummary: ${passed} checks passed.`);
if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
