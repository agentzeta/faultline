# Faultline Review for Confluence

Forge Custom UI macro for business teams. Use a published page, one decision per page. A reviewer defines required record types. The macro retrieves the current published page as the viewer and checks dated records against a chosen review date. It cannot validate signatures or authorise an action. No model, backend or external storage required.

## Install from source

Use Node 22 or 24 with npm. Install the Forge CLI with npm install -g @forge/cli. Run forge login with an Atlassian API token, then npm ci, npm test, npm run build, forge register, forge lint, forge deploy and forge install. Choose Confluence on a developer site where you are an admin. Registration supplies app.id. Keep the registered manifest locally. Never reuse a stranger's app ID.

## Judge walkthrough

Install via the developer console distribution link. Add these as separate plain paragraphs to a blank Confluence page. Insert /Faultline Review and publish.

    FL|agreement|AGR1|2026-01-01|2027-01-01|verified
    FL|dispatch|DSP1|2026-01-01|2027-01-01|draft

Choose Procurement and 19 December 2026. Click Import published page. Expect Hold for missing dispatch. Change draft to verified in the page, republish and reload the macro before importing again. Expect Ready for human review. Add another distinct dispatch ID on the same date. Reimport and expect conflicting dates. Save review exports a local JSON if iframe permissions allow. The examples are synthetic. Each template starts with local examples and any switch resets the input. Imports read plain FL| paragraphs only. Compare imported rows with the source before relying on output. This prototype has no shared settings or audit persistence.

## Acceptance

Require correct missing, withdrawn, expired, conflicting and current classifications. Deployment and distribution must be tested on a second site before submitting. No claimed bonus integrations.
