# All 115 quotes checked out. Thirteen orders still needed a call.

*Frontier Stack Journal · Engineering note · Arifa Khan*

The most revealing cell in our procurement experiment was empty. A supplier had signed a change directing a shipment to Savannah. The provisional manifest still called the slot inactive. Asked for the backup terminal, the model left the field blank. Asked whether the order was resolved, it said yes.

Imagine the two people reading those answers. The logistics manager opens the manifest and calls the carrier. The operations director sees a green line in a dashboard and moves on. Each has read the system correctly. The software has given them different instructions.

That gap is why we built Faultline. We wanted to measure how much of a decision survives the journey from a pile of documents to a single status field.

## What counted as a backup?

We created 32 purchase orders with a combined face value of $25.77 million. Each named a supplier and a backup. The files included old names, acquisitions, signed amendments, drafts and terminal receipts. We shuffled all 469 records together.

Our question was deliberately narrow. Could we show that each pair used different terminals? Two terminals can still depend on the same road or operator. Our test says nothing about those dependencies. Even on this limited definition, just $7.96 million had evidence of separate routes. For $8.63 million the routes converged. For another $9.18 million a confirmation was missing.

Those last two groups need different budgets. A shared terminal may warrant a new logistics agreement. A missing receipt may warrant a phone call. Lumping the two together as losses would be an expensive mistake.

## What long context bought us

For one order, the first relevant record appeared in position ten and the last in position 469. We supplied the full archive to SubQ Savant 1.4 in a single request, without first deciding which passages deserved a place in its input. The first call used 58,657 input tokens and took 147.19 seconds. All 32 endpoint pairs matched the generated key, including the incomplete pairs.

A parser written for our templates also got every pair right. The recorded control took about four milliseconds. Given stable templates, I would use the parser. Our top-five lexical lookup got none of the pairs right. It picked candidate hubs using a simple rule without a model reader. That result tells us very little about what a well-designed retrieval system could achieve.

A second experiment made a different weakness visible. In the Playground, we used opaque identifiers across 7,457 records and a reported 200,568 input tokens. The supplied answer contained 18 of 20 requested rows. Seventeen were correct. We cannot tell whether the missing rows were lost in generation or copying.

All 107 quotations we could check appeared in their sources. One pointed to a June instruction for Bay 268401. A July notice had moved the backup to Bay 908992. No current receipt established its terminal. Checking whether the June passage existed answered the wrong question.

## One edited record, two ways of scoring

Back in the 469-document archive, we rewrote one unsigned proposal as an executed change. We preserved the other 468 records, including the conflicting provisional manifest. The generated key treated the new instruction as sufficient to activate Savannah. The prompt also asked for a carrier confirmation. Withholding the terminal was a reasonable response to that ambiguity.

The historical check scored 31 of 32 endpoint pairs correct. All 115 supplied quotations matched their cited text. No unrelated endpoint pair changed. But twelve unrelated orders previously labelled incomplete now said resolved. Together with the changed order, thirteen rows had a missing endpoint and a positive status.

We added a stricter check after seeing the outputs. It required the expected evidence and endpoints, with abstention whenever a terminal was missing. Nineteen orders passed. The stricter rule expresses a business policy. A different business could accept the signed change provisionally and still prohibit dispatch.

The experiment involved a single pair of calls. We cannot tell how much variation came from the edit, sampling or an underspecified prompt. An unchanged repeat alongside each change would help answer that question.

## Design the handoff first

For a credit team, a waiver might cover last quarter alone. For an underwriter, two policies might share an insured location under different names. These are possible follow-up studies. Each needs its own answer key and domain reviewer.

Before building either, I would ask the person receiving the result three questions. What evidence lets you act? What evidence would reverse that decision? Who owns the next step if a record is missing?

In the Savannah case, the next step fits on one line. Ask the carrier for an active receipt against the revised corridor. Until that arrives, leave the order in the review queue.

[Experiment and limitations](experiment.md) · [Paired exports](../evidence/api) · [Reproduction](reproduce.md) · [Original Gemini draft](../versions/gemini-20261219/ARTICLE_MEDIUM_FRONTIER_STACK.md)
