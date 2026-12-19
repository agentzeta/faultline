# When does a backup count?

**Experiment notebook · 19 December 2026 · supply and M&A · seed 19**

## Choosing the question

Counting supplier names is easy. Detecting that two ostensibly independent suppliers rely on the same berth requires a chain of evidence. The name on the order can predate an acquisition, a recent email can still be unsigned, and a signed routing change can precede actual dispatch. These distinctions make a measurable test of a long-context model. A missing receipt is an important result in its own right.

We used two implementations so the polished console could be checked against a less conveniently labelled archive. They ask related questions on different fixtures. Parallel development did not yield a controlled comparison of interfaces, sampling settings or model quality.

## Track A · Mac terminal and SubQ Playground

The initial terminal logs showed a directory permission problem before Python discovery. Later 9-test and 15-test suites passed in different builds. A mock returning a score during a test establishes harness behaviour only. Several network attempts ended in URLError. A later four-order run saved usage (2,056 input, 4,410 completion, 46.36 seconds) and answer text before PredicateError. The pasted answer contains inconsistent array nesting. We retain no score for that invocation. The cause of the earlier network failures remains unknown.

The operator also used the Playground, initially combining two sets of system instructions. We cannot recreate the exact inference settings from a pasted answer. We transcribed the supplied arrays into evidence/playground, excluding list formatting, and replayed the generator and scorer locally.

| Fixture | Records | User prompt bytes | Exact | Quotes matched | One query / three rounds / full parser |
|---|---:|---:|---:|---:|---:|
| Smoke | 67 | 7,811 | 4/4 | 23/23 | 4 / 4 / 4 |
| Demo | 7,457 | 716,453 | 17/20 | 107/107 | 0 / 0 / 20 |

The operator reported 200,568 tokens in, 49,964 out, first word at 345.7 seconds and total time of 354.6 seconds. These figures are distinct from the console telemetry. The pasted response contained 18 rows. P475001 and P183468 are absent. Without the original stream we cannot tell whether generation or copying dropped them.

The third miss is more informative. For P729313 the backup followed P776241, a June 2007 notice pointing to Bay 268401 and Aster. July notice P801304 moved the backup to Bay 908992. The current dispatch is absent. A genuine historical quote led to an obsolete conclusion. An operator should ask for the current receipt before counting a backup.

## Track B · Hydrogen console and Savant API

The web generator mixed signed and superseded notices, alias memos, draft proposals, provisional slots, receipts and background text. Each original demo call contained all 469 documents. The fixed prompt requested low reasoning effort and allowed 32,000 completion tokens. Reasoning is included in completion. Each completed export records stop and the stream end marker. An earlier length-limited attempt received no score.

| Capture | Prompt | Cached input | Completion | Reasoning | Seconds |
|---|---:|---:|---:|---:|---:|
| Smoke | 10,251 | 0 | 6,543 | 4,844 | 103.37 |
| Original | 58,657 | 0 | 21,331 | 12,325 | 147.19 |
| Repeat | 58,657 | 58,624 | 21,886 | 14,918 | 139.55 |
| Changed | 58,681 | 0 | 22,738 | 16,362 | 229.01 |

The early captures come from operator-supplied text and screenshots. The paired repeat and change have exported audit, usage and answer files. A screenshot of an empty run store and an agent report of missing credentials describe a particular app state. The later saved pair can be replayed independently of that state. No further inference was required for this report. We cannot attribute the timing difference to caching from two observations.

### Reconstructing the portfolio

| Both routes | Orders | Gross value | Action |
|---|---:|---:|---|
| Busan Deepwater Terminal 4 | 6 | $4.38m | Check alternative berth capacity |
| Rotterdam Berth 7 | 7 | $4.25m | Review correlated outage plans |
| Different terminals | 7 | $7.96m | Check upstream dependencies separately |
| One missing terminal | 12 | $9.18m | Request dispatch evidence |
| Total | 32 | $25.77m | Count each commitment once |

The first screen highlighted the largest shared hub. Adding Rotterdam gives $8.63m across shared hubs. Adding the unresolved amount gives 69.1% of gross value without demonstrated separation. Different terminals alone cannot establish supply independence. Likewise smoke had $0.97m at its largest shared hub, $1.89m shared overall, $1.50m distinct and $1.11m unresolved out of $4.50m. Smoke overlaps demo.

## The change

We compared the repeat with the changed archive. The generator rewrites one document, DRAFT-PROP-1001-B, including its descriptive metadata and body. The other 468 documents stay in place. The executed amendment activates a provisional Savannah slot. PORT-TRAP-1001-B still calls the slot inactive. The instruction asks for an active PORT-LOG. The answer key accepts the activation in the amendment alone. Neither a simple name substitution nor a clean test of signature status describes this change.

| PO-1001 backup | Shared total | Distinct total | Missing total |
|---|---:|---:|---:|
| Before, Rotterdam | $8.63m | $7.96m | $9.18m |
| Revised key, Savannah | $8.43m | $8.16m | $9.18m |
| Revised response, blank | $8.43m | $7.96m | $9.38m |

Savant cited the amended notice but withheld the backup terminal. Under a carrier-confirmation policy that blank is defensible. The word resolved is harder to defend. The prompt allows two labels without precisely defining their relationship to missing fields. After the change, all 32 rows said resolved. The 12 previously incomplete non-target rows had changed label even though their endpoints were stable. This is an observed difference in a single pair. Sampling variability and the prompt leave causation open.

### Which score should a user trust?

1. The historical verifier compares endpoint pairs against the fixture and checks supplied text. It does not enforce the meaning of status. The before and after figures are 32 and 31 matches.
2. Each quoted span must appear uniquely within its cited document. The original has 64 notices and 52 dispatch quotations. The changed response supplies one fewer dispatch quote. The denominator excludes missing quotes. Digest agreement supports correspondence to this corpus only.
3. A post-hoc replay compares expected source IDs and endpoints, and requires abstain whenever either terminal is missing. It obtains 32 then 19. The 13 failures include the changed order. This is a proposed operational policy, distinct from the original metric. It cannot authenticate signatures or prove that every passage entails a conclusion.

## What long context contributed

Savant could inspect the shuffled record set in one request without a prebuilt index or a sequence of follow-up searches. The locality script uses fixture IDs only for retrospective measurement. It measures the smallest contiguous range containing the full purchase order, governing amendments and supplied reference dispatch documents. The median was 164,895.5 JavaScript string units. Only six orders fit in 128,000 units. This excludes crosswalks and the work of checking for absent records. A retriever can select noncontiguous evidence.

A specialised parser matches 32/32 before and after, including a rule for reactivated records. Predictable identifiers make this tractable. The top-five lexical comparator searches short chunks with a simple hub heuristic and no model reader. Its 0/32 cannot establish an advantage over retrieval in general. The independent Python fixture likewise favours a full parser. No matched short-context model was tested.

## Next experiment

Freeze a policy in advance. Randomise document IDs, shuffle placement across independent seeds and vary wording outside the generator templates. Compare an unsigned proposal, a signed proposal without receipt, and a signed proposal with independent carrier confirmation. Run unchanged repeats alongside the intervention. Give a multi-hop retriever the same reader and scoring contract. Record missing rows, stale evidence, unsupported clearances, non-target label flips, latency and cost separately.

For a procurement team, route missing records to a human queue. For a group of agents, let the reader propose evidence, a second process validate dates and references, and a separate policy check block inconsistent statuses. A reviewer should see both the selected notice and the record it displaced. Agreement between agents using the same stale source is weak evidence.
