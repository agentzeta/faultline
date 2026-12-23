# Faultline Review for Confluence

**Can you still rely on yesterday’s approval?**

A page can still say “Approved” after a contract expires or someone withdraws a waiver. Faultline Review checks the dated records your team adds to a Confluence Cloud page against the date you plan to act.

The result is **Hold** or **Ready for human review**. A person makes the final decision.

## See Faultline Review in action

**[Open the full showcase ↗](https://agentzeta.github.io/faultline/product-assets/confluence/showcase.html)**

**[Watch Pip’s product demo](https://youtu.be/Obs7yttZuXw)** · 1 min 33 sec

See why a missing legal sign-off puts a review on **Hold**. Then follow Pip back to an earlier date to see which amendment applied. The demo uses the local macro interface with simulated page responses.

[![Watch Pip review two waivers](product-assets/confluence/media/cover.jpg)](https://youtu.be/Obs7yttZuXw)

- **[Faultline storyboard walkthrough](https://youtu.be/WvpedGaE-uw)** · Follow a review step by step.
- **[Confluence Cloud publishing walkthrough](https://www.youtube.com/watch?v=no0rUV6YVss)** · See where Faultline Review fits on a Confluence page.
- **[Interactive workbench](https://faultline-review-studio.ai.studio/)** · Change a record or review date and check the result yourself. No Confluence account needed.

[Showcase](https://agentzeta.github.io/faultline/product-assets/confluence/showcase.html) · [Workbench](https://agentzeta.github.io/faultline/product-assets/confluence/product.html) · [Screening room](https://agentzeta.github.io/faultline/product-assets/confluence/screening.html) · [Use cases](https://agentzeta.github.io/faultline/product-assets/confluence/marketing.html) · [Investor brief](https://agentzeta.github.io/faultline/product-assets/confluence/investors.html) · [Pitch deck](https://agentzeta.github.io/faultline/product-assets/confluence/pitch.html)

## What a reviewer can check

| Team | Question | Follow-up |
| --- | --- | --- |
| Procurement | Is dispatch confirmed? | Ask the carrier for a final record if only a draft exists. |
| Legal | Does the exception still apply? | Inspect the withdrawal that replaced the original amendment. |
| Finance | Was the mandate current on the payment date? | Request a renewal if it had expired. |
| Research | Is the correction review complete? | Find the missing review before circulating the report. |

## What Forge does

Forge is Atlassian’s platform for extending products such as Confluence Cloud. Faultline is a Custom UI macro. When the viewer imports a published page, Forge Bridge supplies the page context and requests its storage body through Confluence REST API v2 under the viewer’s permissions. The macro requests read:page:confluence. JavaScript checks structured paragraphs in the browser. The user supplies verification statuses. There is no model call, external backend or shared results database.

## Try it on a test site

1. A site administrator opens the supplied installation link, selects the Confluence Cloud test site and reviews the read permission. No API keys or extra integrations are needed.
2. Create a blank page with one case. Paste each line below as its own plain paragraph, outside a code block. Insert /Faultline Review and publish.

FL|agreement|AGR1|2026-01-01|2027-01-01|verified

FL|dispatch|DSP1|2026-01-01|2027-01-01|draft

3. In page view select Procurement, set 19 December 2026 and choose **Import published page**. Expect **Hold** and a missing dispatch.
4. On the page change draft to verified. Publish, reload, select the workflow and date again and reimport. Expect **Ready for human review**.
5. Add the following separate paragraph, republish and reimport. Expect **Hold** with conflicting dates and both dispatch IDs.

FL|dispatch|DSP2|2026-01-01|2027-01-01|verified

[Explore two more waiver cases](https://github.com/agentzeta/faultline/blob/competition-codegeist/confluence/docs/DEMO_FIXTURES.md)

## Reading a result

Each record contains a type, unique ID, effective date, last valid date and lowercase status. Use ISO calendar dates. The latest effective non-draft record of each required type counts. Ties require review. A withdrawal or expiry does not revive an older record.

Inputs are temporary. Changing workflow loads sample data. Import again after publishing edits and check that the expected records appear. Save review downloads a local JSON file where permitted. Use only fictional data on a dedicated test page.

The macro cannot authenticate a signature, detect an amendment absent from the page, or approve a transaction. A person makes the decision.

[Privacy](https://github.com/agentzeta/faultline/blob/competition-codegeist/confluence/PRIVACY.md) · [Evaluation terms](https://github.com/agentzeta/faultline/blob/competition-codegeist/confluence/TERMS.md) · [Support](mailto:frontierstack@proton.me)

[Forge source](https://github.com/agentzeta/faultline/tree/competition-codegeist/confluence)

License MIT + NO CLAUDE MITTNC 1.0
