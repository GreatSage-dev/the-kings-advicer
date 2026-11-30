# the-kings-advicer

An empirical hackathon ideation advisor, contrastive idea auditor, and live pre-submit inspector built on **3,867 verified unique global hackathon winners** (`1,005` outside + `302` `C11-B` + `60` `C10-B` vertical mission/practitioner + `2,500` live-API verified DoraHacks/Devfolio ecosystem winners) validated against **22,816 paired non-winners** from **570 hackathons**, **156 DoraHacks rulebooks**, **400 live demo probes**, **22 + 120 GitHub repo forensics**, **9 peer proof habits**, and a **1,281-node Graphify knowledge graph** (`7,482 edges`).

Most AI idea prompts produce **"First Right Answer" slop**—recycling training-data averages or pulling every prompt down one rigid habit. `the-kings-advicer` forces your agent to diagnose the exact **Hackathon Condition (`C1`–`C11`, `C10-B`, `C11-B`)**, simulate a **180-Second First-Person Wall-Walk** across all three human triggers (`Operational Pain`, `Absurdity Inversion`, `Dead-Screen Boredom`), run an **In-Room vs. Wild Domain Jump Head-to-Head Showdown**, test concepts against **8 Contrastive Smart-Loser Traps** (including Meta-Hackathon Gimmicks, Judge-Company Collision, and Trust/Vocation Vetoes), lock **code-level Birth Framing (`F1`–`F7`)** before writing code, and verify live deployment & submission survival with `scripts/submit-audit.mjs` before clicking submit.

---

## What It Produces

Depending on whether you ask for track strategy, new ideas, an idea audit, or a pre-submit check, the advisor delivers:

- **Phase 0 — Track Selection, Step Zero & Bounty EV Stack:** Ranks prize tracks via `Setup-Friction Arbitrage`, optional `[subs=N, prize=$X, slots=K]` EV parsing, and `<90d` sponsor desperation, flags crowd-bait and unverified non-SDK tracks (`UNKNOWN_CROWDING_VERIFY`), and locks **1 Main Track + 2–3 Orthogonal Sponsor Bounties** (backed by our 26,489-project finding that stacking `2+` tracks/bounties delivers `~2x` win-rate lift).
- **Room Diagnosis (`Signal-to-Payoff Router`):** Maps changelog age, judging duration/format, track crowding, and target surface to Conditions **`C1`–`C11`**, Sponsor Payoffs **`B1`–`B6`**, and Judge Archetypes **`J1`–`J4`**.
- **3 Orthogonal In-Room Candidates + Channel 4 Wild Domain Jump (Head-to-Head Showdown):**
  1. **Channel 1 — Big-Company Category Port** (`740 / 1,005` = `73.6%` in `query-brain --stats`)
  2. **Channel 2 — Brand-New Native Mechanism** (`151 / 1,005` = `15.0%` in `query-brain --stats`)
  3. **Channel 3 — Contrarian Premise Inversion** (`114 / 1,005` = `11.3%` in `query-brain --stats`)
  4. **Channel 4 — Wild Domain Jump (Out-of-Room):** Strips the sponsor tech down to its sharpest physical/economic edge, derives fresh non-tech worlds across 3 blind abstract axes (zero hardcoded industry menus to prevent LLM anchoring) + live discovery search + 3 hard reality filters (*Load-Bearing*, *Zero-Mock Live Data*, *"Not Doing Too Much" Scope*), and compares it **head-to-head** against the best In-Room candidate for the specific room.
- **Contrastive Smart-Loser Kill Gate:** Filters candidates against 8 traps (`Layer-2 Crowd Collision`, `Cosmetic Sponsor Bolt-On`, `Wrong Room Mismatch`, `3-Paragraph Setup Tax`, `Pure Brake Fatigue`, `Judge-Company Collision`, `Trust & Vocation Violation`, `Meta-Hackathon Gimmick`).
- **Dual-Score Rubric + Hostile Pre-Mortem (Never Averaged):**
  - **Idea & Condition Fit (`1–10`)** — capped at `<= 3/10` if any Step-Zero requirement is violated.
  - **Framing & Judge Conversion (`1–10`)** — checked deterministically with `scripts/frame-lint.mjs` against 25 banned AI-slop buzzwords, stack-dump openers (`AF1`–`AF5`), dense jargon walls (`AF6`), and submission tagline length calibration (`--tagline`: 11–25 word sweet spot, fails `> 35`-word walls; `--hero`: `<= 12`-word H1).
- **Executable Pre-Submit Kill-Switch (`scripts/submit-audit.mjs`):** Verifies Triple Proof (GitHub + live non-GitHub demo + video), live `GET` and interactive `POST` endpoints (`2xx`, zero static-JSON fakeouts or auth walls), `> 2` git commits (`<= 2` commit dump is an `8.1x` loser signature), bounty stacking, and non-code rulebook traps (Mainnet, Roll Call/Discord/Telegram, Wallet/SDK, Deck Template, Commit Freeze, Single-Track Ban).

---

## Architecture & Bundled Knowledge Graph

```text
the-kings-advicer/
├── SKILL.md                                    # 7-phase track selection, ideation, showdown & audit workflow
├── README.md
├── data/
│   ├── outside_winners_1005.json               # 1,005 unique external hackathon winners
│   ├── community_meme_winners_302.json         # 302 unique C11-B community/meme winners
│   ├── vertical_practitioner_60.json           # 60 unique C10-B faith/civic/no-code winners
│   ├── ecosystem_winners_2500.json             # 2,500 live-API verified DoraHacks & Devfolio winners
│   ├── workflow_forensics_22.json              # 22 GitHub commit-trail audited winners
│   └── graph.json                              # 1,281-node / 7,482-edge Graphify knowledge graph
├── references/
│   ├── 01-conditional-routing-matrix.md        # Conditions C1-C11, Benefits B1-B6, Judges J1-J4
│   ├── 02-dual-brain-wall-walk-and-scamper.md  # 3 Walls, 180s Wall-Walk, 5 Lobes, SCAMPER & Domain Jump
│   ├── 03-framing-engineering-and-hooks.md     # 7 Framing Formulas (F1-F7) + 4 code mechanisms
│   ├── 04-contrastive-loser-traps-and-habits.md# 8 Smart-Loser Traps, 9 Peer Proof Habits & Survival Rules
│   └── 05-empirical-winner-index.md            # Cross-condition lookup across top global winners
└── scripts/
    ├── query-brain.mjs                         # Zero-dependency graph & precedent CLI
    ├── research-gate.mjs                       # Hard Phase 2 Primary Research Gate (anti-bluff CI)
    ├── frame-lint.mjs                          # Deterministic Birth-Frame, Tagline & Anti-Slop CI linter
    ├── submit-audit.mjs                        # Live pre-submit Triple Proof, POST & rulebook kill-switch
    └── test.mjs                                # Full deterministic verification suite
```

---

## CLI Utilities & Verification

Query the bundled knowledge graph directly from any terminal (`Node.js >= 18`):

```bash
# Inspect graph stats across all 3,867 combined unique winners + 1,281 nodes
node scripts/query-brain.mjs --stats

# Analyze & stack tracks with optional [subs=N, prize=$X, slots=K] EV calculations while flagging unknown/bait tracks
node scripts/query-brain.mjs --tracks "Mainnet Track [subs=138, prize=$5000, slots=3],Paytaca DID Bounty [subs=6, prize=$1000, slots=1]"

# Auto-detect No-SDK Vertical Practitioner tracks (C10-B) and flag crowd-bait wrappers
node scripts/query-brain.mjs --tracks "Church Ops & Admin,Discipleship & Bible Study,Sermon Clipper,Care & Community"

# Find winning precedents for a Day-Zero SDK launch (C2) or Vertical Practitioner room (C10B)
node scripts/query-brain.mjs --condition C2 --framing F2 --limit 8
node scripts/query-brain.mjs --condition C10B --limit 8

# Inspect verified GitHub commit-trail build workflows (built_first, pivots, endgame, habits)
node scripts/query-brain.mjs --workflow C2

# Trace graph neighbors for any concept, framing formula, or trap
node scripts/query-brain.mjs --neighbors "frame_f1_giant_compression" --limit 10

# Enforce Phase 2 primary receipts, calendar reality (<90d C2 check), and Step-Zero eligibility (exit 0 = verified)
node scripts/research-gate.mjs --dossier-only --require-step0 --today 2026-11-30 --file dossier.md
node scripts/research-gate.mjs --require-step0 --today 2026-11-30 --file advisory-report.md

# Lint a proposed 4-Line Birth Frame, Submission Card Tagline (11-25w sweet spot), or Landing H1 (<=12w)
node scripts/frame-lint.mjs --text "Cursor for Surgery. ..."
node scripts/frame-lint.mjs --tagline --text "Non-custodial P2P escrow on Bitcoin Cash that settles disputes on-chain in 15 seconds with zero middlemen."
node scripts/frame-lint.mjs --hero --text "Instant On-Chain P2P Escrow on Bitcoin Cash"

# Run live pre-submit kill-switch before clicking Submit (checks Triple Proof, live POSTs, git history, rulebook traps)
node scripts/submit-audit.mjs --demo-url "https://your-app.vercel.app" --probe-post "/api/settle" --github-url "https://github.com/you/repo" --repo-dir . --video-url "https://youtu.be/xxxx" --bounties "Main Track,Sponsor Bounty" --hackathon-url "https://dorahacks.io/hackathon/your-hack/detail"

# Run the complete deterministic verification suite
node scripts/test.mjs
```

---

## Install

### Skills CLI (`npx skills`)

```bash
npx skills add GreatSage-dev/the-kings-advicer -g
```

### Antigravity / Claude Code (Manual Global Install)

**Windows (PowerShell):**
```powershell
git clone https://github.com/GreatSage-dev/the-kings-advicer.git "$env:USERPROFILE\.gemini\config\skills\the-kings-advicer"
```

**macOS / Linux:**
```bash
git clone https://github.com/GreatSage-dev/the-kings-advicer.git ~/.claude/skills/the-kings-advicer
```

---

## Use

Ask your agent naturally:
- *"Use `the-kings-advicer` to ideate for the ETHGlobal Bangkok Uniswap v4 track."*
- *"Audit this hackathon idea against smart-loser traps before we build."*
- *"Run the 180-second Wall-Walk on the AssemblyAI voice track and give me 3 orthogonal ideas."*
- *"Check if my Birth Frame passes `frame-lint` and fits a 36h collegiate expo."*
