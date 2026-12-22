# Faultline Review · Confluence demo

Use two published pages, one decision per page. Paste each FL line as its own plain paragraph (Enter, not Shift+Enter). Insert /Faultline Review. Publish, choose Custom, set Required records to `agreement, amendment, sign-off` and the review date to 19 December 2026. Click Import published page. Reselect settings after a reload. Switching workflow resets the sample rows.

## A · Approved policy waiver | North Quay Logistics

Procurement approved a temporary second-carrier waiver for the winter delivery window. The executed agreement and amendment took effect on 1 December 2026. Legal sign-off — M. Ellis.

FL|agreement|NQ-AGR-41|2026-12-01|2027-01-31|verified

FL|amendment|NQ-AMD-02|2026-12-01|2027-01-31|verified

FL|sign-off|NQ-LEGAL-19|2026-12-01|2027-01-31|verified

## B · Drifted review | East Wharf Freight

The team still cites amendment 01. Amendment 02 withdrew the exception on 14 December. Replacement 03 is DRAFT.

Legal sign-off: __________

FL|agreement|EW-AGR-72|2026-12-01|2027-01-31|verified

FL|amendment|EW-AMD-01|2026-12-01|2027-01-31|verified

FL|amendment|EW-AMD-02|2026-12-14|2027-01-31|withdrawn

FL|amendment|EW-AMD-03|2026-12-18|2027-01-31|draft

## Three steps on camera

1. Import A. All three checks are current. Show **Ready for human review**.
2. In the macro change only the final sign-off status from `verified` to `draft`. Click Check evidence. Show **Hold** and **sign-off · missing**.
3. Restore `verified` and check again. Show **Ready for human review**. These edits are temporary. For a persistent edit, change the page paragraph, republish and reimport.

B returns **Hold**, amendment withdrawn (EW-AMD-02) and sign-off missing. The draft is ignored. The blank is represented by an absent sign-off record. Empty pipe fields are invalid.

Source at competition-codegeist, relative to confluence/ — bridge.js lines 10–11 reads paragraph text beginning FL|. static/check.js lines 3–12 validate dates, unique IDs, five fields and lowercase status. Lines 14–20 select the latest effective non-draft and aggregate results. static/ui.js lines 5–12 wire the controls. Prose, signatures and external citations are not verified. All examples are fictional.
