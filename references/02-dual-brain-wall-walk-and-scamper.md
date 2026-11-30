# Dual-Brain Problem Finding (`180s Wall-Walk`), 5 Lobes & SCAMPER Operators

Standard AI brainstorming drifts toward the **First Right Answer**—reading summaries at 30,000 feet and inventing generic "operational pain" problems nobody cares about. To think like **both an insider human and an LLM**, run this **2-Brain Engine** across all **3 Wall Types**.

---

## 1. The 3 Human Walls (`N = 1,005` Outside Winners)

Pain is not one-dimensional. Studying 1,005 external winners proves humans react to **three distinct walls**. Always walk through all three before picking an angle:

| Wall Type | Qualitative Corpus Share | The Trigger Inside the Room | Verified Winner Proof |
| :--- | :---: | :--- | :--- |
| **Wall 1: Operational Pain Wall** | **46.6%** | A human loses money, burns hours on hated manual workarounds, or loses legal/clinical rights at an exact brittle step. | • `ETHPark-QR` (Bangkok tourists locked out of Thai QR street stalls)<br>• `CrossBeam` (California attorney hand-diffing city correction letters)<br>• `Eighty` (18,000 Arkansas residents cut from Medicaid via paperwork)<br>• `Prometeo` (wildland firefighters inhaling smoke without dosimeters) |
| **Wall 2: Absurdity Inversion Wall** | **31.0%** | Nobody is crying, yet an insider notices a backwards assumption everyone blindly obeys: ***"Wait—why are we doing it THIS way?!"*** | • `GibberLink` (2 AI bots wasting time talking human English on the phone $\to$ switch to `ggwave` modem tones)<br>• `Keep Talking and Nobody Explodes` (VR headset isolates 1 player $\to$ friends outside hold the manual)<br>• `Dime Defender` (Honey helps you buy $\to$ flip it to block impulse Amazon checkouts)<br>• `Calmr` (1.83s lag breaks games $\to$ matches human breathing therapy) |
| **Wall 3: Boredom / Dead-Screen Wall** | **22.4%** | Static charts and dashboards feel dead. A builder asks: ***"What physical action or live tension makes a tired judge grin in 5 seconds?"*** | • `ChessMate` (motorized table sliding real wooden chess pieces while coaching you)<br>• `kinemo` (throwing webcam punches in a live fighting game)<br>• `Grand Theft Chog` (rob a rival vault while other players steer guards live via WebSockets)<br>• `CHOG STUDIO` (turn static 2D PFP into 3D rigged actor rendering viral TikTok clips)<br>• `Supersize` (*Agar.io* where eating a blob wins real USDC)<br>• `Freak in the Sheets` (LLVM compiling C++ into Excel spreadsheets) |

---

## 2. Phase A + B Execution: Primary Dragnet $\to$ `180-Second First-Person Wall-Walk`

### Step A: Wide Primary Dragnet (**Hard Phase 2 Research Gate**)
Before brainstorming, inspect real external primary sources (never marketing blurbs or the Devpost landing page alone) and enforce `scripts/research-gate.mjs` (`exit code === 0`):

- **6 Allowed `Source Type` Tags** *(collect at least 3 dated, deep-linked receipts across $\ge 2$ distinct types, including $\ge 1$ non-`CHANGELOG` wound/crowd source, plus `[R4] DATA_SOURCE` for every live feed/API named in the pitch)*:
  1. **`CHANGELOG`:** Sponsor `<90-day` release notes, newly shipped hooks, precompiles, APIs, permissions, or edge models.
  2. **`GITHUB_ISSUE`:** Open maintainer pain (`is:issue is:open sort:comments-desc`), PRs, SDK bug reports (`#num`), or error threads.
  3. **`USER_COMPLAINT`:** Practitioner threads on Reddit / HN / X / Discord pairing the domain with `"workaround"`, `"manually"`, `"spreadsheet"`, `"impossible"`, `"annoying"`, `"broken"`.
  4. **`STATUTE_OR_DATA`:** Concrete public incident, regulatory statute, dataset, or quantitative benchmark casualty count.
  5. **`CROWD_CHECK`:** Prior winners or live project galleries proving what 20 average teams already built so `Layer-2 Crowd Collision` is verified, not guessed.
  6. **`DATA_SOURCE` (`[R4]`):** Tested live external API/feed URL, explicit HTTP status code (`200 OK`) or `SENSOR_OK`, and one real sample line. No receipt means that data source cannot appear in the pitch.
- **Anti-Bluff Bans (`research-gate.mjs` Hard-Fails):**
  - Bare marketing root homepages (e.g. `https://example.org/` or `https://vendor.com/`) with no deep path.
  - Devpost-only citations (reading only the hackathon page and inventing pains).
  - Placeholder URLs (`example.com`, `<url>`, `TBD`) or missing date/version/`#issue` anchors.
- **Honesty Fallback:** If the environment lacks live web search or sponsor docs are private, stop and request the links/docs from the user, or mark `[UNVERIFIED — NO LIVE RESEARCH]` so ungrounded output is never disguised as verified.

```bash
node scripts/research-gate.mjs --dossier-only --file <dossier.md>
```

### Step B: The 180-Second First-Person Wall-Walk (The Human Simulation)
Drop 30,000-foot summaries. Walk second-by-second through what an actual actor experiences at **the exact moment of friction**, capturing all **5 Informational Signatures**:

```markdown
1. EXACT SECOND IT BREAKS: What is on the screen, in their hands, or on the phone at t = 0..180s?
2. WHAT THEY TRIED FIRST: Why the standard tool (ChatGPT, Stripe, Metamask, Excel) stopped 10 lines short.
3. HARD MEASURABLE COST: Exact dollars leaked, minutes wasted, bps lost, or % dropped.
4. THE HATED WORKAROUND: The ugly copy-paste script, paper binder, or second tab they despise but still run daily.
5. THE "THIS IS INSANE" TRIGGER: Which Wall (`Operational Pain`, `Absurdity`, or `Dead-Screen Boredom`) snaps cleanly when we strike it?
```

---

## 3. Orthogonal Synthesis (5 Lobes × Bisociation × First Principles × SCAMPER)

Always generate **3 orthogonal In-Room candidates (Channels 1–3)** plus **1 Wild Domain Jump candidate (Channel 4)**—never 3 variations of the same tool:

### Cognitive Filters Applied to Every Candidate (`5 Cerebral Lobes` — Ninja Nerd)
1. **Frontal Lobe (`Prefrontal + Broca`):** Inhibit the Hour-1/Hour-2 obvious crowd idea (**Giovanni Corazza Long Thinking**: discard your first 3 consensus ideas!). Compress the core into a **5-word Broca hook**.
2. **Parietal Lobe (`Stereognosis`):** What physical object, voice/QR/NFC tap, `/rob` button, or tactile control does the judge touch in 10 seconds?
3. **Temporal Lobe (`Wernicke + Hippocampus`):** Does this solve **what the sponsor actually needs to prove**, backed by graph memory of 3,867 verified winners?
4. **Occipital Lobe (`Visual Contrast`):** Is the visual delta (A/B diff, red `500` $\to$ green `422`, shader transformation, live refusal) obvious in **3 seconds**?
5. **Insular Lobe (`Insula — Taste & Empathy`):** Does it trigger genuine **wonder, relief, amusement, or indignation** instead of dead AI slop?

### Generative Engines
- **Dr. Ken Bloemer Bisociation (`Matrix 1 × Matrix 2`):** Collide the Sponsor Stack (`Matrix 1`) with an unrelated proven physical/industrial mechanism (`Matrix 2`: *56k dial-up modem*, *1968 Aviation TCAS*, *DTCC Netting*, *Neapolitan suspended coffee*, *Airport Captive Portal*).
- **Elon Musk First Principles:** Boil the sponsor's stack down to its raw byte, energy, fee, or cryptographic limit (e.g., *EIP-4844 128KB blob sizing* $\to$ `μBlob`; *pill optical dissolution curve* $\to$ `Peel`; *net spread after fees* $\to$ `Deltr`).
- **Jerry Lorenzo Restraint:** Solve an honest lived void and strip away secondary bloat until one unforgettable silhouette remains.

### The 7 SCAMPER Sharpeners
- **S — Substitute:** Replace $10k sensors or trusted middlemen with cheap webcams/ZK proofs (`OmNom`, `ZKP2P`, `SPC Wallet`, `BrailleBot`).
- **C — Combine:** Fuse 2–3 sponsor primitives into one indivisible state machine (`Incorpr`: NFT + MPC + TEE; `Meshmap`: AR laser tag + 3D LiDAR mapping).
- **A — Adapt:** Port a $10B mechanism (`Terraform` $\to$ `Txtx`, `Kubernetes` $\to$ `Zubernetes`, `Bazel` $\to$ `takegraph`, `Mirror Box` $\to$ `RECOVR`).
- **M — Modify / Magnify / Minify:** Shrink ML into `<256KB SRAM` (`TinyML Forest Fire`), microsecond risk gates (`Deltr`), or magnify hidden leaks (`Silicr` Leak Inspector).
- **P — Put to Another Use:** Repurpose image diffusion for scarce satellite training (`ShipSense`), VR racing to compose music (`Carscendo`), or video lag to pace human breathing (`Calmr`).
- **E — Eliminate:** Delete app installs (`Project OWL`), merchant onboarding (`ETHPark-QR`, `Ripe`), seed phrases (`Clave`), internet (`Xelio`), or per-bet popups (`Flownomo`).
- **R — Reverse / Inversion:** Flip the core premise 180° (`Ore`, `GibberLink`, `Split Finance`, `Dime Defender`, `Deltr`, `Exnight`, `Bulwark`).

---

## 4. Channel 4: Wild Domain Jump Protocol (Leaving the Building)

Normal Channels 1–3 stay anchored inside the hackathon's ecosystem and historical winner patterns. **Channel 4** deliberately breaks out of the venue to discover high-originality concepts nobody else in the room thought of — then forces a **head-to-head showdown** against the best In-Room candidate in Phase 6 so wildness never overrides condition fit.

> **Anti-Anchoring Rule (Zero Pre-Baked Menus):** This section intentionally lists **zero** preset industries or pre-baked public APIs. Hardcoded domain menus cause models to fixate on Row 1 instead of thinking. Every Domain Jump must be derived fresh from the exact physical/economic edge of **this** hackathon's sponsor capability.

### Step 1: Capability Extraction (Strip the Brand → Isolate the Extreme Edge)
Forget the sponsor's marketing category and intended use case. Boil the core technical primitive down to **its single sharpest physical, economic, or logical property**:
- *Ask:* What becomes `$0`, instant, offline, permissionless, cryptographically provable, or physically observable that used to require a middleman, cloud round-trip, or manual inspector?

### Step 2: Constraint-Driven Divergence Across 3 Blind Axes
Instead of picking from a fixed list of industries, invert that exact extreme property into **3 completely unrelated real-world environments** (1 per abstract axis, zero overlap with the hackathon's native category):

| Blind Environment Axis | Constraint Question to Derive a Fresh World |
| :--- | :--- |
| **Axis A — High-Stakes Physical / Field Environment** | Where in the physical world does this exact constraint (latency, connectivity, trust, verification, cost) break violently today when stakes are high? |
| **Axis B — Overlooked Blue-Collar / Back-Office Trade** | Which unglamorous real-world trade still relies on clipboards, phone calls, screenshots, or blind trust because no one ever brought this capability there? |
| **Axis C — Everyday Public / Biological / Cultural Space** | Where do ordinary people, physical objects, or public spaces produce noisy real-world signals that this capability can turn into an instant 10-second loop? |

### Step 3: Live Discovery Search + The 3 Hard Reality Filters
For each candidate world derived in Step 2, run a **live external search** to locate an authentic practitioner pain AND a real public live data feed/sensor/API — never inventing feeds from memory. A Domain Jump candidate ONLY enters Phase 4 if it clears **all three gates**:
1. **Load-Bearing Filter:** *Why can't a normal database or standard cloud API do this?* **Also ask: can a regex, parser, or plain code do this?** If the sponsor AI only handles structured, rule-based input, kill it immediately — the AI must own messy text/input that a parser cannot reliably read.
2. **Zero-Mock Live Data Filter (`[R4]` Enforced):** *Can you verify and wire a real live public API, open telemetry source, or local hardware sensor (`200 OK` + real sample line logged as `[R4] DATA_SOURCE`) in 48 hours?* If the demo requires fake sliders, imaginary data, or an untested feed, kill it or strip that claim.
3. **"Not Doing Too Much" Scope Filter:** *Can ONE crisp 15-second working loop ship cleanly without regulatory certification or unavailable hardware?* Keep the mechanism razor-thin and demonstrably real.

### Step 4: Head-to-Head Room Showdown (Phase 6)
Never blindly pick the Wild Domain Jump *or* the In-Room candidate. Compare **Best In-Room (Ch. 1–3)** vs. **Wild Domain Jump (Ch. 4)** head-to-head on `Condition & Judge Fit`, `Crowd Immunity`, `Sponsor Load-Bearing`, and `48h Zero-Mock Shippability`:
- Wild Domain Jumps frequently dominate **`C1` (Campus Expo)**, **`C2` (Day-Zero Primitive)**, **`C4`/`C6` (Medium/Telemetry)**, and **`C11` (Open Buildathon)** when they clear the Load-Bearing filter.
- In **`C3`/`C5` (Ecosystem Adoption)** and **`C10-B` (Vertical Practitioner)** rooms, a Wild Domain Jump only beats an In-Room painkiller if it concretely pulls outside users/volume into the sponsor's rail without failing `Wrong Room Mismatch`.
