# Whole-archive evidence review

The original study asked how far a long-context model could follow evidence distributed across an archive. The public films and benchmark documentation describe synthetic runs. The interactive product preview generalises the design. This branch is a retrospective guide created after the contest. It does not recreate the submitted commit.

[Product](https://agentzeta.github.io/faultline/product-assets/review/product.html) · [Marketing](https://agentzeta.github.io/faultline/product-assets/review/marketing.html) · [Showcase](https://agentzeta.github.io/faultline/product-assets/review/showcase.html) · [Investor pitch](https://agentzeta.github.io/faultline/product-assets/review/pitch.html) · [Standalone checklist](https://agentzeta.github.io/faultline/product-assets/review/classic.html)

The linked product preview is a simulation. It is separate from competition-specific deployment requirements.
# Faultline • Enterprise decision review

Before a team shares a report, books an expense or acts on an exception, it needs to establish what supports that action and whether the approval is still current. Faultline gives reviewers a record of the supporting evidence and highlights changes that warrant another look.

[**Review Studio**](https://agentzeta.github.io/faultline/product-assets/review/product.html) · [Marketing](https://agentzeta.github.io/faultline/product-assets/review/marketing.html) · [Showcase](https://agentzeta.github.io/faultline/product-assets/review/showcase.html) · [**Investor pitch deck**](https://agentzeta.github.io/faultline/product-assets/review/pitch.html) · [Field guide](https://agentzeta.github.io/faultline/product-assets/review/guide.html) · [Screening room](https://agentzeta.github.io/faultline/showcase.html)

![From approval to amendment and renewed review](https://agentzeta.github.io/faultline/product-assets/review/Sequence.svg)

Try a simulated review, introduce a later amendment and inspect the history. The public product preview runs locally with fictional inputs. The original long-context research and its validation materials follow.

---

# Faultline (Detection of Supply Chain Risks)

**[Investor showcase](https://agentzeta.github.io/faultline/investors.html)** · [Pitch deck](media/Faultline_Investor.pdf) · [Screening room](https://agentzeta.github.io/faultline/showcase.html) · [How we built Faultline](docs/BUILDING_FAULTLINE.md)

Faultline checks whether backup suppliers share a port. SubQ Savant 1.4 read 469 shuffled synthetic documents in one request and matched all 32 order outcomes. After one notice changed, all 115 supplied quotes matched their sources, yet 13 orders marked resolved lacked a terminal. Our replay separates citation accuracy from decision readiness. A second, 200,568-token Playground test exposed a stale notice.

**Two suppliers. One port.** A buyer issues **$200,000** for SiC inverter modules across a primary supplier and a backup supplier. Both routes resolve through **Port of Rotterdam Berth 7**. If that single berth closes, **neither supplier delivers.**

Faultline benchmarks whether **`subq-savant-1.4`** can read an entire shuffled procurement and M&A archive in **one pass**—without hints, pre-filters, or retrieved passages—reconstruct dual provenance chains per order, **fail closed when carrier dispatch confirmation is missing**, and stay calibrated when **1 document out of 469** changes.

*All purchase orders, suppliers, amendments, dispatch notices, and dollar amounts are synthetic.*


## Watch Agent FAULT Show You the Demos

**Animated Voice Demo of Agent Fault** : https://x.com/misskhan/status/2134130092087324876

**Product Pitch** : https://github.com/agentzeta/faultline/blob/main/media/Faultline_Prize_Demo.mp4

**Demo of Workbench We Built** (to run the experiments) : https://github.com/agentzeta/faultline/blob/main/media/Faultline_Hackathon_Demo.mp4

**Live Faultline Workbench App** : https://ais-dev-437zzpmeustfklzzunvaa5-1019933881765.europe-west2.run.app/

**Workbench** : https://faultline-gray-zeta.vercel.app/

(Launch ultra sophisticated long context model Subq Savant to run your experiments at the click of a button on workbench created by Gemini) 

**Landing Page** : Ask Agent FAULT anything, and let FAULT solve the thorny problem 

https://agentzeta.github.io/faultline/showcase.html

https://agentzeta.github.io/faultline/marketing.html

https://agentzeta.github.io/faultline/media/Investors.html

https://agentzeta.github.io/faultline/product.html

https://ais-dev-437zzpmeustfklzzunvaa5-1019933881765.europe-west2.run.app/assets/aistudio/Faultline_Prize_Demo.mp4

## Watch the Demos & Launch the Workbench

| Deliverable | What It Shows |
|---|---|
| **[Watch Hackathon Workbench Walkthrough (`Faultline_Hackathon_Demo.mp4`)](https://github.com/agentzeta/faultline/blob/main/media/Faultline_Hackathon_Demo.mp4)** | **2m 09s two-voice animated screencast** moving through the live Faultline Enterprise Workbench: clean **Reset Runs**, running Seed-19 (`low` / `32,000` max tokens), parallel 3-Track experiments, `$8.63M` shared / `$17.81M` review queue, single-document intervention (`DRAFT-PROP-1001-B` + `13` status-inconsistent orders caught), `usage.json` telemetry, Archive Explorer, and ZIP export |
| **[Watch FAULT Kinetic Pitch (`Faultline_Prize_Demo.mp4`)](https://github.com/agentzeta/faultline/blob/main/media/Faultline_Prize_Demo.mp4)** · ([Featured on X](https://x.com/misskhan/status/2134130092087324876)) | **1m 57s two-voice animated product story** starring **FAULT**, catching converging routes, stale notices, and silent overconfidence across 4 acts |
| **[Open Interactive Scrollytelling Replay (`Faultline_Demo.html`)](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Demo.html)** | Runs directly in browser (no login, key, or server required). Use arrow keys for 7 slides, scroll to **Inspect both suppliers**, select `PO-1001` & `PO-1003`, and toggle **Changed notice** vs **Baseline** |
| **[Open Playground 200k-Token Report (`Faultline_Playground.html`)](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Playground.html)** | Direct browser report of the **7,457-record / 200,568-token** SubQ Playground run (`17/20` orders, `107/107` quote span matches, `P729313` stale-notice catch) |
| **[Read the 10-Page Executive Deck (`Faultline_Brief.pdf`)](https://github.com/agentzeta/faultline/blob/main/media/Faultline_Brief.pdf)** | Visual summary of single-pass architecture, `$25.77M` portfolio breakdown, and deployment stopping rules |
| **[Run Updated Workbench App (`faultline-v2-repo.zip`)](https://github.com/agentzeta/faultline/blob/main/media/faultline-v2-repo.zip)** · [Preview Host](https://ais-dev-437zzpmeustfklzzunvaa5-1019933881765.europe-west2.run.app/) | Latest React + Express Workbench featuring **Reset Runs**, zero-key **Load Recorded Seed-19 Replay**, and SHA-256 epistemic verifier. Unzip and run `npm install && npm run dev` locally *(preview host requires AI Studio sign-in)* |

![How two routes converge and how a single edited document changes the evidence](https://github.com/agentzeta/faultline/blob/main/docs/workflow.svg)

---

## Three Parallel Experimental Tracks

| Track | Environment & Scale | Prompt / Reasoning Config | Primary Measured Outcome | Core Scientific Insight |
|---|---|---|---|---|
| **1 · Terminal CLI Harness** ([`python/`](https://github.com/agentzeta/faultline/tree/main/python)) | Synthetic M&A alias chains with **opaque entity IDs**, Python verifier | Hardened JSON-array system prompt | Audited `PredicateError` failures when citations drifted | Opaque IDs block keyword shortcuts; verbatim last-line quoting exposes hallucinated hops immediately |
| **2 · SubQ Playground** ([`evidence/playground`](https://github.com/agentzeta/faultline/tree/main/evidence/playground) · [HTML Report](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Playground.html)) | **7,457 records · 200,568 input tokens** | Single request · **354.6s** | **17/20** orders matched · **107/107** checked quotes exact | **True quote ≠ valid evidence:** for `P729313`, Savant cited a real June notice (`Bay 268401`) superseded in July (`Bay 908992`) with no current dispatch |
| **3 · Workbench API & Counterfactual** ([Recorded Seed-19 API](https://github.com/agentzeta/faultline/tree/main/evidence/api) · [Workbench ZIP](https://github.com/agentzeta/faultline/blob/main/media/faultline-v2-repo.zip)) | **469 shuffled docs · 32 orders** (`58,657` prompt tokens, Seed 19) + 1-doc edit (`DRAFT-PROP-1001-B`) | `reasoning_effort="low"`, `max_tokens=32000` (after `high` hit `finish_reason=length` -> fail-closed `No Score`) | **32/32** endpoints & **116/116** quotes baseline (`147.19s` / `139.55s`); **31/32** endpoints, **115/115** quotes, **0/31** regressions, **19/32** strict post-edit | **Epistemic Status Overconfidence:** editing 1 provisional notice caused **13 incomplete orders** (blank terminal) to still be labeled `status: "resolved"` — caught only by adding strict verifier status consistency |

---

## Baseline Comparison & Portfolio Concentration (Seed 19 · 32 Orders · $25.77M)

| Evaluator | Exact Endpoint Match | Quote Verification | Elapsed | Why It Behaves This Way |
|---|---:|---:|---:|---|
| **SubQ Savant 1.4 (Baseline API)** | **32 / 32 (100%)** | **116 / 116 (100% SHA-256)** | 147.19s (repeat 139.55s) | Reads full cross-document provenance (`PO-1019` spans docs `10` to `469`, median ~`164,896` chars) in one request |
| **SubQ Savant 1.4 (1-Doc Intervention)** | **31 / 32** (**19 / 32 strict**) | **115 / 115 (100% SHA-256)** | 229.01s | **0 / 31** unrelated regressions; exposes **13** `status="resolved"` with `null` terminal after conflict |
| **Strong Deterministic Identifier Control** | **32 / 32 (100%)** | Rule-matched | 4 ms | Honest upper-bound regex/state parser when document templates follow rigid ID schemas—use it when formats never drift |
| **Chunked Top-5 Lexical RAG Baseline** | **0 / 32 (0%)** | Unverified | 20 ms | Top-K retrieval pulls direct PO memos and distractors while missing 2nd-hop corporate M&A aliases and port dispatches |

**Portfolio Concentration:** **$8,630,000** confirmed shared terminal (`$4.38M` Busan Deepwater Terminal 4 + `$4.25M` Rotterdam Berth 7), **$7,960,000** confirmed diversified, **$9,180,000** unresolved/missing dispatch (**69.1% / $17,810,000** review queue).

---

| Artifacts | What They Show |
|---|---|
| **[Watch the Hackathon Walkthrough (`Faultline_Hackathon_Demo.mp4`)](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Hackathon_Demo.mp4)** | **2m 09s two-voice live screencast walkthrough:** Clean Workbench reset, running Seed-19 (`low` effort / `32,000` max tokens), parallel 3-Track experiments (Terminal + 200,568-token Playground + Workbench API), Portfolio `$8.63M` shared / `$17.81M` review queue, single-document intervention (`DRAFT-PROP-1001-B` + `13` status-inconsistent orders caught), `usage.json` telemetry, Archive Explorer, and ZIP export |
| **[Watch the FAULT Kinetic Pitch (`Faultline_Prize_Demo.mp4`)](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Prize_Demo.mp4)** | **1m 57s two-voice animated product story** starring **FAULT**, catching converging routes, stale notices, and silent overconfidence across 4 acts |
| **[Open Interactive Scrollytelling Replay (`Faultline_Demo.html`)](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Demo.html)** | Runs directly in browser (no key or server required). Step through 7 slides with arrow keys, scroll to **Inspect both suppliers**, select `PO-1001` & `PO-1003`, and toggle **Changed notice** vs **Baseline** |
| **[Open Playground 200k-Token Report (`Faultline_Playground.html`)](https://htmlpreview.github.io/?https://github.com/agentzeta/faultline/blob/main/media/Faultline_Playground.html)** | Direct browser view of the **7,457-record / 200,568-token** SubQ Playground run (`17/20` orders, `107/107` quote span matches, `P729313` stale-notice catch) |
| **[Read the 10-Page Executive Deck (`Faultline_Brief.pdf`)](media/Faultline_Brief.pdf)** | Visual summary of single-pass architecture, `$25.77M` portfolio breakdown, and deployment stopping rules |
| **[Explore the Standalone Workbench Repo](https://github.com/agentzeta/faultline-enterprise)** · **[Download Kit ZIP](https://github.com/agentzeta/faultline/archive/refs/heads/main.zip)** | Full React + Express + SHA-256 epistemic verifier console; includes **Reset Runs** and 1-click **Load Recorded Seed-19 Replay** (no `SUBQ_API_KEY` required to inspect) |


## App Preview Screenshots

Upload PNG screenshots from the app into `docs/screenshots/` and uncomment the lines below:

<!--
![Agent FAULT Architectural Overview & Infographics](docs/screenshots/agent-fault-overview.png)
![Faultline Workbench with Reset Runs & Seed-19 Replay](docs/screenshots/faultline-workbench.png)
![Ask FAULT Advisor Chat](docs/screenshots/ask-fault-chat.png)
-->


![How two routes converge and how a single edited document changes the evidence](docs/workflow.svg)


## Watch the experiment (silent version)

[![Watch the 54-second Faultline demo • two suppliers converge on Rotterdam](media/cover.png)](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Motion.mp4)

**[Watch the animated walkthrough](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Motion.mp4)** · **[Read the ten-page demo deck](media/Faultline_Brief.pdf)** · **[Download the interactive replay](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Demo.html)**

Open the downloaded HTML in a browser. Use the arrow keys for seven screens. Scroll to **Inspect both suppliers**, select PO-1001 and switch to **Changed notice**. Compare the missing backup terminal with the model’s status. Then repeat with PO-1003 to see a label change on an unrelated order. No key or server required.

## How we used Savant

The server sends the whole shuffled archive, the target IDs and a response schema to `subq-savant-1.4` in one streamed request per condition. Savant reads across acquisitions, signed notices, misleading drafts and terminal receipts. It returns two evidence trails per order. Neither the generated answer key nor retrieved passages are provided as hints. Local code compares the trails with the documents, then sums each order once.

For PO-1019 the selected records span documents **10 to 469**. The median span for a purchase order, its two current notices and any available dispatches is about **164,896 characters**. A separate Playground experiment tested a 200,568-token input with opaque identifiers. [See the two prompts](web/src/lib/savantPrompt.ts) and [Python harness](python).

## What happened

| Saved run | Orders matching the original endpoint check | Quoted spans found | Added check including status |
|---|---:|---:|---:|
| Smoke, 84 documents | 6/6 | 22/22 | 6/6 |
| Demo, 469 documents | 32/32 | 116/116 | 32/32 |
| Same archive, cached repeat | 32/32 | 116/116 | 32/32 |
| One notice rewritten | 31/32 | 115/115 | 19/32 |

**The interesting failure is in the labels.** The revised notice names Savannah, while a separate provisional record still says it is inactive. Savant left that backup terminal blank and marked the order resolved. Twelve other incomplete orders also carried the resolved label. All 31 unrelated terminal pairs stayed unchanged. The last column applies a stricter rule introduced after examining the outputs. [Read the ambiguity and scoring limits](docs/experiment.md#the-change).

Of $25.77m, **$8.63m** shared a terminal, **$7.96m** showed different terminals and **$9.18m** lacked a complete pair. The $17.81m review queue includes both shared and unknown routes. These figures measure order value. They cannot predict losses.


The template-specific parser also matched 32/32 on the original archive. Use that cheaper method when the format is stable. The narrow lexical control scored 0/32. It contains no generative reader and cannot represent modern retrieval systems. The [separate Playground reconstruction](evidence/playground) scored 17/20 on the supplied text. Never combine the two datasets into one accuracy claim.

## Repository map

| Location | Contents |
|---|---|
| [web](web) | Local Hydrogen console, TypeScript generator, controls, scoring, intervention, server and tests |
| [python](python) | Terminal benchmark with opaque IDs, retrieval controls, verifier and report generator |
| [evidence](evidence) | Saved responses, usage, paired audits, smoke archive and Playground transcriptions |
| [docs](docs) | Experiment notebook, limitations, workflow graphic and reproduction instructions |
| [replay.mjs](replay.mjs) and [span.mjs](span.mjs) | Independent text, status and locality checks against recorded evidence |


## Deployment Targets (Which Branch to Deploy)

Target	Branch	Build Command	What Works Live
GitHub Pages (agentzeta.github.io/faultline)	main	GITHUB_PAGES=true npm run build (publish dist/)	Architectural Agent FAULT landing page, infographics, embedded MP4s/PDFs, Reset Runs, and offline client-side Load Recorded Seed-19 Replay
Vercel / Full-Stack Node	main (or agent-fault-app)	npm run build (start: node server.ts)	Everything above plus live POST /api/savant/run (requires SUBQ_API_KEY) and live Ask FAULT advisor chat POST /api/fault-chat (requires GEMINI_API_KEY)




---

## Verify Everything Locally Without an API Key

From the repository root (Node 22/24+ and Python 3.11+):

### Option A · Verify Recorded Evidence Scripts (Node + Python)

```sh
node replay.mjs
node span.mjs
cd python && python3 -m unittest -q && python3 reproduce.py
```
### Option B · Run the Full App Locally
```Sh
npm install
cp .env.example .env      # Optional: add SUBQ_API_KEY and/or GEMINI_API_KEY
npm test                  # Runs unit & Seed-19 replay verification tests
npm run dev               # Starts app at http://localhost:3000
Click Workbench → Reset Runs for a clean zero-run state, then click Load Recorded Seed-19 Replay to score verbatim recorded SubQ Savant 1.4 outputs locally with no API key.
Built for the SubQ Contextmaxxing competition. Synthetic benchmark scenario; not intended for live procurement approval.
```





Built with AI assistance for the SubQ Contextmaxxing competition. This is an experimental decision-support benchmark. It has no authority to approve shipments. Keep the API server local and all credentials outside Git.

Team: 6.3 Astra , Gemini Hydrogen, SubQ Savant and 1 Human 
