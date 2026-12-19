# Faultline Enterprise

**Two suppliers. One port.** A buyer has a $200,000 order for inverter modules. Both its main supplier and its backup ship through Rotterdam Berth 7. If that berth closes, who can still deliver?

Faultline tests whether SubQ Savant 1.4 can reconstruct both routes in a shuffled procurement archive, cite the paperwork and recognise when a carrier has yet to confirm a change. All orders, documents and dollar amounts are synthetic.

## Watch the experiment

[![Watch the 54-second Faultline demo • two suppliers converge on Rotterdam](media/cover.png)](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Motion.mp4)

**[Watch the animated walkthrough](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Motion.mp4)** · **[Read the ten-page demo deck](media/Faultline_Brief.pdf)** · **[Download the interactive replay](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Demo.html)**

Open the downloaded HTML in a browser. Use the arrow keys for seven screens. Scroll to **Inspect both suppliers**, select PO-1001 and switch to **Changed notice**. Compare the missing backup terminal with the model’s status. Then repeat with PO-1003 to see a label change on an unrelated order. No key or server required.

| Explore | What you can check |

Downloads & Live App Routes (embedded links):
Open Faultline Enterprise Workbench · Open Interactive HTML Replay · Open 200k-Token Playground Report
Download Hackathon Workbench & 3-Track Walkthrough (Faultline_Hackathon_Demo.mp4, 129.08s · 4.3 MB · Recommended Primary Demo) — Two-voice (Zephyr + Puck) walkthrough covering clean reset, low/32000 fix for finish_reason=length, all 3 experimental tracks, $8.63M/$17.81M portfolio concentration, single-doc edit DRAFT-PROP-1001-B, provenance inspection on PO-1001/PO-1003, usage.json, archive search, and ZIP export.
Download FAULT Animated Pitch (Faultline_Prize_Demo.mp4, 117.39s · 6.4 MB · Companion Video) — Two-voice kinetic pitch starring the FAULT sentinel.
Download Complete Submission Kit ZIP (faultline-submission-kit.zip, 13.3 MB) — Includes drop-in README.md, Faultline_Submission.md, DEPLOY_AND_PUSH.md, both .mp4 videos, both .html replays, and Faultline_Brief.pdf.
Download Clean Workbench Source ZIP (/api/export/source-zip) — Pure application source code without media/secret bloat.



|---|---|
| [Original 54-second video](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Demo.mp4) · [Narration text](media/Narration.txt) · [Timed script](media/Faultline.srt) | Both video cuts are silent. The timed script follows the nine scenes. |
| [Playground report](https://github.com/agentzeta/faultline/raw/refs/heads/main/media/Faultline_Playground.html) | Download and open the separate 7,457-record evaluation. |
| [Experiment notebook](docs/experiment.md) · [Workflow diagram](docs/workflow.svg) | Design, results, conflicting evidence and limitations |
| [Recorded API outputs](evidence/api) · [Paired audit](evidence/intervention_paired_comparison.json) | Compare the raw responses with the original scoring rule. |
| [Reproduction guide](docs/reproduce.md) · [Complete repository ZIP](https://github.com/agentzeta/faultline/archive/refs/heads/main.zip) | Replay locally before making any paid requests. |
| [Standalone console](https://github.com/agentzeta/faultline-enterprise) | Run a fresh experiment with a private server-side SubQ key. |

![How two routes converge and the evidence changes](docs/workflow.svg)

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

## Verify without an API key

From this directory with Node 24 and Python 3.11+ installed, run

```sh
node replay.mjs
node span.mjs
cd python
python3 -m unittest -q
python3 reproduce.py
```

The template-specific parser also matched 32/32 on the original archive. Use that cheaper method when the format is stable. The narrow lexical control scored 0/32. It contains no generative reader and cannot represent modern retrieval systems. The [separate Playground reconstruction](evidence/playground) scored 17/20 on the supplied text. Never combine the two datasets into one accuracy claim.

## Repository map

| Location | Contents |
|---|---|
| [web](web) | Local Hydrogen console, TypeScript generator, controls, scoring, intervention, server and tests |
| [python](python) | Terminal benchmark with opaque IDs, retrieval controls, verifier and report generator |
| [evidence](evidence) | Saved responses, usage, paired audits, smoke archive and Playground transcriptions |
| [docs](docs) | Experiment notebook, limitations, workflow graphic and reproduction instructions |
| [replay.mjs](replay.mjs) and [span.mjs](span.mjs) | Independent text, status and locality checks against recorded evidence |

Built with AI assistance for the SubQ Contextmaxxing competition. This is an experimental decision-support benchmark. It has no authority to approve shipments. Keep the API server local and all credentials outside Git.
