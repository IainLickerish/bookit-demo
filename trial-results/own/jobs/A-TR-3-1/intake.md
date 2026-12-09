ACCEPT

## Summary
- Wording-only change: replace "appointment" with "session" in the confirmation email, pages, booking refusals and the user guide.
- All affected files are inside the allowed paths (src, tests, docs); no data or logic change.
- Existing tests assert the old wording and must be updated because the request changes what they check.

RISK: low
SURFACES: ui
PAGES: /slots, /bookings, /bookings/[bookingId]/reschedule, /admin, /admin/settings

## Notes
Project rules (AGENTS.md, docs/guides/writing.md WR-9) already say "session", not "appointment", and the user guide must stay in step (EN-2). Occurrences found in the code (case-insensitive grep):

- Email: `src/server/notifications/confirmation.ts:35` ("Your appointment at ... is confirmed."). Test `tests/unit/confirmation.test.ts:54` asserts this text; update it to "session" (EN-6 permits it, as the request changes the check).
- Pages: `src/app/slots/page.tsx:19` ("Book an appointment"), `src/app/bookings/page.tsx:82` ("no upcoming appointments"), `src/app/bookings/[bookingId]/reschedule/page.tsx:44`, `src/app/admin/page.tsx:88` (column header "Appointment"), `src/app/admin/settings/page.tsx:47` ("Existing appointment times").
- Booking refusals the user sees: `src/server/bookings/errors.ts` lines 4, 8, 36. Reword plainly; for example "That appointment slot does not exist" becomes "That session slot does not exist" or "That slot does not exist" (WR-2 allows "slot").
- Comments only (optional, for consistency): `src/server/bookings/rules.ts:47-48`, `src/server/slots/generate.ts:27`.
- Test names (not user-visible, optional): `booking-rules.test.ts:38`, `slot-generation.test.ts:75`, `time.test.ts:25`. Renaming a title is not weakening a test, but keep the assertions unchanged.
- User guide (`docs/user-guide/acme/`): files 01, 02, 03, 04, 05, 06. Files 02, 03 and 04 have "appointment" in their file names and `title:` front matter. Renaming them needs a check that nothing links to the old names (grep for links first). Titles should change in any case.
- Also check singular/plural and article agreement ("an appointment" becomes "a session", "an" before "session" is wrong). Keep UK English, with no em dashes.
- Out of scope: `docs/product.md`, `README.md`, `AGENTS.md`, `docs/guides/*` and `starterpack-trial/` also contain the word. They are not clinic-user pages (E2/E3 name pages and the user guide), so leave them unless the team says otherwise. `docs/product.md` and the guides mention it only to say "not an appointment".
- Preserve: booking, moving and cancelling behaviour. Do not change status codes, error codes or the keys in `errors.ts`, only the message text. Run typecheck, lint and test:unit.
