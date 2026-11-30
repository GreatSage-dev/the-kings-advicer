#!/usr/bin/env node
/**
 * frame-lint.mjs — Deterministic Birth-Frame & Anti-Slop Linter.
 * Enforces Framing Engineering 4 (lexical CI gate) before an idea pitch is accepted.
 *
 * Exit 0: Crisp, concrete, slop-free Birth Frame.
 * Exit 1: Violates buzzword ban, word cap, stack-dump opener (AF1), or concreteness check.
 *
 * Usage:
 *   node scripts/frame-lint.mjs --text "Cursor for Surgery. ..."
 *   node scripts/frame-lint.mjs --file path/to/frame.md
 */

import fs from "node:fs";

const BANNED_SLOP_WORDS = [
  "seamless",
  "seamlessly",
  "robust",
  "revolutionize",
  "revolutionary",
  "empower",
  "empowering",
  "leverage",
  "leveraging",
  "orchestrate",
  "orchestrating",
  "trustless",
  "cutting-edge",
  "next-gen",
  "next-generation",
  "game-changer",
  "game-changing",
  "synergy",
  "paradigm",
  "holistic",
  "hyper-scalable",
  "democratize",
  "unleash",
  "transformative",
  "state-of-the-art",
];

const STACK_DUMP_TERMS = [
  "next.js",
  "nextjs",
  "react",
  "solidity",
  "typescript",
  "python",
  "langchain",
  "langgraph",
  "tailwind",
  "supabase",
  "vercel",
  "postgres",
  "docker",
  "kubernetes",
  "foundry",
  "ethers.js",
  "wagmi",
  "vite",
];

const TECH_JARGON_TERMS = new Set([
  "unbounded",
  "unrolling",
  "mempool",
  "concurrency",
  "bottleneck",
  "bottlenecks",
  "covenant",
  "covenants",
  "cashtokens",
  "cashvm",
  "utxo",
  "zk-snark",
  "zk-stark",
  "groth16",
  "plonk",
  "sequencer",
  "calldata",
  "bytecode",
  "opcodes",
  "merkle",
  "precompile",
  "precompiles",
  "sharding",
  "homomorphic",
  "ciphertext",
  "byzantine",
  "finality",
  "cryptographic",
  "decentralized",
  "permissionless",
  "composable",
  "interoperability",
  "trust-minimized",
  "zero-knowledge",
  "state-transition",
  "burn-to-mint",
  "attestation",
  "primitives",
  "protocol-level",
  "on-chain",
  "off-chain",
  "sub-millisecond",
  "script",
  "loop",
]);

function parseArgs(argv) {
  const args = { maxWords: 300, json: false, hero: false, tagline: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--text" && argv[i + 1] !== undefined) args.text = argv[++i];
    else if (k === "--file" && argv[i + 1]) args.file = argv[++i];
    else if (k === "--max-words" && argv[i + 1]) args.maxWords = parseInt(argv[++i], 10) || 300;
    else if (k === "--json") args.json = true;
    else if (k === "--hero") args.hero = true;
    else if (k === "--tagline") args.tagline = true;
  }
  return args;
}

export function lintBirthFrame(rawText, { maxWords = 300, hero = false, tagline = false } = {}) {
  const text = (rawText || "").trim();
  const failures = [];
  const warnings = [];

  if (!text) {
    return { ok: false, wordCount: 0, failures: ["Empty frame text provided."], warnings: [] };
  }

  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  if (wordCount > maxWords) {
    failures.push(`Word count ${wordCount} exceeds max ${maxWords} pre-technical words (AF5 bloat). Cut backstory before engineering details.`);
  } else if (wordCount > 150) {
    warnings.push(`Word count ${wordCount} > 150 words; tighten into a sharper 4-Line Birth Frame if possible.`);
  }

  // 1. Check banned Wernicke AI slop words (AF3)
  const low = text.toLowerCase();
  const foundSlop = BANNED_SLOP_WORDS.filter((w) => new RegExp(`\\b${w.replace("-", "[- ]?")}\\b`, "i").test(low));
  if (foundSlop.length > 0) {
    failures.push(`Wernicke Jargon Fog (AF3) detected: [${foundSlop.join(", ")}]. Replace adjectives with concrete nouns, numbers, and verbs.`);
  }

  // 2. Check Anti-Frame AF1: SDK Stack-Dump Opener in the first sentence
  const sentences = text.split(/(?<=[.!?\n])\s+/).map((s) => s.trim()).filter(Boolean);
  const firstSentence = (sentences[0] || "").toLowerCase();
  const stackHitsInOpener = STACK_DUMP_TERMS.filter((t) => firstSentence.includes(t));
  if (stackHitsInOpener.length >= 2) {
    failures.push(`SDK Stack-Dump Opener (AF1): First sentence lists tech stack [${stackHitsInOpener.join(", ")}] instead of the hook, casualty wall, or physical dare.`);
  }

  // 2b. Check Anti-Frame AF6: Technical Jargon Wall & 15-Year-Old Readability Gate in opening 2 sentences
  const opening = sentences.slice(0, 2).join(" ").toLowerCase();
  const openTokens = opening.match(/[a-z0-9-]+/g) || [];
  const jargonHits = [...new Set(openTokens.filter((tok) => TECH_JARGON_TERMS.has(tok)))];
  const jargonStacks = [];
  if (openTokens.length >= 3) {
    const winLen = Math.min(4, openTokens.length);
    for (let i = 0; i <= openTokens.length - winLen; i++) {
      const windowSlice = openTokens.slice(i, i + winLen);
      const countInWin = windowSlice.filter((tok) => TECH_JARGON_TERMS.has(tok)).length;
      if (countInWin >= 3) {
        const span = windowSlice.join(" ");
        if (!jargonStacks.includes(span)) jargonStacks.push(span);
      }
    }
  }
  if (jargonStacks.length > 0) {
    failures.push(
      `AF6 Technical Jargon Wall: dense protocol/compiler stack [${jargonStacks.join(" | ")}] fails the 15-year-old plain-English test.`
    );
  }
  if (jargonHits.length >= 4) {
    failures.push(
      `AF6 Technical Jargon Overload in opener (${jargonHits.length} dense terms: [${jargonHits.join(", ")}]). Rewrite opening in plain everyday language.`
    );
  }

  // 3. Check Anti-Frame AF2: Polite Incrementalism without concrete inversion/mechanism
  if (/^(an?\s+)?(better|cleaner|faster|smarter|improved|enhanced)\s+(ui|dashboard|interface|tool|platform|wrapper)/i.test(firstSentence)) {
    warnings.push("Possible Polite Incrementalism (AF2): Avoid opening with 'a better/cleaner dashboard for...'; lead with a Giant Compression, Polarity Flip, or Hard Denominator.");
  }

  // 4. Concreteness check: skipped in --hero mode so 4-6 word H1 punchlines pass;
  //    in --tagline mode (DoraHacks/Devfolio submission card), warn instead of failing if no metric yet (+6.2 pp empirical lift)
  const hasConcreteMetricOrRoute = /(\d+|\/\w+|\$\d+|bps|ms|kb|mw|byte|%)/i.test(text);
  const hasAnchorConnector = /\b(for|instead of|without|refuses|blocks|turns|flips|scans|calls|holds|fills|splits|pays|bridges|verifies|proves)\b/i.test(text);
  if (!hero && !tagline) {
    if (!hasConcreteMetricOrRoute && !hasAnchorConnector) {
      failures.push("Zero concrete anchors found: include a specific metric/cost/route (/judge, /rob, 18,000, $0.001, 100mW) OR concrete verb/giant anchor ('X for Y', 'refuses', 'scans').");
    }
  } else if (tagline && !hasConcreteMetricOrRoute) {
    warnings.push("Empirical Tip (+6.2 pp lift across 3,957 winners): Consider adding one concrete number, byte size, latency, or dollar figure (e.g., '113-byte contract', '$0.001', '64-second').");
  }

  // 5. Check Anti-Frame AF7: Empirically Calibrated Hero / Tagline / Wall-of-Text Gate (3,957-winner study)
  //    - Full Birth Frame: warns on paragraphs with >= 4 sentences
  //    - --tagline (DoraHacks/Devfolio submission vision): sweet spot is 11-25 words (1-2 crisp sentences);
  //      warns on vague <= 6 word taglines, FAILS on > 35 word walls (-1.3 pp) or >= 3 sentences in one card.
  //    - --hero (website H1 headline only): FAILS on > 12 words or >= 2 sentences in one H1 line.
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (hero) {
    const firstLine = text.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || "";
    const firstLineWords = firstLine.split(/\s+/).filter(Boolean).length;
    if (firstLineWords > 12) {
      failures.push(`AF7 Hero Bloat: Landing-page H1 hero has ${firstLineWords} words (max 12). Compress into a single crisp line ("Bridge anything to Bitcoin Cash.").`);
    }
    for (const p of paragraphs) {
      const sentCount = p.split(/(?<=[.!?])\s+/).filter(Boolean).length;
      if (sentCount >= 2) {
        failures.push(`AF7 Hero Wall-of-Text: Landing-page H1 hero block has ${sentCount} sentences (max 1 sentence per hero line; use --tagline for 2-sentence submission cards).`);
        break;
      }
    }
  } else if (tagline) {
    if (wordCount <= 6) {
      warnings.push(`AF7 Vague Tagline Warning (${wordCount} words): Across 26,489 projects, 1-6 word taglines underperform (15.7% win rate) vs. concrete 11-25 word 1-2 sentence descriptions (24.6%).`);
    }
    if (wordCount > 35) {
      failures.push(`AF7 Tagline Wall-of-Text: Submission tagline has ${wordCount} words (max 35; >35 words drops win rate on DoraHacks). Tighten to 11-25 words in 1-2 crisp sentences.`);
    }
    for (const p of paragraphs) {
      const sentCount = p.split(/(?<=[.!?])\s+/).filter(Boolean).length;
      if (sentCount >= 3) {
        failures.push(`AF7 Tagline Wall-of-Text: Submission card paragraph has ${sentCount} sentences (max 2 crisp sentences).`);
        break;
      }
    }
  } else {
    for (const p of paragraphs) {
      const sentCount = p.split(/(?<=[.!?])\s+/).filter(Boolean).length;
      if (sentCount >= 4) {
        warnings.push(`AF7 Wall-of-Text Warning: Paragraph has ${sentCount} sentences; split into crisp <= 3 sentence blocks so tired judges never stop reading.`);
        break;
      }
    }
  }

  return {
    ok: failures.length === 0,
    wordCount,
    foundSlop,
    stackHitsInOpener,
    jargonHits,
    jargonStacks,
    failures,
    warnings,
  };
}

// CLI entrypoint
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const args = parseArgs(process.argv.slice(2));
  let input = args.text;
  if (!input && args.file) {
    input = fs.readFileSync(args.file, "utf8");
  } else if (!input && !process.stdin.isTTY) {
    input = fs.readFileSync(0, "utf8");
  }

  const res = lintBirthFrame(input, { maxWords: args.maxWords, hero: args.hero, tagline: args.tagline });
  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`frame-lint: ${res.ok ? "PASS" : "FAIL"} (${res.wordCount} words)`);
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
    for (const f of res.failures) console.error(`  FAIL: ${f}`);
  }
  process.exit(res.ok ? 0 : 1);
}
