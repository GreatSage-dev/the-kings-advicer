#!/usr/bin/env node
/**
 * research-gate.mjs — Deterministic Phase 2 Research Gate for The King's Advicer.
 * Hard-fails (exit 1) when an ideation or audit output skips live external research,
 * uses bare marketing homepages, relies solely on Devpost, fabricates placeholders,
 * or leaves Candidate ideas ungrounded in primary receipts ([R1], [R2], [R3]).
 *
 * Usage:
 *   node scripts/research-gate.mjs --dossier-only --file path/to/dossier.md
 *   node scripts/research-gate.mjs --file path/to/advisory-report.md
 *   node scripts/research-gate.mjs --text "..." --min-receipts 2
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ALLOWED_SOURCE_TYPES = [
  "CHANGELOG",
  "GITHUB_ISSUE",
  "USER_COMPLAINT",
  "STATUTE_OR_DATA",
  "CROWD_CHECK",
  "DATA_SOURCE",
];

const WOUND_OR_CROWD_TYPES = new Set([
  "GITHUB_ISSUE",
  "USER_COMPLAINT",
  "STATUTE_OR_DATA",
  "CROWD_CHECK",
]);

const FAKE_HOST_OR_TOKEN_RE = /(example\.com|example\.org|localhost|127\.0\.0\.1|<url>|placeholder|\btbd\b|\btodo\b|\.\.\.)/i;
const RECEIPT_LINE_RE = /^\s*(?:\|\s*)?(?:[-*]\s*)?(?:\*\*|`)?\[(R\d+)\](?:\*\*|`)?(?=\s|\||:|-|$)/i;
const SOURCE_TYPE_RE = new RegExp(`\\b(${ALLOWED_SOURCE_TYPES.join("|")})\\b`);
const URL_EXTRACT_RE = /https?:\/\/[^\s<>|"'\]]+/gi;
const DATE_OR_VERSION_RE = /(?:\b(?:202\d|v\d+\.\d+|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|#\d+\b)/i;
const HTTP_STATUS_OR_SENSOR_RE = /(?:\b(?:http\s*|status[:=\s]*)?(?:200|201|204)\b|\b200\s*ok\b|\bSENSOR_OK\b|\bLOCAL_CAPTURE\b)/i;
const DATA_SAMPLE_RE = /(?:`[^`]{6,}`|"[^"]{6,}"|'[^']{6,}'|\bsample\s*[:=]\s*\S+)/i;
const LIVE_FEED_OR_JUMP_RE = /(?:\bChannel\s*4\b|\bWild\s+Domain\s+Jump\b|\blive\s+[a-z0-9/_-]+(?:\s+[a-z0-9/_-]+){0,3}\s+(?:api|apis|feed|feeds|telemetry|stream|streams|endpoint|endpoints)\b)/i;

function parseArgs(argv) {
  const args = {
    dossierOnly: false,
    minReceipts: 3,
    json: false,
    today: null,
    requireStep0: false,
    requireDataReceipt: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--text" && argv[i + 1] !== undefined) args.text = argv[++i];
    else if (k === "--file" && argv[i + 1]) args.file = argv[++i];
    else if (k === "--dossier-only") args.dossierOnly = true;
    else if (k === "--min-receipts" && argv[i + 1]) args.minReceipts = Math.max(1, parseInt(argv[++i], 10) || 3);
    else if (k === "--today" && argv[i + 1]) args.today = argv[++i];
    else if (k === "--require-step0") args.requireStep0 = true;
    else if (k === "--require-data-receipt") args.requireDataReceipt = true;
    else if (k === "--json") args.json = true;
  }
  return args;
}

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

function resolveToday(todayArg) {
  const iso = todayArg && /^\d{4}-\d{2}-\d{2}$/.test(todayArg)
    ? todayArg
    : new Date().toISOString().slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return { todayStr: iso, todayMs: Date.UTC(y, m - 1, d) };
}

function parseReceiptDate(line) {
  const isoMatch = line.match(/\b(202\d)-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]) - 1;
    const d = Number(isoMatch[3]);
    return { dateIso: `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`, dateMs: Date.UTC(y, m, d) };
  }
  const mdyMatch = line.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2}),?\s+(202\d)\b/i
  );
  if (mdyMatch) {
    const m = MONTH_MAP[mdyMatch[1].toLowerCase()];
    const d = Number(mdyMatch[2]);
    const y = Number(mdyMatch[3]);
    const mm = String(m + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return { dateIso: `${y}-${mm}-${dd}`, dateMs: Date.UTC(y, m, d) };
  }
  const myMatch = line.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(202\d)\b/i
  );
  if (myMatch) {
    const m = MONTH_MAP[myMatch[1].toLowerCase()];
    const y = Number(myMatch[2]);
    const mm = String(m + 1).padStart(2, "0");
    return { dateIso: `${y}-${mm}-15`, dateMs: Date.UTC(y, m, 15) };
  }
  const ymMatch = line.match(/\b(202\d)-(\d{2})\b/);
  if (ymMatch) {
    const y = Number(ymMatch[1]);
    const m = Number(ymMatch[2]) - 1;
    return { dateIso: `${ymMatch[1]}-${ymMatch[2]}-15`, dateMs: Date.UTC(y, m, 15) };
  }
  return { dateIso: null, dateMs: null };
}

function cleanUrl(raw) {
  return raw.replace(/[),.;|`\]]+$/, "");
}

function isDevpostHost(hostname) {
  const host = (hostname || "").toLowerCase();
  return host === "devpost.com" || host.endsWith(".devpost.com");
}

function hasDeepPath(parsedUrl) {
  const p = parsedUrl.pathname || "";
  return (p !== "" && p !== "/") || Boolean(parsedUrl.search) || Boolean(parsedUrl.hash);
}

export function validateResearchGate(
  rawText,
  { dossierOnly = false, minReceipts = 3, today = null, requireStep0 = false, requireDataReceipt = false } = {}
) {
  const text = (rawText || "").trim();
  const { todayStr, todayMs } = resolveToday(today);
  const failures = [];
  const warnings = [];

  if (!text) {
    return {
      ok: false,
      receiptCount: 0,
      candidateCount: 0,
      sourceTypes: [],
      failures: ["Empty input: provide Phase 2 Primary Research Receipts before running research-gate."],
      warnings: [],
    };
  }

  if (/\[UNVERIFIED\b|NO LIVE RESEARCH\b/i.test(text)) {
    failures.push(
      "Unverified research bypass detected ([UNVERIFIED / NO LIVE RESEARCH]). Stop ideation and ask the user for primary docs/links instead of guessing."
    );
  }

  const lines = text.split(/\r?\n/);
  const receipts = [];
  const receiptIds = new Set();
  const bodyLines = [];
  const allParsedUrls = [];

  for (const line of lines) {
    const match = line.match(RECEIPT_LINE_RE);
    if (!match) {
      bodyLines.push(line);
      continue;
    }

    const id = match[1].toUpperCase();
    if (receiptIds.has(id)) {
      failures.push(`Duplicate receipt ID [${id}]: each primary research receipt must have a unique ID.`);
      continue;
    }
    receiptIds.add(id);

    const typeMatch = line.match(SOURCE_TYPE_RE);
    const sourceType = typeMatch ? typeMatch[1] : null;
    if (!sourceType) {
      failures.push(
        `Receipt [${id}] is missing an exact uppercase Source Type tag (${ALLOWED_SOURCE_TYPES.join(", ")}).`
      );
    }

    const rawUrls = (line.match(URL_EXTRACT_RE) || []).map(cleanUrl);
    if (rawUrls.length === 0) {
      failures.push(`Receipt [${id}] has zero primary https:// URLs.`);
    }

    let hasValidNonHomepageUrl = false;
    for (const u of rawUrls) {
      if (FAKE_HOST_OR_TOKEN_RE.test(u)) {
        failures.push(`Receipt [${id}] contains a placeholder or fake URL/token: "${u}".`);
        continue;
      }
      try {
        const parsed = new URL(u);
        allParsedUrls.push(parsed);
        if (hasDeepPath(parsed)) {
          hasValidNonHomepageUrl = true;
        }
      } catch {
        failures.push(`Receipt [${id}] contains a malformed URL: "${u}".`);
      }
    }

    if (rawUrls.length > 0 && !hasValidNonHomepageUrl) {
      failures.push(
        `Receipt [${id}] only cites bare root marketing homepages. Cite a concrete deep path (/issues/123, /releases/..., /changelog/..., /docs/...).`
      );
    }

    if (!DATE_OR_VERSION_RE.test(line)) {
      failures.push(
        `Receipt [${id}] is missing a concrete date, year, version, or issue anchor (e.g., 2026-10-01, v1.4, #182, Oct).`
      );
    }

    const strippedFact = line
      .replace(URL_EXTRACT_RE, " ")
      .replace(/\[(R\d+)\]/gi, " ")
      .replace(SOURCE_TYPE_RE, " ")
      .replace(/[`*_|\[\]()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (strippedFact.length < 25) {
      failures.push(
        `Receipt [${id}] finding text is too short (${strippedFact.length} chars; minimum 25 chars of concrete verified fact/quote required).`
      );
    }

    if (sourceType === "DATA_SOURCE") {
      if (!HTTP_STATUS_OR_SENSOR_RE.test(line)) {
        failures.push(
          `Receipt [${id}] (DATA_SOURCE) is missing an explicit tested HTTP status code (e.g., 200 OK) or SENSOR_OK capture marker.`
        );
      }
      const lineWithoutTypeTag = line.replace(/`DATA_SOURCE`/g, "").replace(/`\[(R\d+)\]`/gi, "");
      if (!DATA_SAMPLE_RE.test(lineWithoutTypeTag)) {
        failures.push(
          `Receipt [${id}] (DATA_SOURCE) is missing a real sample payload line (quote or backtick a concrete sample excerpt from the tested response).`
        );
      }
    }

    const { dateIso, dateMs } = parseReceiptDate(line);
    receipts.push({ id, sourceType, urls: rawUrls, finding: strippedFact, dateIso, dateMs });
  }

  if (receipts.length < minReceipts) {
    failures.push(
      `Found ${receipts.length} primary research receipt(s); at least ${minReceipts} distinct dated, deep-linked receipts are required before leaving Phase 2.`
    );
  }

  const distinctTypes = new Set(receipts.map((r) => r.sourceType).filter(Boolean));
  if (receipts.length >= Math.min(2, minReceipts) && distinctTypes.size < Math.min(2, minReceipts)) {
    failures.push(
      `Found only ${distinctTypes.size} source type (${[...distinctTypes].join(", ") || "none"}); at least ${Math.min(2, minReceipts)} distinct source types are required.`
    );
  }

  const hasWoundOrCrowd = [...distinctTypes].some((t) => WOUND_OR_CROWD_TYPES.has(t));
  if (receipts.length > 0 && !hasWoundOrCrowd) {
    failures.push(
      "Receipts only contain CHANGELOG entries; at least 1 wound or crowd saturation receipt (GITHUB_ISSUE, USER_COMPLAINT, STATUTE_OR_DATA, or CROWD_CHECK) is required."
    );
  }

  if (allParsedUrls.length > 0 && allParsedUrls.every((u) => isDevpostHost(u.hostname))) {
    failures.push(
      "Devpost-only trap: every receipt points to devpost.com. You must cite external primary sources (GitHub issues, sponsor changelogs, docs, practitioner threads, or data)."
    );
  }

  // Calendar Reality Check: C2 (<90-day Day-Zero Primitive) vs. newest CHANGELOG date
  const claimsC2 = /\bC2\b|Day-Zero\s+(?:Sponsor\s+)?Primitive|<\s*90\s*-?\s*day/i.test(text);
  const datedChangelogs = receipts.filter((r) => r.sourceType === "CHANGELOG" && r.dateMs !== null);
  if (claimsC2 && datedChangelogs.length > 0) {
    datedChangelogs.sort((a, b) => b.dateMs - a.dateMs);
    const newest = datedChangelogs[0];
    const ageDays = Math.floor((todayMs - newest.dateMs) / 86400000);
    if (ageDays > 90) {
      failures.push(
        `Calendar Reality Failure: Report claims C2 (<90-day Day-Zero Primitive), but newest CHANGELOG receipt (${newest.dateIso}) is ${ageDays} days old relative to ${todayStr}. Re-classify as C3/C5/C10 product room.`
      );
    }
  }

  // Past-Date Future-Tense Hallucination Check
  const pastFuturePatterns = [
    /\b(?:ahead\s+of|before)\s+(?:the\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(?:\d{1,2},?\s+)?(202\d)\b/gi,
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(?:\d{1,2},?\s+)?(202\d)[^.\n]{0,55}\b(?:hasn'?t|has\s+not|not\s+yet|will\s+not|won'?t)\s+(?:activated|launched|shipped|gone\s+live|live)\b/gi,
  ];
  for (const re of pastFuturePatterns) {
    for (const m of text.matchAll(re)) {
      const mIdx = MONTH_MAP[m[1].toLowerCase()];
      const year = Number(m[2]);
      if (mIdx !== undefined && !Number.isNaN(year)) {
        const endOfMonthMs = Date.UTC(year, mIdx + 1, 0, 23, 59, 59, 999);
        if (endOfMonthMs < todayMs) {
          failures.push(
            `Date Hallucination Failure: Text treats '${m[0]}' as future/unactivated, but today is ${todayStr}. Verify live chain/release state before ideating or submitting.`
          );
        }
      }
    }
  }

  // Step-Zero Eligibility Block Check
  const step0Heading = text.match(/^#{1,3}\s+Step\s*(?:0|Zero)\b[^\n]*/im) || text.match(/\[STEP0\][^\n]*/im);
  let step0Block = "";
  if (step0Heading) {
    const startIdx = step0Heading.index;
    const afterStart = startIdx + step0Heading[0].length;
    const nextHeading = text.slice(afterStart).match(/^#{1,3}\s+/m);
    const endIdx = nextHeading ? afterStart + nextHeading.index : text.length;
    step0Block = text.slice(startIdx, endIdx);
  }
  if (step0Block) {
    const hasNetwork = /\b(mainnet|testnet|chipnet|devnet|web|mobile|cli|simulator|no-sdk|localnet)\b/i.test(step0Block);
    const hasDeadline = /\b(utc|gmt|est|et|pst|ist|dubai|deadline|cutoff)\b/i.test(step0Block);
    const hasDeliverables = /\b(deliverable|deliverables|video|live|url|roll\s*call|template|repo|github|demo)\b/i.test(step0Block);
    const missing = [];
    if (!hasNetwork) missing.push("target network/environment");
    if (!hasDeadline) missing.push("UTC/timezone deadline");
    if (!hasDeliverables) missing.push("mandatory deliverables/rules");
    if (missing.length > 0) {
      const msg = `Step Zero Block Incomplete: missing ${missing.join(", ")}.`;
      if (requireStep0) failures.push(msg);
      else warnings.push(msg);
    }
  } else if (requireStep0) {
    failures.push(
      "Step Zero Failure: Missing '## Step Zero' eligibility block (--require-step0). Transcribe target network, exact UTC cutoff, and mandatory deliverables first."
    );
  } else if (!dossierOnly) {
    warnings.push(
      "Step Zero Warning: No '## Step Zero' eligibility block found. Transcribe exact network, UTC cutoff, and mandatory deliverables before committing architecture (use --require-step0 to enforce)."
    );
  }

  const dataSourceIds = new Set(receipts.filter((r) => r.sourceType === "DATA_SOURCE").map((r) => r.id));
  const bodyTextForDataCheck = bodyLines.join("\n");
  const needsDataReceipt =
    requireDataReceipt || (!dossierOnly && LIVE_FEED_OR_JUMP_RE.test(bodyTextForDataCheck));
  if (needsDataReceipt && dataSourceIds.size === 0) {
    failures.push(
      "Data Source Receipt Failure: Missing [R4] DATA_SOURCE receipt. Every live feed/API named in the pitch (and any Channel 4 Wild Domain Jump) requires a tested URL, HTTP status code (e.g., 200 OK), and one real sample line."
    );
  }

  let candidateCount = 0;
  if (!dossierOnly) {
    const bodyText = bodyTextForDataCheck;
    const bodyCitations = [...bodyText.matchAll(/\[(R\d+)\]/gi)].map((m) => m[1].toUpperCase());
    for (const cid of bodyCitations) {
      if (!receiptIds.has(cid)) {
        failures.push(`Body cites dangling receipt [${cid}] which is not declared in Primary Research Receipts.`);
      }
    }

    const headingMatches = [...bodyText.matchAll(/^##\s+Candidate\b[^\n]*/gim)];
    candidateCount = headingMatches.length;

    if (candidateCount > 0) {
      for (let idx = 0; idx < headingMatches.length; idx++) {
        const start = headingMatches[idx].index;
        const afterHeading = start + headingMatches[idx][0].length;
        const nextSectionMatch = bodyText.slice(afterHeading).match(/^##\s+/m);
        const end = nextSectionMatch ? afterHeading + nextSectionMatch.index : bodyText.length;
        const block = bodyText.slice(start, end);
        const label = headingMatches[idx][0].replace(/^##\s+/, "").trim();

        const blockCitations = [...new Set([...block.matchAll(/\[(R\d+)\]/gi)].map((m) => m[1].toUpperCase()))];
        if (blockCitations.length === 0) {
          failures.push(`"${label}" is ungrounded: cite at least one [R#] receipt showing which verified finding birthed it.`);
        }
        for (const cid of blockCitations) {
          if (!receiptIds.has(cid)) {
            failures.push(`"${label}" cites dangling receipt [${cid}] which does not exist in Primary Research Receipts.`);
          }
        }
        if (LIVE_FEED_OR_JUMP_RE.test(block) && dataSourceIds.size > 0) {
          const citesDataSource = blockCitations.some((cid) => dataSourceIds.has(cid));
          if (!citesDataSource) {
            failures.push(
              `"${label}" claims a live external feed/API or Wild Domain Jump without citing a declared DATA_SOURCE ([R4]) receipt.`
            );
          }
        }
      }
    } else {
      const validBodyCitations = bodyCitations.filter((cid) => receiptIds.has(cid));
      if (validBodyCitations.length === 0) {
        failures.push(
          "No ## Candidate sections found and prose body has 0 [R#] citations. Cite at least one declared [R#] receipt in your audit/analysis."
        );
      }
    }
  }

  return {
    ok: failures.length === 0,
    receiptCount: receipts.length,
    candidateCount,
    sourceTypes: [...distinctTypes],
    failures,
    warnings,
  };
}

const isMain =
  process.argv[1] &&
  (process.platform === "win32"
    ? path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()
    : path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]));

if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  let input = args.text;
  if (!input && args.file) {
    input = fs.readFileSync(args.file, "utf8");
  } else if (!input && !process.stdin.isTTY) {
    input = fs.readFileSync(0, "utf8");
  }

  const res = validateResearchGate(input, {
    dossierOnly: args.dossierOnly,
    minReceipts: args.minReceipts,
    today: args.today,
    requireStep0: args.requireStep0,
    requireDataReceipt: args.requireDataReceipt,
  });

  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(
      `research-gate: ${res.ok ? "PASS" : "FAIL"} (${res.receiptCount} receipts, ${res.candidateCount} candidates checked)`
    );
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
    for (const f of res.failures) console.error(`  FAIL: ${f}`);
  }
  process.exit(res.ok ? 0 : 1);
}
