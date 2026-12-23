# Faultline Review for Confluence Cloud

**Can you still rely on yesterday’s approval?**

A page can still say “Approved” after a contract expires or someone withdraws a waiver. Faultline Review checks the dated records your team adds to a Confluence Cloud page against the date you plan to act.

The result is **Hold** or **Ready for human review**. A person makes the final decision.

## See Faultline Review in action

**[Watch Pip’s product demo](https://youtu.be/Obs7yttZuXw)** · 1 min 33 sec

See why a missing legal sign-off puts a review on **Hold**. Then follow Pip back to an earlier date to see which amendment applied. The demo uses the local macro interface with simulated page responses.

[![Watch Pip review two waivers](../product-assets/confluence/media/cover.jpg)](https://youtu.be/Obs7yttZuXw)

- **[Faultline storyboard walkthrough](https://youtu.be/WvpedGaE-uw)** · Follow a review step by step.
- **[Confluence Cloud publishing walkthrough](https://www.youtube.com/watch?v=no0rUV6YVss)** · See where Faultline Review fits on a Confluence page.
- **[Interactive studio](https://faultline-review-studio.ai.studio/)** · Change a record or review date and check the result yourself. No Confluence account needed.

### [Explore the Faultline Review showcase](https://agentzeta.github.io/faultline/product-assets/confluence/showcase.html)

| Open the live page | What you can do |
| --- | --- |
| [Product overview](https://agentzeta.github.io/faultline/product-assets/confluence/index.html) | Follow a decision through an amendment and a withdrawal. |
| [Interactive workbench](https://agentzeta.github.io/faultline/product-assets/confluence/product.html) | Change a record and run one of five example checks. |
| [Screening room](https://agentzeta.github.io/faultline/product-assets/confluence/screening.html) | Play the captioned Pip demo or choose another walkthrough. |
| [Business use cases](https://agentzeta.github.io/faultline/product-assets/confluence/marketing.html) | Explore decisions in finance, software, research and operations. |
| [Investor brief](https://agentzeta.github.io/faultline/product-assets/confluence/investors.html) | Read the adoption case and pilot plan. |
| [Pitch deck](https://agentzeta.github.io/faultline/product-assets/confluence/pitch.html) | Present the slides or print a copy. |
| [Faultline Review on Devpost](https://devpost.com/software/faultline-review) | Read the Codegeist project story and see the gallery. |

## Install on Confluence Cloud

- **App ID:** `84625a4b-3f07-4bf1-9597-f51da64c91aa`
- **Production Forge install link (Confluence Cloud):** [Install Faultline Review](https://developer.atlassian.com/console/install/84625a4b-3f07-4bf1-9597-f51da64c91aa?signature=AYABeG%2BmLNBzJBgPmcNFsU%2F9DPMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBBM5xx7OeiEDl4q0KBqGSAQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMA8XlJbrUDFz5NF6wIBEIA7uEmc%2F8kR%2FBbkmboy%2BUT22gJDEB98p3NzmnQeVRVUjO9mUYAOMyTgZkpZDpdcZwT8Tp4%2B%2F9RUVXsHTOAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGhkWQS7z2rLUUTVgcT%2B31jAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMlQrUg%2BPQ53SJ5OS5AgEQgDuLxzlGHXg5t%2BJGEn4k%2Bnl%2BIrnQwanxSm0KHcoBruvZhSKjuH1Sog3QykO%2BLW%2BGCsFJimeKP5Oz9JoStQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAb5rkczE3p1uR5tDggzFOIAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAx3tgWcF%2FDHNHLhv0MCARCAO1yfBf3eLQleN%2BuI3KJFTIXqLxgPakSDGuoRIsSp6fqIe6K9gU2YhntK2Spjh2hYP7njQvUdzkqu2vyrAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIh1DtZ%2BuIEToa3A2avCfH7%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIy22WMGx6ZSp%2FA0jv6jjiPXZBo9zrcNeoG5sW9MTqaY0OX20raEMc8peh%2F2N7%2F4GmljxHORXuHLKyo6EgjqPI7FZg%3D&product=confluence)

## How it works (architecture in 3 lines)

1. **Confluence macro (`manifest.yml`):** Registers a Custom UI macro named **Faultline Review** (`faultline-review`) with a single scope: `read:page:confluence`.
2. **Page import (`bridge.js` → `static/forge.js`):** On click, `@forge/bridge` gets the current page ID and fetches `/wiki/api/v2/pages/{id}?body-format=storage` using the **viewer’s own permissions**. It parses `<p>` tags containing lines starting with `FL|`.
3. **Deterministic check (`static/check.js`):** In the browser, each required record type is evaluated for the chosen review date. Drafts and future-dated records are ignored. Among qualifying records, the latest effective date wins; equal dates flag a conflict; expired or withdrawn records return **Hold**.

The checks run without AI calls, an external backend or a shared database of customer content.

## What a reviewer can check

| Team | Question | Follow-up |
| --- | --- | --- |
| Procurement | Is dispatch confirmed? | Ask the carrier for a final record if only a draft exists. |
| Legal | Does the exception still apply? | Inspect the withdrawal that replaced the original amendment. |
| Finance | Was the mandate current on the payment date? | Request a renewal if it had expired. |
| Research | Is the correction review complete? | Find the missing review before circulating the report. |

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


## Record format

Each record sits on its own plain paragraph on a **standard Confluence Page** (not a Live doc) using 5 pipe-separated fields after `FL|`:

```text
FL|<type>|<unique-id>|<effective-date>|<last-valid-date>|<status>
```

Use one paragraph per record. Match the type to a required record, including any hyphens. Give each record a unique ID. Enter dates as YYYY-MM-DD, with the last valid date on or after the effective date. Use lowercase `verified`, `draft` or `withdrawn`.

### Try a policy waiver

On a separate test page, add these three paragraphs, insert the macro and publish.

```text
FL|agreement|NQ-AGR-41|2026-12-01|2027-01-31|verified
FL|amendment|NQ-AMD-02|2026-12-01|2027-01-31|verified
FL|sign-off|NQ-LEGAL-19|2026-12-01|2027-01-31|verified
```

Select **Custom**, choose **19 December 2026**, enter **agreement, amendment, sign-off** and select **Import published page**. Expect **Ready for human review**. In the imported records, change the last `verified` to `draft` and select **Check evidence**. Expect **Hold** for the missing sign-off. Editing the preview leaves the published page unchanged.

## Developer setup

To build and test locally, run the first three commands. The remaining commands deploy the registered app for authorised maintainers. Site administrators can use the installation link above instead.

```bash
cd confluence
npm install
npm run build        # bundles bridge.js -> static/forge.js via esbuild
npm test             # runs 8 deterministic unit tests in check.test.cjs
npx @forge/cli login
npx @forge/cli deploy --environment production
npx @forge/cli install --site <your-site>.atlassian.net --product confluence --environment production
```

## Source files

| Path | Purpose |
| --- | --- |
| `manifest.yml` | Forge Custom UI macro definition, read:page:confluence scope, and registered App ID |
| `bridge.js` | @forge/bridge page reader using Confluence REST API v2 |
| `static/forge.js` | Bundled browser output of bridge.js (built via npm run build) |
| `static/check.js` | Deterministic rule evaluator (assess) |
| `static/ui.js` | Workflow templates, form wiring, and local JSON export |
| `static/index.html / style.css` | Custom UI macro interface |
| `check.test.cjs` | 8 Node.js unit tests covering all verdict paths and validation errors |
| `docs/DEMO_FIXTURES.md` | North Quay & East Wharf fictional walkthrough cases |

## Reading a result

Each record contains a type, unique ID, effective date, last valid date and lowercase status. Use ISO calendar dates. The latest effective non-draft record of each required type counts. Ties require review. A withdrawal or expiry does not revive an older record.

Inputs are temporary. Changing workflow loads sample data. Import again after publishing edits and check that the expected records appear. Save review downloads a local JSON file where permitted. Use only fictional data on a dedicated test page.

The macro cannot authenticate a signature, detect an amendment absent from the page, or approve a transaction. A person makes the decision.

[Privacy](PRIVACY.md) · [Evaluation terms](TERMS.md) · [Support](mailto:frontierstack@proton.me)
