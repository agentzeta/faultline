# How we built Faultline to find the document that changes a decision

*By Arifa Khan · Frontier Stack Journal*

A credit analyst opens a folder on Friday afternoon. The borrower has a waiver. The waiver is signed. The clause the analyst needs is right there on the page. There is just one question left before the committee meets. Does it cover this quarter?

That is the sort of question I wanted Faultline to handle. A diligent analyst will look at the reporting period, trace the amendments, check which entity received the waiver and ask whether the conditions attached to it were met. Give the analyst a perfect quotation from the wrong quarter and you have made the review harder. Now the mistake looks well documented.

Our first engineering decision was to work backwards from the moment someone would have to sign off.

## Write the decision down before writing the prompt

We chose procurement for the first build because we could describe a business decision precisely enough to tell when the software got it wrong. Suppose a buyer has contracted with two suppliers. Can the buyer rely on them to ship through different terminals?

We sketched what a reviewer would need on the desk. The purchase order identifies two suppliers. A registry memo might explain why a different company name appears on a later document. An executed change order specifies the route. A separate carrier record confirms where the shipment will go.

The last two documents do different jobs. Procurement can agree to a reroute. Only the dispatch record answers the next question. A system that merges those facts can turn an intention into a reported event.

That distinction shaped the interface. The reviewer needs both paths in view, the wording that connects each step, and a visible gap where a record is missing. A blank space on the backup side can be the most useful part of the screen. It tells someone exactly what to request from the carrier.

![The Faultline review workbench](faultline-workbench.png)

## Why we built the archive ourselves

In a real deal room, an absent document could be sitting in somebody’s inbox. We wanted to know when a file was deliberately absent. So we built an archive generator and kept a separate answer key. That gave us control over the facts a reviewer could reasonably establish from the supplied material.

We put old agreements beside new ones. We gave some companies former names. We made an unsigned proposal more recent than an executed instruction. We added plausible background material that mentions the right supplier and port without establishing a route. Then we shuffled the archive.

Each choice gives us a different diagnostic. If a system picks the latest date, it may accept a draft. If it matches company names literally, it may lose the supplier after a merger. If it treats a policy memo as a receipt, it can complete a chain that should remain open.

Synthetic documents have a weakness of their own. Their regularity can give the answer away. That became a reason to build a second way through the problem.

## Two builds kept us honest

In the Python harness, we used opaque identifiers and short pieces of prose. We could inspect the path from a renamed company to a loading bay and from that bay to a terminal. We also took a large version into the SubQ Playground to see whether Savant could follow those connections across a long prompt.

In parallel, we built a TypeScript workbench with a server that could stream a model response and preserve the output for inspection. This archive looked more like a portfolio of transactions. Its identifiers were easier to follow, which made it a good candidate for a conventional parser.

The two builds answered related questions on different material. We kept the runs separate. A unit test with a mocked response tells us whether our own plumbing works. A completed stream tells us the provider finished. A scored run requires the matching archive and answer key. We learned to save each of those pieces before trying to interpret a failure.

On the regular templates, a carefully written parser could solve the task in milliseconds. I would use that parser wherever the inputs justify it. The more interesting product question is what happens when a new counterparty sends its own forms, naming conventions and exceptions. That still needs testing on unfamiliar documents.

## What long context changed

For the portfolio experiment, we gave SubQ Savant 1.4 the shuffled archive in one request. We withheld the answer key and asked for document identifiers, exact passages and a terminal for each supported route. The model could see the early agreement and its later replacement together, even when neither looked like the most obvious search result for the purchase order.

That gave us a way to separate two engineering questions. Did retrieval leave out a necessary record? If the record was available, did the system use it correctly? We kept a simple keyword retrieval comparison, but a better future comparison would let a search system follow aliases and issue a second query for each corridor.

The verifier then asked narrower questions. Can we locate this passage in the named document? Does it describe the right route? Is there a later instruction with authority to replace it? Do both sides have the evidence the decision requires? We kept portfolio arithmetic in code so a reviewer could reproduce the totals.

A quotation can pass the first check and fail the rest.

## Change one thing and watch the neighbours

We took one proposed change and rewrote it as an executed instruction, leaving the other 468 records alone. Before opening the output, imagine how you would treat the provisional booking attached to that proposal. Does the signature activate it, or must the carrier confirm it again?

The revised instruction and the provisional record left room for disagreement. That exposed a design problem in our own test. We had to distinguish what the generator expected from what an operations reviewer could defend. We also saw that an unchanged terminal could sit beside a changed status. Comparing destinations alone would have missed that.

We added a stricter check after looking at the output. A case with missing confirmation could no longer qualify as ready merely because the model called it resolved. That is a change to the evaluation policy. For the next experiment we would agree the rule with reviewers in advance and reserve unseen cases for the test.

## Where the design travels

The part worth carrying into another industry is the way we define the review. Start with the person accountable for a decision. Ask which records can change it and what must exist before it can be closed.

A **private credit team** could begin with the waiver on that analyst’s desk. A useful output would identify the borrower, covered period and outstanding conditions, with a link to the amendment that settles each point.

For **M&A counsel**, a buyer’s request for a list of outstanding consents requires tracing changes in legal entities. The checklist should distinguish a request sent from consent received. Counsel would decide whether a particular clause is triggered.

A **reinsurance underwriter** might want to know which schedules refer to the same facility after a change of ownership. The underwriter needs the candidate matches and the conflicting addresses before aggregating exposure.

An **infrastructure project director** may have a signed variation and an invoice. Someone still has to find the acceptance record before recommending payment. A **privacy team** faces a similar sequence when a vendor announces a new processor and the contract requires prior approval.

These are candidate applications. Each needs its own definition of authority, its own exceptions and a person responsible for resolving disputed cases. A product team should budget for that work before describing a new industry as supported.

## The first pilot I would run

Give two experienced reviewers a set of closed cases. Ask them to mark the governing document, the missing evidence and the action they would have taken as of the original date. Where they disagree, record why. Those disagreements tell us which rules need a policy owner.

Then split comparable cases between the existing process and a Faultline-assisted review. Rotate reviewers, keep the final decisions hidden and measure time to a defensible answer. Count unsupported clearances separately from unnecessary referrals. A faster process that sends more uncertain cases through for approval would fail my test.

The question I would ask at the end is simple. When the next amendment arrives, can the team tell which decisions need reopening, who needs to act and which document would settle the matter?

[Explore the workbench](https://agentzeta.github.io/faultline/product.html) · [Watch the films](https://agentzeta.github.io/faultline/showcase.html) · [Read the experiment notebook](experiment.md)
