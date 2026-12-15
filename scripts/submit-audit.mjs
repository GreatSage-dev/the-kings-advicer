#!/usr/bin/env node
/**
 * submit-audit.mjs — Executable Pre-Submission Kill-Switch & Live Inspector.
 *
 * Built directly from empirical forensics across 3,957 verified winners vs. 22,816 paired
 * non-winners, 156 BLAZE-style DoraHacks rulebooks, 400 live demo probes, 120 bare-cloned repos,
 * and 3,228 live GitHub READMEs (2,136 verified winners vs. 1,092 paired same-hackathon controls).
 *
 * Blocks self-inflicted hackathon disqualifications BEFORE you click Submit:
 *  1. Triple-Proof completeness (Public GitHub + Live Non-GitHub Demo URL + Demo Video URL)
 *  2. Live HTTP GET on --demo-url (blocks 404/5xx, 401/403 Vercel auth walls, dead DNS)
 *  3. Live HTTP POST smoke tests on --probe-post routes (blocks static-JSON fakeouts / 404 APIs)
 *  4. Local/Remote GitHub repo integrity (publicly accessible, >2 commits, README quality, tests, zero TODO/mockData, commit-freeze check)
 *  5. Live hackathon rulebook trap scanner (DoraHacks API or --rules-file):
 *     Mainnet, Roll Call/Telegram/Discord, Wallet/SDK, Pitch Deck Template, Commit Freeze, Single-Track Ban
 *  6. Track/Bounty stacking hygiene (warns on 0 bounties; FAILS on single-track-ban violation)
 *  7. Submission copy linting via frame-lint.mjs (--tagline / --submission-file) & README audit (--readme-file / --repo-dir)
 *
 * Usage:
 *   node scripts/submit-audit.mjs \
 *     --demo-url https://myapp.vercel.app \
 *     --probe-post /api/wallet/demo,/api/claim \
 *     --github-url https://github.com/org/repo \
 *     --video-url https://youtu.be/abc123 \
 *     --bounties "Build With XO,SolidCash" \
 *     --hackathon-url https://dorahacks.io/hackathon/bchblaze2026/detail \
 *     --confirmed mainnet,rollcall,wallet,deck \
 *     --tagline "Non-custodial limit orders for Bitcoin Cash. Set your price; a CashScript covenant fills it." \
 *     --repo-dir .
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { lintBirthFrame } from "./frame-lint.mjs";

const NON_APP_HOSTS = [
  "github.com",
  "gitlab.com",
  "bitbucket.org",
  "youtube.com",
  "youtu.be",
  "loom.com",
  "vimeo.com",
  "figma.com",
  "canva.com",
  "docs.google.com",
  "drive.google.com",
  "notion.so",
  "x.com",
  "twitter.com",
  "t.me",
];

const PLACEHOLDER_HOSTS = ["localhost", "127.0.0.1", "0.0.0.0", "example.com", "placeholder"];

const README_BOILERPLATE_RE =
  /bootstrapped with \[?create[- ](?:next|react)[- ]app|getting started with create react app|this template provides a minimal setup to get react working in vite|foundry is a blazing fast, portable and modular toolkit|recommended ide setup.*volar/i;

function normalizeConditionCode(cond) {
  const c = String(cond || "").trim().toUpperCase();
  if (!c) return "";
  if (/^C10[-_]?B$/.test(c) || c.includes("C10B") || c.includes("VERTICAL_PRACTITIONER")) return "C10-B";
  if (/^C11[-_]?B$/.test(c) || c.includes("C11B") || c.includes("COMMUNITY_MEME")) return "C11-B";
  const m = c.match(/\bC(11|10|[1-9])\b/) || c.match(/COND_C(11|10|[1-9])_/);
  return m ? `C${m[1]}` : "";
}

const CONDITION_README_PROFILES = {
  C1: { archetype: "fast_tactile_jam", maxWords: 1200, minWords: 120 },
  C4: { archetype: "fast_tactile_jam", maxWords: 1200, minWords: 120 },
  "C11-B": { archetype: "fast_tactile_jam", maxWords: 1000, minWords: 100 },
  C2: { archetype: "sdk_practitioner", maxWords: 1600, minWords: 200 },
  C10: { archetype: "sdk_practitioner", maxWords: 1600, minWords: 200, expectSecurity: true, expectBench: true },
  "C10-B": { archetype: "sdk_practitioner", maxWords: 1600, minWords: 200 },
  C3: { archetype: "deep_settlement", maxWords: 2500, minWords: 250, expectArch: true },
  C5: { archetype: "deep_settlement", maxWords: 2500, minWords: 250, expectArch: true, expectSecurity: true },
  C7: { archetype: "deep_settlement", maxWords: 2500, minWords: 250, expectArch: true, expectSecurity: true },
  C8: { archetype: "open_visual_sell", maxWords: 2000, minWords: 200 },
  C11: { archetype: "open_visual_sell", maxWords: 2000, minWords: 200, expectVideo: true },
  C6: { archetype: "quant_hardware", maxWords: 1500, minWords: 200, expectArch: true, expectBench: true },
  C9: { archetype: "quant_hardware", maxWords: 1500, minWords: 200, expectArch: true, expectBench: true },
};

export function auditReadmeText(rawText, { condition = "" } = {}) {
  const clean = String(rawText || "").replace(/\r\n/g, "\n");
  const condCode = normalizeConditionCode(condition);
  const profile = CONDITION_README_PROFILES[condCode] || null;
  const failures = [];
  const warnings = [];
  const words = clean.split(/\s+/).filter(Boolean).length;
  const mdImg = (clean.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length;
  const htmlImg = (clean.match(/<img\s[^>]*src=/gi) || []).length;
  const badges = (clean.match(/img\.shields\.io|badgen\.net|badge\.svg|shields\.io/gi) || []).length;
  const screenshots = Math.max(0, mdImg + htmlImg - badges);
  const hasAsciiBox = /[┌┐└┘├┤┬┴┼─│═║╔╗╚╝╠╣╦╩╬]|──►|\+--{2,}\+/.test(clean);
  const hasDirTree = /(├──|└──)/.test(clean);
  const hasMermaid = /```mermaid/i.test(clean);
  const hasTable = /^\s*\|?[\s:-]+\|[\s|:-]+$/m.test(clean);
  const hasLiveDemo =
    /(vercel\.app|netlify\.app|fly\.dev|onrender\.com|railway\.app|pages\.dev|web\.app|firebaseapp\.com|streamlit\.app|huggingface\.co\/spaces|replit\.app|herokuapp\.com|github\.io|\blive\s+demo\b|\btry\s+it\b|\bdeployed\s+app\b)/i.test(
      clean
    );
  const hasVideo =
    /(youtube\.com|youtu\.be|loom\.com|vimeo\.com|tella\.tv|x\.com\/[^/\s]+\/status|twitter\.com\/[^/\s]+\/status|\.mp4\b|\bdemo\s+video\b|\bvideo\s+demo\b)/i.test(
      clean
    );
  const hasArchSection = /^#{1,3}\s+.*(architecture|system\s+design|how\s+it\s+works|protocol|technical)/im.test(clean);
  const hasSecuritySection = /^#{1,3}\s+.*(security|audit|threat|invariant|safety|privacy|compliance)/im.test(clean);
  const hasBenchOrMetrics = /\b(benchmark|accuracy|f1|auc|latency|throughput|p95|p99|gas\s+cost|gas\s+saved)\b|\d+(\.\d+)?\s*(ms|%|tps|x\s+faster)/i.test(clean);
  const isBoilerplate = README_BOILERPLATE_RE.test(clean) || words < 40;
  const llmTextWallpaper = (hasAsciiBox || hasDirTree) && hasTable && screenshots === 0;
  const maxWords = profile ? profile.maxWords : 2500;

  if (isBoilerplate) {
    failures.push(
      `README_BOILERPLATE_OR_STUB: README is untouched framework boilerplate or <40 words (${words} words; 0.56x within-hackathon odds ratio across 3,228 repos).`
    );
  } else {
    if (llmTextWallpaper) {
      failures.push(
        "README_LLM_TEXT_WALLPAPER: README mixes ASCII box/folder trees + Markdown tables with ZERO real screenshots (1.58x loser signature on DoraHacks). Add real product screenshots and replace ASCII boxes with a rendered Mermaid diagram or image."
      );
    }
    if (screenshots === 0) {
      warnings.push(
        "README_NO_VISUAL_PROOF: 0 non-badge screenshots/images found (real screenshots carry 1.44x within-hackathon odds ratio and appear in 38.2% of Grand/Multi-prize winners)."
      );
    }
    if (!hasLiveDemo && !hasVideo) {
      warnings.push(
        "README_NO_LIVE_OR_VIDEO_LINK: No live demo URL (1.57x OR) or demo video link (1.67x OR) found in README. Place Track + Live Demo + Video above the fold."
      );
    }
    if ((hasAsciiBox || hasDirTree) && !llmTextWallpaper) {
      warnings.push(
        "README_ASCII_BOX_OR_TREE: ASCII architecture boxes and ├── folder trees are negative on both DoraHacks and Devfolio. Prefer a real screenshot or rendered Mermaid diagram (2.18x MH-OR)."
      );
    }
    if (words > maxWords) {
      warnings.push(
        `README_LENGTH_BLOAT${condCode ? ` [${condCode}]` : ""}: README is ${words} words (exceeds ${maxWords}-word ceiling${condCode ? ` for ${condCode}` : ""}; Grand/Multi-prize median is 508 words). Trim to crisp proof-first sections.`
      );
    }
    if (profile) {
      if (words < profile.minWords) {
        warnings.push(
          `README_TOO_THIN [${condCode}]: README is only ${words} words (recommended >=${profile.minWords} words for ${condCode} ${profile.archetype} rooms).`
        );
      }
      if (profile.expectArch && !hasArchSection && !hasMermaid) {
        warnings.push(
          `README_MISSING_ARCH [${condCode}]: 49-66% of ${condCode} winners include an Architecture / How It Works section or Mermaid diagram.`
        );
      }
      if (profile.expectSecurity && !hasSecuritySection) {
        warnings.push(
          `README_MISSING_SECURITY [${condCode}]: 26-38% of ${condCode} winners include a Security / Invariants / Compliance section.`
        );
      }
      if (profile.expectBench && !hasBenchOrMetrics) {
        warnings.push(
          `README_MISSING_BENCHMARKS [${condCode}]: ${condCode} winners lead with quantified benchmarks/metrics (latency, accuracy, throughput, or cost).`
        );
      }
      if (profile.expectVideo && !hasVideo) {
        warnings.push(
          `README_MISSING_VIDEO [${condCode}]: 39% of ${condCode} Zero-Sponsor Open winners embed a narrated demo video link above the fold.`
        );
      }
    }
  }

  return {
    ok: failures.length === 0,
    failures,
    warnings,
    stats: {
      condition: condCode || null,
      archetype: profile?.archetype || null,
      words,
      screenshots,
      hasLiveDemo,
      hasVideo,
      hasMermaid,
      hasAsciiBox,
      hasDirTree,
      hasTable,
      hasArchSection,
      hasSecuritySection,
      hasBenchOrMetrics,
      isBoilerplate,
      llmTextWallpaper,
    },
  };
}

export function scanRulebookText(rawText) {
  const txt = String(rawText || "");
  const traps = {
    mainnet_required: /\bmainnet\b/i.test(txt) && /\b(must|require\w*|mandatory|include|deploy\w*|transaction|tx|live)\b/i.test(txt),
    rollcall_or_chat: /\b(roll\s*call|telegram|discord|workshop|demo\s*day|live\s*pitch|check[- ]in|attend)\b/i.test(txt),
    specific_wallet_or_sdk: /\b(wizardconnect|metamask|phantom|keplr|passkey|smart\s*wallet|sbtc|xo\s*template|mandatory.*sdk|must\s+integrate|must\s+use)\b/i.test(txt),
    pitch_deck_template: /\b(widget\s*factory|presentation\s*template|slide\s*template|pitch\s*deck|google\s*slides)\b/i.test(txt),
    demo_video_required: /\b(demo\s*video|pitch\s*video|video\s*demo|walkthrough\s*video|youtube|loom)\b/i.test(txt),
    live_demo_required: /\b(live\s*(?:hosted|usable|clickable)?\s*demo|live\s*url|working\s*prototype|deployed\s*(?:app|url|version)|simply\s*click\s*a\s*website)\b/i.test(txt),
    commit_window_freeze: /\b(built\s*(?:from\s*scratch|during\s*the\s*hackathon)|no\s*commits\s*after|commit\s*history|late\s*submissions?\s*(?:will\s*not|are\s*not))\b/i.test(txt),
    no_mock_data: /\b(mock\s*data.*disqualif|no\s*mock|must\s*work\s*end[- ]to[- ]end)\b/i.test(txt),
    single_track_ban: /\b(one\s*track\b[^.\n]{0,60}\bonly|submitting\s*(?:multiple\s*times\s*)?to\s*more\s*than\s*one\s*track\s*(?:will|leads?)\s*(?:lead\s*to\s*)?(?:an?\s*)?(?:automatic\s*)?disqualif)\b/i.test(txt),
    explicit_dq_clause: /\b(disqualif\w*|ineligib\w*|will\s*not\s*be\s*considered)\b/i.test(txt),
  };
  return traps;
}

function parseCsv(val) {
  return String(val || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function isHttpUrl(u) {
  return /^https?:\/\/[^/\s]+\S*$/i.test(String(u || "").trim());
}

function checkDemoUrlFormat(demoUrl, { allowLocalhost = false } = {}) {
  const u = String(demoUrl || "").trim();
  if (!u) return { ok: false, code: "EMPTY_DEMO_URL", msg: "TRIPLE_PROOF: --demo-url is blank (83%+ of winners populate a live demo URL; blank cards get skipped)." };
  if (!isHttpUrl(u)) return { ok: false, code: "INVALID_DEMO_URL", msg: `TRIPLE_PROOF: --demo-url '${u}' is not a valid http(s) URL.` };
  const low = u.toLowerCase();
  if (!allowLocalhost && PLACEHOLDER_HOSTS.some((h) => low.includes(h))) {
    return { ok: false, code: "LOCALHOST_OR_PLACEHOLDER", msg: `TRIPLE_PROOF: --demo-url '${u}' points to localhost/placeholder instead of a live public deployment.` };
  }
  if (NON_APP_HOSTS.some((h) => low.includes(h))) {
    return { ok: false, code: "NON_APP_LINK_IN_DEMO_FIELD", msg: `TRIPLE_PROOF: --demo-url '${u}' points to a repo/video/doc host instead of a clickable hosted app.` };
  }
  return { ok: true, code: "OK", msg: "" };
}

function inspectLocalRepo(repoDir, { deadlineIso = "", commitFreeze = false, zeroMock = true, condition = "" } = {}) {
  const failures = [];
  const warnings = [];
  const stats = { commits: 0, testFiles: 0, hasReadme: false, afterDeadlineCommits: 0, mockHits: [] };

  try {
    const logOut = execFileSync("git", ["-C", repoDir, "log", "--format=%ct"], { encoding: "utf8", timeout: 10000 });
    const tsList = logOut
      .split(/\r?\n/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n));
    stats.commits = tsList.length;

    if (stats.commits <= 2) {
      failures.push(
        `REPO_COMMIT_DUMP: Local repo has only ${stats.commits} commit(s) (<= 2 commits is an 8.1x loser signature across 120 bare-cloned DoraHacks repos).`
      );
    }

    if (deadlineIso) {
      const deadlineSec = Math.floor(Date.parse(deadlineIso) / 1000);
      if (Number.isFinite(deadlineSec)) {
        stats.afterDeadlineCommits = tsList.filter((t) => t > deadlineSec).length;
        if (stats.afterDeadlineCommits > 0) {
          if (commitFreeze) {
            failures.push(
              `COMMIT_FREEZE_VIOLATION: ${stats.afterDeadlineCommits} commit(s) are timestamped AFTER deadline ${deadlineIso} while commit freeze is active.`
            );
          } else {
            warnings.push(
              `Post-Deadline Commits Notice: ${stats.afterDeadlineCommits} commit(s) exist after ${deadlineIso}. Verify whether this hackathon enforces a commit freeze.`
            );
          }
        }
      }
    }

    const filesOut = execFileSync("git", ["-C", repoDir, "ls-files"], { encoding: "utf8", timeout: 10000 });
    const files = filesOut.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const readmeRel = files.find((f) => path.basename(f).toLowerCase() === "readme.md");
    stats.hasReadme = Boolean(readmeRel);
    if (!stats.hasReadme) {
      failures.push("MISSING_README: Repository has no tracked README.md.");
    } else {
      const readmePath = path.join(repoDir, readmeRel);
      if (fs.existsSync(readmePath)) {
        const readmeAudit = auditReadmeText(fs.readFileSync(readmePath, "utf8"), { condition });
        stats.readmeAudit = readmeAudit.stats;
        failures.push(...readmeAudit.failures);
        warnings.push(...readmeAudit.warnings);
      }
    }
    const testFiles = files.filter((f) => /(^|\/)(test|tests|__tests__|spec)\/|\.(test|spec)\.(ts|tsx|js|jsx|mjs|py|sol|rs)$/i.test(f));
    stats.testFiles = testFiles.length;
    if (stats.testFiles === 0) {
      warnings.push("NO_AUTOMATED_TESTS: 0 test files found in git ls-files (83.0% of verified DoraHacks winners ship automated tests vs. 69.2% of non-winners).");
    }

    if (zeroMock) {
      const codeFiles = files.filter(
        (f) =>
          /\.(ts|tsx|js|jsx|mjs|py|sol|cash|rs)$/i.test(f) &&
          !/(\.test\.|\.spec\.|\/tests?\/|__tests__|fixtures?\/)/i.test(f)
      );
      for (const rel of codeFiles.slice(0, 120)) {
        const full = path.join(repoDir, rel);
        if (!fs.existsSync(full)) continue;
        try {
          const content = fs.readFileSync(full, "utf8");
          if (/\/\/\s*TODO\b|const\s+mockData\s*=/i.test(content)) {
            stats.mockHits.push(rel);
          }
        } catch {
          // ignore unreadable binary/large files
        }
      }
      if (stats.mockHits.length > 0) {
        failures.push(
          `ZERO_MOCK_VIOLATION: Found '// TODO' or 'const mockData =' in source files: [${stats.mockHits.slice(0, 5).join(", ")}].`
        );
      }
    }
  } catch (err) {
    failures.push(`REPO_AUDIT_ERROR: Could not inspect git repository at '${repoDir}': ${err.message}`);
  }

  return { failures, warnings, stats };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchHackathonRulebook(hackathonUrl) {
  const u = String(hackathonUrl || "").trim();
  if (!u) return "";
  // Direct DoraHacks API fast-path so we get full verbatim description + track rules
  const dhMatch = u.match(/dorahacks\.io\/hackathon\/([a-zA-Z0-9_-]+)/i);
  if (dhMatch) {
    const slug = dhMatch[1];
    try {
      const resp = await fetchWithTimeout(`https://dorahacks.io/api/v1/hub/hackathons/${slug}`, {
        headers: { Accept: "application/json" },
      });
      if (resp.ok) {
        const data = await resp.json();
        const parts = [data.title || "", data.description || ""];
        for (const t of data.tracks || []) {
          parts.push(`${t.name || ""}\n${t.description || ""}`);
        }
        return parts.join("\n\n");
      }
    } catch {
      // fall through to direct fetch
    }
  }
  try {
    const resp = await fetchWithTimeout(u);
    if (resp.ok) return await resp.text();
  } catch {
    return "";
  }
  return "";
}

export async function auditSubmission(opts = {}) {
  const {
    demoUrl = "",
    githubUrl = "",
    videoUrl = "",
    probePosts = [],
    tracks = [],
    bounties = [],
    hackathonUrl = "",
    rulesText = "",
    rulesFile = "",
    confirmed = [],
    tagline = "",
    submissionText = "",
    readmeText = "",
    readmeFile = "",
    condition = "",
    repoDir = "",
    deadline = "",
    commitFreeze = false,
    noVideoRequired = false,
    noGithubRequired = false,
    noDemoRequired = false,
    zeroMock = true,
    skipNetwork = false,
    allowLocalhost = false,
  } = opts;

  const failures = [];
  const warnings = [];
  const checks = {};

  // 1. Triple-Proof link presence & format checks
  if (!noDemoRequired) {
    const dCheck = checkDemoUrlFormat(demoUrl, { allowLocalhost });
    checks.demo_url_format = dCheck.code;
    if (!dCheck.ok) failures.push(dCheck.msg);
  }

  if (!noGithubRequired) {
    if (!githubUrl || !/^https:\/\/github\.com\/[^/\s]+\/[^/\s]+/i.test(githubUrl.trim())) {
      checks.github_url_format = "MISSING_OR_INVALID";
      failures.push("TRIPLE_PROOF: --github-url is missing or not a valid https://github.com/owner/repo URL (+11.4 pp DoraHacks / +7.6 pp Devfolio lift).");
    } else {
      checks.github_url_format = "OK";
    }
  }

  if (!noVideoRequired) {
    if (!videoUrl || !isHttpUrl(videoUrl)) {
      checks.video_url_format = "MISSING_OR_INVALID";
      failures.push("TRIPLE_PROOF: --video-url is missing or invalid (+7.5 pp DoraHacks / +7.8 pp Devfolio lift; pass --no-video-required only if rules exclude video).");
    } else {
      checks.video_url_format = "OK";
    }
  }

  // 2. Rulebook scanning (local text/file or live DoraHacks/URL fetch)
  let combinedRules = String(rulesText || "");
  if (rulesFile && fs.existsSync(rulesFile)) {
    combinedRules += "\n" + fs.readFileSync(rulesFile, "utf8");
  }
  if (!skipNetwork && hackathonUrl) {
    const fetched = await fetchHackathonRulebook(hackathonUrl);
    if (fetched) combinedRules += "\n" + fetched;
    else warnings.push(`RULEBOOK_FETCH_WARN: Could not fetch rulebook text from ${hackathonUrl}; pass --rules-file for offline rule scanning.`);
  }

  const traps = scanRulebookText(combinedRules);
  checks.rulebook_traps = traps;
  const confirmedSet = new Set(confirmed.map((c) => c.toLowerCase()));

  if (traps.mainnet_required && !confirmedSet.has("mainnet")) {
    failures.push("RULEBOOK_GATE [MAINNET]: Hackathon rules require LIVE MAINNET transactions/deployment. Confirm with --confirmed mainnet only after verifying real Mainnet tx hashes.");
  }
  if (traps.rollcall_or_chat && !confirmedSet.has("rollcall") && !confirmedSet.has("chat")) {
    failures.push("RULEBOOK_GATE [ROLL_CALL/CHAT]: Rules mention Roll Call / Telegram / Discord / Demo Day attendance (73.7% of DoraHacks events). Confirm completion with --confirmed rollcall.");
  }
  if (traps.specific_wallet_or_sdk && !confirmedSet.has("wallet") && !confirmedSet.has("sdk")) {
    failures.push("RULEBOOK_GATE [WALLET/SDK]: Rules mandate a specific wallet, SDK, or template integration. Confirm live end-to-end verification with --confirmed wallet (or sdk).");
  }
  if (traps.pitch_deck_template && !confirmedSet.has("deck") && !confirmedSet.has("template")) {
    failures.push("RULEBOOK_GATE [DECK_TEMPLATE]: Rules require a specific pitch deck/presentation template. Confirm inclusion with --confirmed deck.");
  }

  // 3. Track / Bounty stacking check
  const totalSelected = tracks.length + bounties.length;
  if (traps.single_track_ban && tracks.length > 1) {
    failures.push(
      `SINGLE_TRACK_BAN_VIOLATION: Rulebook restricts submission to ONE track only, but ${tracks.length} tracks were selected ([${tracks.join(", ")}]).`
    );
  } else if (bounties.length === 0 && !traps.single_track_ban) {
    warnings.push(
      "ZERO_BOUNTIES_SELECTED: 0 sponsor bounties listed. Across 3,957 verified winners, entering 2+ stackable tracks/bounties wins at ~2x rate (and 66.7% of BCH BLAZE winners entered >=1 bounty)."
    );
  }
  checks.selected_tracks_and_bounties = totalSelected;

  // 4. Live HTTP probes (Demo GET + Interactive POST routes + GitHub reachability + Video reachability)
  if (!skipNetwork) {
    if (!noDemoRequired && checks.demo_url_format === "OK") {
      try {
        const resp = await fetchWithTimeout(demoUrl.trim(), { redirect: "follow" });
        const body = (await resp.text()).slice(0, 4096).toLowerCase();
        const finalUrl = (resp.url || "").toLowerCase();
        checks.demo_http_status = resp.status;
        if (resp.status === 401 || resp.status === 403 || finalUrl.includes("vercel.com/login") || body.includes("vercel authentication")) {
          failures.push(`LIVE_DEMO_AUTH_WALL: GET ${demoUrl} hit HTTP ${resp.status} / login wall — judges cannot open your app.`);
        } else if (resp.status >= 400 || body.includes("deployment_not_found") || body.includes("404: not_found")) {
          failures.push(`LIVE_DEMO_BROKEN: GET ${demoUrl} returned HTTP ${resp.status} / Not Found error.`);
        }
      } catch (err) {
        checks.demo_http_status = 0;
        failures.push(`LIVE_DEMO_UNREACHABLE: GET ${demoUrl} failed (${err.message}).`);
      }

      // Live POST smoke probes on every judge-facing interactive API route
      checks.post_probes = {};
      const base = demoUrl.trim().replace(/\/+$/, "");
      for (const route of probePosts) {
        const cleanRoute = route.startsWith("/") ? route : `/${route}`;
        const target = `${base}${cleanRoute}`;
        try {
          const resp = await fetchWithTimeout(target, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          });
          checks.post_probes[cleanRoute] = resp.status;
          if (resp.status === 404 || resp.status >= 500) {
            failures.push(
              `LIVE_POST_BROKEN: POST ${target} returned HTTP ${resp.status} (static-JSON fakeout or broken serverless backend!).`
            );
          }
        } catch (err) {
          checks.post_probes[cleanRoute] = 0;
          failures.push(`LIVE_POST_UNREACHABLE: POST ${target} failed (${err.message}).`);
        }
      }
    }

    if (!noGithubRequired && checks.github_url_format === "OK") {
      try {
        const resp = await fetchWithTimeout(githubUrl.trim(), { method: "HEAD", redirect: "follow" });
        checks.github_http_status = resp.status;
        if (resp.status >= 400) {
          failures.push(`GITHUB_PRIVATE_OR_404: ${githubUrl} returned HTTP ${resp.status} (13.3% of non-winners submit private/dead repos).`);
        }
      } catch (err) {
        checks.github_http_status = 0;
        failures.push(`GITHUB_UNREACHABLE: ${githubUrl} failed (${err.message}).`);
      }
    }

    if (!noVideoRequired && checks.video_url_format === "OK") {
      try {
        const resp = await fetchWithTimeout(videoUrl.trim(), { method: "HEAD", redirect: "follow" });
        checks.video_http_status = resp.status;
        if (resp.status === 404 || resp.status >= 500) {
          failures.push(`VIDEO_BROKEN: ${videoUrl} returned HTTP ${resp.status}.`);
        }
      } catch (err) {
        checks.video_http_status = 0;
        warnings.push(`VIDEO_HEAD_WARN: Could not HEAD ${videoUrl} (${err.message}); verify publicly playable in an incognito window.`);
      }
    }
  }

  // 5. Local Git repository forensics
  if (repoDir) {
    const repoRes = inspectLocalRepo(repoDir, {
      deadlineIso: deadline,
      commitFreeze: commitFreeze || traps.commit_window_freeze,
      zeroMock,
      condition,
    });
    checks.repo = repoRes.stats;
    failures.push(...repoRes.failures);
    warnings.push(...repoRes.warnings);
  }

  // 6. Submission copy lint (tagline &/or full submission description)
  if (tagline) {
    const tLint = lintBirthFrame(tagline, { tagline: true });
    checks.tagline_lint = { ok: tLint.ok, wordCount: tLint.wordCount };
    for (const f of tLint.failures) failures.push(`TAGLINE_LINT: ${f}`);
    for (const w of tLint.warnings) warnings.push(`TAGLINE_LINT: ${w}`);
  }
  if (submissionText) {
    const sLint = lintBirthFrame(submissionText, { maxWords: 1200 });
    checks.submission_lint = { ok: sLint.ok, wordCount: sLint.wordCount };
    for (const f of sLint.failures) failures.push(`SUBMISSION_COPY_LINT: ${f}`);
    for (const w of sLint.warnings) warnings.push(`SUBMISSION_COPY_LINT: ${w}`);
  }

  // 7. Standalone README audit (when --readme-file or readmeText is passed without --repo-dir)
  let rawReadme = String(readmeText || "");
  if (!rawReadme && readmeFile && fs.existsSync(readmeFile)) {
    rawReadme = fs.readFileSync(readmeFile, "utf8");
  }
  if (rawReadme && !checks.repo?.readmeAudit) {
    const rAudit = auditReadmeText(rawReadme, { condition });
    checks.readme_audit = rAudit.stats;
    failures.push(...rAudit.failures);
    warnings.push(...rAudit.warnings);
  }

  return {
    ok: failures.length === 0,
    failures,
    warnings,
    checks,
  };
}

function parseCliArgs(argv) {
  const opts = {
    probePosts: [],
    tracks: [],
    bounties: [],
    confirmed: [],
    commitFreeze: false,
    noVideoRequired: false,
    noGithubRequired: false,
    noDemoRequired: false,
    zeroMock: true,
    skipNetwork: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const next = () => argv[++i];
    if (k === "--demo-url") opts.demoUrl = next();
    else if (k === "--github-url") opts.githubUrl = next();
    else if (k === "--video-url") opts.videoUrl = next();
    else if (k === "--probe-post") opts.probePosts.push(...parseCsv(next()));
    else if (k === "--tracks") opts.tracks.push(...parseCsv(next()));
    else if (k === "--bounties") opts.bounties.push(...parseCsv(next()));
    else if (k === "--hackathon-url") opts.hackathonUrl = next();
    else if (k === "--rules-file") opts.rulesFile = next();
    else if (k === "--confirmed") opts.confirmed.push(...parseCsv(next()));
    else if (k === "--tagline") opts.tagline = next();
    else if (k === "--submission-file") opts.submissionText = fs.readFileSync(next(), "utf8");
    else if (k === "--readme-file") opts.readmeFile = next();
    else if (k === "--condition") opts.condition = next();
    else if (k === "--repo-dir") opts.repoDir = next();
    else if (k === "--deadline") opts.deadline = next();
    else if (k === "--commit-freeze") opts.commitFreeze = true;
    else if (k === "--no-video-required") opts.noVideoRequired = true;
    else if (k === "--no-github-required") opts.noGithubRequired = true;
    else if (k === "--no-demo-required") opts.noDemoRequired = true;
    else if (k === "--allow-todo") opts.zeroMock = false;
    else if (k === "--skip-network") opts.skipNetwork = true;
    else if (k === "--json") opts.json = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const opts = parseCliArgs(process.argv.slice(2));
  const res = await auditSubmission(opts);
  if (opts.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`submit-audit: ${res.ok ? "PASS (READY TO SUBMIT)" : "FAIL (DO NOT SUBMIT YET)"}`);
    if (res.checks.demo_http_status !== undefined) console.log(`  Live Demo GET: HTTP ${res.checks.demo_http_status}`);
    if (res.checks.post_probes && Object.keys(res.checks.post_probes).length > 0) {
      console.log(`  Live POST Probes: ${Object.entries(res.checks.post_probes).map(([r, s]) => `${r}->${s}`).join(", ")}`);
    }
    if (res.checks.github_http_status !== undefined) console.log(`  GitHub Repo HEAD: HTTP ${res.checks.github_http_status}`);
    if (res.checks.repo) {
      console.log(`  Local Repo: ${res.checks.repo.commits} commits | ${res.checks.repo.testFiles} test files | README=${res.checks.repo.hasReadme}`);
    }
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
    for (const f of res.failures) console.error(`  FAIL: ${f}`);
  }
  process.exit(res.ok ? 0 : 1);
}
