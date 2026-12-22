# Faultline Review for Confluence

**A waiver can say “approved” long after someone withdraws it.** Faultline helps a reviewer identify the record that applies on a chosen date and ask for anything missing.

[Watch Pip on YouTube](https://youtu.be/Obs7yttZuXw) · [Interactive workbench](https://agentzeta.github.io/faultline/product-assets/confluence/product.html) · [Use cases](https://agentzeta.github.io/faultline/product-assets/confluence/marketing.html) · [Screening room](https://agentzeta.github.io/faultline/product-assets/confluence/showcase.html) · [Product pitch](https://agentzeta.github.io/faultline/product-assets/confluence/investor.html)

[![Pip demonstrates a missing legal sign-off in the local interface](../product-assets/confluence/media/cover.jpg)](https://youtu.be/Obs7yttZuXw)

The video shows the local macro interface with simulated page responses. The standalone workbench uses the same decision rules with fictional records.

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

[Explore two more waiver cases](docs/DEMO_FIXTURES.md)

## Reading a result

Each record contains a type, unique ID, effective date, last valid date and lowercase status. Use ISO calendar dates. The latest effective non-draft record of each required type counts. Ties require review. A withdrawal or expiry does not revive an older record.

Inputs are temporary. Changing workflow loads sample data. Import again after publishing edits and check that the expected records appear. Save review downloads a local JSON file where permitted. Use only fictional data on a dedicated test page.

The macro cannot authenticate a signature, detect an amendment absent from the page, or approve a transaction. A person makes the decision.

[Privacy](PRIVACY.md) · [Evaluation terms](TERMS.md) · [Support](mailto:frontierstack@proton.me)


# Faultline Review for Confluence Cloud

**Faultline Review checks whether the records behind a decision on a Confluence page still hold on the date you plan to act.**

Teams often record approvals in Confluence (“Approved”). Days or weeks later, a supporting amendment can expire or be withdrawn while a replacement stays in draft—leaving the page heading outdated. Faultline Review adds a Custom UI macro directly inside a Confluence Cloud page so a reviewer can import the page’s structured `FL|` records, choose a review date, and see whether the evidence supports **Ready for human review** or **Hold**.

A person always makes the final decision. Faultline Review performs **zero AI/LLM calls**, uses **no external backend**, and stores **no database of customer content**.

- **App ID:** `84625a4b-3f07-4bf1-9597-f51da64c91aa`
- **Production Forge install link (Confluence Cloud):** [Install Faultline Review](https://developer.atlassian.com/console/install/84625a4b-3f07-4bf1-9597-f51da64c91aa?signature=AYABeG%2BmLNBzJBgPmcNFsU%2F9DPMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBBM5xx7OeiEDl4q0KBqGSAQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMA8XlJbrUDFz5NF6wIBEIA7uEmc%2F8kR%2FBbkmboy%2BUT22gJDEB98p3NzmnQeVRVUjO9mUYAOMyTgZkpZDpdcZwT8Tp4%2B%2F9RUVXsHTOAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGhkWQS7z2rLUUTVgcT%2B31jAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMlQrUg%2BPQ53SJ5OS5AgEQgDuLxzlGHXg5t%2BJGEn4k%2Bnl%2BIrnQwanxSm0KHcoBruvZhSKjuH1Sog3QykO%2BLW%2BGCsFJimeKP5Oz9JoStQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAb5rkczE3p1uR5tDggzFOIAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAx3tgWcF%2FDHNHLhv0MCARCAO1yfBf3eLQleN%2BuI3KJFTIXqLxgPakSDGuoRIsSp6fqIe6K9gU2YhntK2Spjh2hYP7njQvUdzkqu2vyrAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIh1DtZ%2BuIEToa3A2avCfH7%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIy22WMGx6ZSp%2FA0jv6jjiPXZBo9zrcNeoG5sW9MTqaY0OX20raEMc8peh%2F2N7%2F4GmljxHORXuHLKyo6EgjqPI7FZg%3D&product=confluence)
- **Standalone browser preview (no Confluence site needed):** [Interactive workbench](https://agentzeta.github.io/faultline/product-assets/confluence/product.html)
- **Video demo:** [Watch on YouTube](https://youtu.be/Obs7yttZuXw)

---

## How it works (architecture in 3 lines)

1. **Confluence macro (`manifest.yml`):** Registers a Custom UI macro named **Faultline Review** (`faultline-review`) with a single scope: `read:page:confluence`.
2. **Page import (`bridge.js` → `static/forge.js`):** On click, `@forge/bridge` gets the current page ID and fetches `/wiki/api/v2/pages/{id}?body-format=storage` using the **viewer’s own permissions**. It parses `<p>` tags containing lines starting with `FL|`.
3. **Deterministic check (`static/check.js`):** In the browser, each required record type is evaluated for the chosen review date. Drafts and future-dated records are ignored. Among qualifying records, the latest effective date wins; equal dates flag a conflict; expired or withdrawn records return **Hold**.

---

## Record format

Each record sits on its own plain paragraph on a **standard Confluence Page** (not a Live doc) using 5 pipe-separated fields after `FL|`:

```text
FL|<type>|<unique-id>|<effective-date>|<last-valid-date>|<status>
<type> — e.g. agreement, amendment, sign-off, dispatch, mandate, receipt (exact spelling and hyphens must match Required records).
<unique-id> — unique reference string (duplicates are rejected).
<effective-date> / <last-valid-date> — ISO calendar dates (YYYY-MM-DD); end date must be on or after start date.
<status> — lowercase verified, draft, or withdrawn.
Quick test on Confluence Cloud (3 minutes)
No API keys, external credentials, or setup screens are required.
Install: Sign in as a Confluence Cloud site administrator, open the installation link above, select your Confluence Cloud site from the dropdown to enable Install, review the single read:page:confluence permission, and click Install.
Create a standard Page (click + Create → Page, not a Live doc). Paste each line below as its own plain paragraph (Enter, not Shift+Enter, outside a code block):
Text
FL|agreement|NQ-AGR-41|2026-12-01|2027-01-31|verified
FL|amendment|NQ-AMD-02|2026-12-01|2027-01-31|verified
FL|sign-off|NQ-LEGAL-19|2026-12-01|2027-01-31|verified
Insert the macro: Click the + icon on the editor toolbar, search Faultline, and select Faultline Review.
Publish the page (blue Publish / Update button in the top right).
Run the check:
Workflow: Custom
Review date: 2026-12-19
Required records: agreement, amendment, sign-off (keep the hyphen in sign-off)
Click Import published page → all three NQ- rows load and return Ready for human review with Save review enabled.
Challenge the result: Change only the last verified to draft and click Check evidence → returns Hold (sign-off · missing).
More test fixtures (withdrawn amendment EW-AMD-02, same-day conflict, expired mandate): docs/DEMO_FIXTURES.md.
What the macro does not do
Does not authenticate signatures, read external systems, or detect an amendment nobody wrote on the page.
Does not monitor edits continuously—reimport after publishing page changes.
Does not approve transactions, shipments, or legal waivers.
Holds inputs temporarily in the browser (refreshing resets the form). Use Save review to export a local JSON snapshot.
Build, test, and deploy (developers)
Bash
cd confluence
npm install
npm run build        # bundles bridge.js -> static/forge.js via esbuild
npm test             # runs 8 deterministic unit tests in check.test.cjs
npx @forge/cli login
npx @forge/cli deploy --environment production
npx @forge/cli install --site <your-site>.atlassian.net --product confluence --environment production
(If you also have Foundry installed globally as forge, always invoke Atlassian Forge via npx @forge/cli.)
Files in confluence/
Path	Purpose
manifest.yml	Forge Custom UI macro definition, read:page:confluence scope, and registered App ID
bridge.js	@forge/bridge page reader using Confluence REST API v2
static/forge.js	Bundled browser output of bridge.js (built via npm run build)
static/check.js	Deterministic rule evaluator (assess)
static/ui.js	Workflow templates, form wiring, and local JSON export
static/index.html / style.css	Custom UI macro interface
check.test.cjs	8 Node.js unit tests covering all verdict paths and validation errors
docs/DEMO_FIXTURES.md	North Quay & East Wharf fictional walkthrough cases
PRIVACY.md / TERMS.md	Evaluation privacy policy and terms
Support & privacy contact: frontierstack@proton.me · Use fictional data only on dedicated test pages.








