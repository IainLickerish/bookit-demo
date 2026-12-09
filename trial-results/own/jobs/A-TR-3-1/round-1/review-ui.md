PASS

## Summary
- No screenshots were taken, so this is judged from the code. The change is wording only: no markup, classes, layout or components changed, so desktop and phone appearance cannot shift.
- The new wording ("Book a session", "Session" column header, "no upcoming sessions", refusal messages) follows the clinic's words in AGENTS.md and writing.md (sentence case, no em dashes, UK English).
- No "appointment" is left in `src/` or the Acme guide.

## Details
- `src/app/admin/settings/page.tsx`: the paragraph was re-wrapped by the formatter, with no visible effect.
- The refusal `slot_not_found` now reads "That slot does not exist." This is fine; WR-2 allows "slot".
- Remaining "appointment" mentions are in docs/product.md, the README and test names. They are outside what clients or staff see, so this is not a blocker.

## Required
None.

## Optional
- docs/product.md still says "appointments" in several places. It is internal guidance, so this is not a problem for the request, but the owner may want it aligned later.
