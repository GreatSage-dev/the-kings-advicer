# Contrastive Smart-Loser Traps, 8 Peer Habits & Dual-Score Anchors

Studying only winners creates **Abraham Wald's Survivorship Bias**: winners had working repos, clean UIs, and sponsor APIs—and so did the top 30 losing teams in that exact same track. To beat smart, high-effort competitors cleanly, kill every candidate that trips the 8 Smart-Loser Traps (`trap_*`) or 6 Framing Anti-Patterns (`antiframe_*`), then arm survivors with the 9 Peer Mechanized Habits.

---

## 1. The 8 Contrastive Smart-Loser Idea Traps (Good Code, $0 Prize)

| Trap ID | What High-Effort Losers Built | Why Judges Eliminated It on Sunday | Mandatory Escape Route |
| :--- | :--- | :--- | :--- |
| **`trap_layer2_crowd_collision`** | **The first logical engineering project** after reading sponsor docs (e.g., 18 smart teams all building *"Agent Wallet Spend Caps"* or *"Dynamic Fee AMM Hooks"*). | Track judges grade 15 nearly identical submissions in a row and get numb—awarding 1st place to the orthogonal lane (`UniV4Backtester`, `Partycles`, `TapeDrive`). | Apply **`SCAMPER: Reverse`** or **`Put to Another Use`** after asking: *"What will the smartest 20 teams build in Hour 2?"* |
| **`trap_sponsor_cosmetic`** | Great full-stack app where the sponsor's core primitive (TEE, FHE, MPC, Filecoin, ElevenLabs) could be swapped for Postgres/OpenAI in 20 mins. | Sponsor judges test: *"If we delete our SDK, does their core trick survive?"* If yes, $0 sponsor bounty. | Make the sponsor's newest/most unique primitive **mechanically non-removable** (`ZKP2P` ZK-Email, `Incorpr` `v1.signer`, `Tendon`/hooks intra-block callbacks). |
| **`trap_wrong_room_mismatch`** | Shipping a 400-test B2B ERP/compliance dashboard at a 36h collegiate tabletop expo (`C1`), or an uncalibrated toy game inside a blind quant leaderboard (`C9`). | Strong execution evaluated by the wrong human judge archetype. | Lock the **`Signal-to-Payoff Router` (`C1`–`C11`)** before writing code. |
| **`trap_3_paragraph_setup_tax`** | Complex domain workflow requiring the judge to read 3 paragraphs before clicking the demo button makes sense. | Judges spend **90–120 seconds total** per entry; if comprehension takes > 20s, they move on. | Cure with **`F1` Giant Compression**, **`F3` Hard Denominator**, or **`F5` Physical Dare**. |
| **`trap_pure_brake_fatigue`** | Projects framed strictly around *"AI/Crypto is scary, so here is a firewall/blocker/auditor"* where 100% of receipts are `BLOCKED`, `REJECTED`, or `DEMOTED`. | Policing users/judges creates fatigue. Judges don't reward a hall monitor that only yells "Stop!". **Formula 1 Law & 50/50 Throttle:** Brakes exist only to drive 10x faster into corners. | Enforce the **50/50 Throttle Mandate**: exactly 50% proof of brake, 50% proof of full-throttle autonomous completion (`0-click auto-merge to prod`, `instant settlement`, `zero-friction checkout`). The climax must be the green superpower, not the red siren. |
| **`trap_judge_company_collision`** | Pitching a weaker hackathon clone of a named judge's own commercial SaaS (e.g., sermon clippers in front of Sermon Shots CEO Corey Alderin, or church form builders in front of Justin Dean). | The judge already knows every edge case and sees an inferior wrapper invading their commercial moat. | Audit every named judge's company, products, and prior wins in Phase 1–2 (`CROWD_CHECK`) and steer strictly to an orthogonal wedge. |
| **`trap_trust_and_vocation_violation`** | Triggering any practitioner silent veto in `C10`/`C10-B` rooms: (1) replacing the human vocation ("AI Pastor/Therapist/Doctor" — `90%` pastor rejection), (2) ungrounded Scripture/legal/clinical citations (`94%` pastor fear; `58–88%` legal LLM hallucination), (3) unredacted PII or broken server-side RBAC/RLS (`CVE-2025-48757` `10.3%` Lovable fail rate; OHack `25%` Security weight), or (4) rip-and-replace migration / `>$20/mo` TCO / edgy "disruptor" tone. | Non-technical domain judges prioritize stewardship, vulnerable-person safety, and Monday-morning adoption over flashy autonomy (`0/60` vertical winners allow autonomous high-stakes AI). | Use a zero-IT sidecar rail bridge (`78.3%`), mask PII before LLM calls, enforce mandatory HITL sign-off + cited corpora, prove server-side RBAC via 1-click Role Switcher, keep TCO `<= $20/mo`, and use humble *"Build With, Not For"* framing. |
| **`trap_meta_hackathon_gimmick`** | Fixing a `// TODO` stub on the organizers' temporary hackathon webpage or building a low-level compiler/attack showcase nobody will open the Monday after the hackathon ends (over-applying `B3`/`C7` inside a `C3`/`C5` product adoption room). | Product and ecosystem judges score Monday-morning real-user adoption; patching a temporary hackathon UI or running testnet-only attack buttons dies the moment judging ends. | Apply the **Real-Use Test** (*"Would a non-judge open this next week with real assets/workflows?"*). Scope `B3`/`C7` strictly to `<90d` SDK launches (`C2`) and deterministic security arenas (`C7`). |

---

## 2. The 6 Fatal Framing Anti-Patterns (`AF1`–`AF6`)

Reject or rewrite any idea frame exhibiting these six instant judge killers:
1. **`AF1` SDK Stack-Dump Opener:** Opening with *"An AI-powered decentralized app using Next.js, LangGraph, Solidity, and TEEs..."* $\to$ flags a solution looking for a problem.
2. **`AF2` Polite Incrementalism:** *"A cleaner UI / 20% faster tool for X"* $\to$ fails hackathon novelty thresholds (`F2` inversion or `F4` missing layer needed).
3. **`AF3` Wernicke Jargon Fog (AI Slop):** Using `"seamless"`, `"robust"`, `"revolutionize"`, `"empower"`, `"leverage"`, `"orchestrate"`, `"trustless"`, `"paradigm"`, `"next-gen"`, `"unlock"`.
4. **`AF4` Moralizing Hall-Monitor Lecturing:** Lecturing judges about security risks instead of showing live **`eng_frame_visual_diff_labs`** contrast (`Originbound`, `ReqLab`).
5. **`AF5` Architecture Before Human Stakes:** Dumping microservice diagrams before stating the broken human/protocol wall (`W1`–`W3`).
6. **`AF6` Technical Jargon Wall (Fails the 15-Year-Old Test):** Opening with dense compiler/protocol noun stacks (*"Unbounded Script Unrolling"*, *"Mempool Concurrency Bottlenecks"*, *"Burn-to-Mint CashTokens Loop Covenant"*). Hard-blocked (`exit 1`) by `scripts/frame-lint.mjs`.
7. **`AF7` Tagline Wall-of-Text & Hero Bloat (Empirically Calibrated Across 26,489 Projects):** Across `3,957` verified winners vs. `22,816` paired non-winners, empty AI marketing hype drops win rate (`-2.5 pp`), vague `1–6` word taglines underperform (`15.7%`), and `> 35`-word walls drop win rate (`-1.3 pp`). Peak submission-card conversion is **`11–25` words (1–2 crisp plain-English sentences) with a concrete mechanism noun (`+1.9–2.8 pp`) and a concrete number/`$`/`%` (`+6.2 pp`)**. Enforced via `frame-lint.mjs --tagline` (and `--hero` `<= 12` words for website H1 headlines).

---

## 3. The 9 Peer Mechanized Proof Habits (Universal Conversion Multipliers)

Once an idea is selected freely from the **`C1`–`C11` Outside Winners Graph**, apply these 9 execution multipliers distilled from top repeat winners (`Enoch208`, `winsznx`, `AmaanSayyad`, `mrnetwork0001`, and `Jennycruzy`):

1. **`JUDGES.md` + Zero-Wallet `/judge` Sandbox:** Pre-funded 1-click UI execution + 30s `curl` verification (`Jennycruzy` 36%, `mrnetwork0001` 43%, `Enoch208` 30%). In `C10`/`C10-B` practitioner rooms, include a 1-click synthetic Role Switcher (`Admin` vs. `Member/Volunteer`) backed by real server-side RBAC/RLS.
2. **`/rob` & `self-chaos` Live Honeypot:** Give judges an explicit button to try stealing funds or injecting faults and watch deterministic refusals fire (`Incorpr`, `Bulwark`, `custos`).
3. **Radical Honesty Table & Mainnet Receipts (`evidence.mjs`):** Explicitly list *"What is real vs. simplified"* and publish failed/refused tx hashes alongside passing ones (`Deltr`, `Clasp`).
4. **Plain-Words CI Linter (`scripts/frame-lint.mjs`):** Hard-block AI slop buzzwords and enforce < 300 pre-technical words.
5. **Empirical Casualty Opener (`F3`):** Open with cited primary numbers (`18,000` lost Medicaid, `61/91` snapbacks, `3.8%` taker vs `36.3%` maker win rate).
6. **The Supreme Architectural Boundary:** Unstructured parsing stays in AI; statutory cents, risk limits, routing math, and approvals (`uiOnly: true`) stay 100% deterministic (`Eighty`, `Clarilot`, `Custos`).
7. **Held-Out & Zero-`Math.random` Proof:** Validate rules on held-out days/seeds and kill seeded code mutations (`lading` 50 held-out days, `theeleven` 229/229 deterministic tests, `Crux` McNemar $p=1.4\times 10^{-14}$).
8. **Sponsor Issue & DevEx Bug Log (`25% Rubric Hack`):** Open by citing a real sponsor GitHub Issue/EIP/NEP/HIP and log every real SDK friction discovered while building (`Vaticr`, `Redeye`).
9. **Pre-Submission Second-Pass Staff-Engineer Audit (`AUDIT.md`):** Never stop when happy-path tests pass. Run a dedicated second-pass adversarial audit covering Security (`S`: auth/RBAC/RLS/key isolation/PII), State & Settlement edge bugs (`B`), and Media/Submission compliance (`M`: video duration cap, `-14 LUFS`, real vs. simulated labels), add a regression test failing on the old code for each finding, and commit the `AUDIT.md` ledger.

---

## 4. Dual-Score Advisory Rubric (Never Average Both Scores)

Score every evaluated or proposed idea on two **separate 1–10 scales** (mirroring `senior-gap-audit` discipline):

### Axis A: `Idea & Condition Fit` (`1–10`)
- **9–10 (`Grand Prize / Incubator Grade`):** Matches exact room condition (`C1`–`C11`), solves an authentic Wall (`W1`/`W2`/`W3`), sponsor's newest primitive is 100% load-bearing, avoids `Layer-2 Crowd Collision`, and carries proven $1B category port or clean 180° inversion.
- **7–8 (`Track Podium Grade`):** Clear pain or spectacle fitting judge archetype (`J1`–`J4`) with solid sponsor fit, minor crowding risk or modest ambition ceiling.
- **5–6 (`Smart-Loser Danger Zone`):** Competent technical concept that trips `trap_layer2_crowd_collision` (20 teams building it) or `trap_sponsor_cosmetic` (sponsor tech easily swappable).
- **1–4 (`Hour-1 Clone / Wrong Room`):** Generic wrapper ("Chat with X PDFs"), pure brake fatigue, or dry ERP pitched into a 36h hardware spectacle.

### Axis B: `Framing & Judge Conversion` (`1–10`)
- **9–10 (`Instant 10-Second Shock`):** Passes `frame-lint.mjs` with zero slop, nails a crisp 4-Line Birth Frame (`F1`–`F7`), and engineers framing into code (`/judge`, `/rob`, differential visual lab, indirect show-don't-tell, physical prop).
- **7–8 (`Clear & Crisp`):** Strong 1-sentence hook and concrete casualty/cost anchor, though runtime proof still requires 2–3 clicks or manual setup.
- **5–6 (`3-Paragraph Setup Tax`):** Judge must read dense explanation before feeling why it matters, or relies on declarative feature bullets (`AF5`).
- **1–4 (`Slop / Stack Dump`):** Fails `frame-lint.mjs` (`AF1` SDK stack dump, `AF3` buzzword fog, `AF6` technical jargon wall, polite incrementalism `AF2`).

### Mandatory Anti-Sycophancy & Step-Zero Auto-Disqualify Cap
- **3-Point Hostile Pre-Mortem (`How This Loses on Sunday`):** Never declare *"zero peers"* or assign any score `>= 8/10` without first listing the exact 3 failure vectors (target network mismatch, post-hackathon abandonment risk, and stronger rival category).
- **Hard Step-Zero Cap (`<= 3/10`):** Any candidate missing a mandatory Step-Zero rule (wrong network e.g. Chipnet on Mainnet Track, missing live backend, missed roll call/template) is automatically capped at **`<= 3/10`**, regardless of unit tests or code sophistication.

---

## 5. The 3,957-Winner vs. 22,816-Non-Winner Execution & Submission Survival Rules

Distilled from within-hackathon controlled forensics across `570` live-API hackathons (`DoraHacks`, `Devfolio`, `Taikai`), `156` BLAZE-style DoraHacks rulebooks, `400` live HTTP demo probes, and `120` bare-cloned paired GitHub repos (`scripts/submit-audit.mjs` enforces these programmatically):

1. **Triple-Proof Completeness (`+9.0 pp` Devfolio / `+5.0 pp` DoraHacks within-hackathon lift):** Always populate and verify ALL THREE submission links: Public GitHub Repo (`+11.4 pp` DH / `+7.6 pp` DF), Live Clickable Non-GitHub Demo URL (`+3.6 pp` DH / `+4.8 pp` DF — never blank, never `404`/`5xx` or Vercel login wall), and Demo Video (`+7.5 pp` DH / `+7.8 pp` DF).
2. **Non-Code Rulebook Trap Audit (`156` DoraHacks Rulebooks):** `73.7%` require or prioritize live attendance / Telegram / Discord / Roll Call / Demo Day, `57.1%` require on-chain deployment (`16.0%` explicitly **Mainnet**), `41.7%` mandate a specific wallet/SDK, `32.1%` enforce built-during-hackathon commit checks, and `30.1%` require a pitch deck/template. Confirm every detected trap before submitting.
3. **Stackable Bounty Strategy (`~2x` Win Rate — Check For Bans First):** Across DoraHacks (`+10.2 pp` within-hackathon lift) and Devfolio (`+6.9` to `+17.2 pp`), entering `2+` stackable tracks/bounties nearly doubles win rate (even for 1st Place). Always verify the rulebook does NOT impose a single-track-only DQ ban (`HackRU`-style) before stacking.
4. **Zero `<= 2` Commit Dumps (`8.1x` Loser Signature) & Solo-Builder QA Guard:** Bare-cloning `120` paired repos showed `15.4%` of non-winners vs. `1.9%` of winners submitted `<= 2`-commit dumps, `13.3%` of non-winners submitted private/`404` repos, and `83.0%` of winners shipped automated tests. Solo builders suffer a `-7.1 pp` Devfolio / `-23.9 pp` GitHub blind-spot penalty unless they run `node scripts/submit-audit.mjs` before clicking submit.
5. **Rulebook-Aware Commit Freeze:** Only `32.1%` of DoraHacks hackathons enforce hard post-deadline commit freezes. Check the exact rulebook clause at Step Zero, obey any explicit commit freeze strictly, and always respect an explicit user stop-order.
