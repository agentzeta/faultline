# Faultline Enterprise & Agent FAULT

**Two suppliers. One port.** A buyer issues **$200,000** for SiC inverter modules across a primary supplier and a backup supplier. Both routes resolve through **Port of Rotterdam Berth 7**. If that single berth closes, **neither supplier delivers.**

Faultline benchmarks whether **`subq-savant-1.4`** can read an entire shuffled procurement and M&A archive in **one pass**—without hints, pre-filters, or retrieved passages—reconstruct dual provenance chains per order, **fail closed when carrier dispatch confirmation is missing**, and stay calibrated when **1 document out of 469** changes.

*All purchase orders, suppliers, amendments, dispatch notices, and dollar amounts are synthetic.*

---

## Watch the Demos, Pitch Deck & Launch the App

| Deliverable | What It Shows |
|---|---|
| **[Watch Hackathon Workbench Walkthrough (`Faultline_Hackathon_Demo.mp4`)](https://github.com/agentzeta/faultline/blob/main/media/Faultline_Hackathon_Demo.mp4)** | **2m 09s two-voice animated screencast** moving through the live Workbench: clean **Reset Runs**, Seed-19 (`low` / `32,000` max tokens), parallel 3-Track experiments, `$8.63M` shared / `$17.81M` review queue, single-document intervention (`DRAFT-PROP-1001-B` + `13` status-inconsistent orders caught), `usage.json` telemetry, Archive Explorer, and ZIP export |
| **[Watch Agent FAULT Story & Pitch (`Faultline_Prize_Demo.mp4`)](https://github.com/agentzeta/faultline/blob/main/media/Faultline_Prize_Demo.mp4)** · ([Featured on X](https://x.com/misskhan/status/2134130092087324876)) | **1m 57s two-voice animated product story** starring **FAULT**, catching converging routes, stale notices, and silent overconfidence across 4 acts |
| **[Open Interactive Scrollytelling Replay (`Faultline_Demo.html`)](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Demo.html)** | Browser replay (no login, key, or server required). Step through 7 slides, inspect `PO-1001` & `PO-1003`, and toggle **Changed notice** vs **Baseline** |
| **[Open Playground 200k-Token Report (`Faultline_Playground.html`)](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Playground.html)** | Browser report of the **7,457-record / 200,568-token** SubQ Playground run (`17/20` orders, `107/107` quote matches, `P729313` stale-notice catch) |
| **[Read the 10-Page Executive Deck (`Faultline_Brief.pdf`)](https://github.com/agentzeta/faultline/blob/main/media/Faultline_Brief.pdf)** | Visual summary of single-pass architecture, `$25.77M` portfolio breakdown, and deployment stopping rules |
| **[Run Updated App (`faultline-v2-repo.zip`)](https://github.com/agentzeta/faultline/blob/main/media/faultline-v2-repo.zip)** | Architectural **Agent FAULT** landing page, **Workbench** (`Reset Runs` + offline **Load Recorded Seed-19 Replay**), and **Ask FAULT** LLM advisor chat |

![How two routes converge and how a single edited document changes the evidence](docs/workflow.svg)

---

## App Preview Screenshots

Upload PNG screenshots from the app into `docs/screenshots/` and uncomment the lines below:

<!--
![Agent FAULT Architectural Overview & Infographics](docs/screenshots/agent-fault-overview.png)
![Faultline Workbench with Reset Runs & Seed-19 Replay](docs/screenshots/faultline-workbench.png)
![Ask FAULT Advisor Chat](docs/screenshots/ask-fault-chat.png)
-->

---

## Three Parallel Experimental Tracks

| Track | Environment & Scale | Prompt / Reasoning Config | Primary Measured Outcome | Core Scientific Insight |
|---|---|---|---|---|
| **1 · Terminal CLI Harness** ([`python/`](python)) | Synthetic M&A alias chains with **opaque entity IDs**, Python verifier | Hardened JSON-array system prompt | Audited `PredicateError` failures when citations drifted | Opaque IDs block keyword shortcuts; verbatim last-line quoting exposes hallucinated hops immediately |
| **2 · SubQ Playground** ([`evidence/playground`](evidence/playground) · [HTML Report](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Playground.html)) | **7,457 records · 200,568 input tokens** | Single request · **354.6s** | **17/20** orders matched · **107/107** checked quotes exact | **True quote ≠ valid evidence:** for `P729313`, Savant cited a real June notice (`Bay 268401`) superseded in July (`Bay 908992`) with no current dispatch |
| **3 · Workbench API & Counterfactual** ([`evidence/api`](evidence/api) · [Workbench ZIP](media/faultline-v2-repo.zip)) | **469 shuffled docs · 32 orders** (`58,657` prompt tokens, Seed 19) + 1-doc edit (`DRAFT-PROP-1001-B`) | `reasoning_effort="low"`, `max_tokens=32000` (after `high` hit `finish_reason=length` → fail-closed `No Score`) | **32/32** endpoints & **116/116** quotes baseline (`147.19s` / `139.55s`); **31/32** endpoints, **115/115** quotes, **0/31** regressions, **19/32** strict post-edit | **Epistemic Status Overconfidence:** editing 1 provisional notice caused **13 incomplete orders** (blank terminal) to still be labeled `status: "resolved"` — caught only by adding strict verifier status consistency |

---

## Baseline Comparison & Portfolio Concentration (Seed 19 · 32 Orders · $25.77M)

| Evaluator | Exact Endpoint Match | Quote Verification | Elapsed | Why It Behaves This Way |
|---|---:|---:|---:|---|
| **SubQ Savant 1.4 (Baseline API)** | **32 / 32 (100%)** | **116 / 116 (100% SHA-256)** | 147.19s (repeat 139.55s) | Reads full cross-document provenance (`PO-1019` spans docs `10` to `469`, median ~`164,896` chars) in one request |
| **SubQ Savant 1.4 (1-Doc Intervention)** | **31 / 32** (**19 / 32 strict**) | **115 / 115 (100% SHA-256)** | 229.01s | **0 / 31** unrelated regressions; exposes **13** `status="resolved"` with `null` terminal after conflict |
| **Strong Deterministic Identifier Control** | **32 / 32 (100%)** | Rule-matched | 4 ms | Honest upper-bound regex/state parser when document templates follow rigid ID schemas |
| **Chunked Top-5 Lexical RAG Baseline** | **0 / 32 (0%)** | Unverified | 20 ms | Top-K retrieval pulls direct PO memos and distractors while missing 2nd-hop corporate M&A aliases and port dispatches |

**Portfolio Concentration:** **$8,630,000** confirmed shared terminal (`$4.38M` Busan Deepwater Terminal 4 + `$4.25M` Rotterdam Berth 7), **$7,960,000** confirmed diversified, **$9,180,000** unresolved/missing dispatch (**69.1% / $17,810,000** review queue).

---

## Deployment Targets (Which Branch to Deploy)

| Target | Branch | Build Command | What Works Live |
|---|---|---|---|
| **GitHub Pages** (`agentzeta.github.io/faultline`) | `main` | `GITHUB_PAGES=true npm run build` (publish `dist/`) | Architectural **Agent FAULT** landing page, infographics, embedded MP4s/PDFs, **Reset Runs**, and offline client-side **Load Recorded Seed-19 Replay** |
| **Vercel / Full-Stack Node** | `main` (or `agent-fault-app`) | `npm run build` (`start`: `node server.ts`) | Everything above **plus** live `POST /api/savant/run` (requires `SUBQ_API_KEY`) and live **Ask FAULT** advisor chat `POST /api/fault-chat` (requires `GEMINI_API_KEY`) |

---

## Verify Without an API Key

### Option A · Recorded Evidence Scripts (Node + Python)

```sh
node replay.mjs
node span.mjs
cd python && python3 -m unittest -q && python3 reproduce.py
```

### Option B · Run the Full App Locally

```sh
npm install
cp .env.example .env      # Optional: add SUBQ_API_KEY and/or GEMINI_API_KEY
npm test                  # Runs unit & Seed-19 replay verification tests
npm run dev               # Starts app at http://localhost:3000
```

Click **Workbench → Reset Runs** for a clean zero-run state, then click **Load Recorded Seed-19 Replay** to score verbatim recorded SubQ Savant 1.4 outputs locally with **no API key**.

*Built for the SubQ Contextmaxxing competition. Synthetic benchmark scenario; not intended for live procurement approval.*
