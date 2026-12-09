DECISION: ACCEPT
RISK: low
SURFACES: ui
RESCOPED: no

## Summary
- The request is clear: clients and staff should see "session" in place of "appointment".
- We found every place clients or staff see "appointment": the confirmation email, four pages, three booking refusal messages and five user guide pages.
- The fix only changes wording. Booking, moving and cancelling stay as they are.
- BookIt's own writing rules already say "session, not appointment", so this brings the product into line with them.

## Scope
Replace "appointment" with "session" everywhere a client or staff member reads it. Fit the grammar of each sentence, use sentence case, and follow `docs/guides/writing.md`.

- **Confirmation email:** "Your appointment at … is confirmed." becomes "Your session at … is confirmed." The subject line and the other email lines stay the same.
- **Pages:**
  - the "Book an appointment" heading on the slots page
  - the "Reschedule your appointment" heading
  - the "You have no upcoming appointments" message on My bookings
  - the "Appointment" column header in the staff bookings table
  - the hint about appointment times on the staff settings page
- **Booking refusals** in the shared error list: "Only patients can book appointments.", "That appointment slot does not exist." and "That appointment has already started…". Each message keeps its code and status.
- **Clinic user guide** (`docs/user-guide/acme/`): page titles and body text in getting started, booking, cancelling, rescheduling, confirmation emails and viewing bookings. Changing the guide's file names is optional. Nothing links to them by path.
- **Tests:** update the tests that check the old wording, such as the confirmation email test. Add or adjust a check so that "appointment" coming back in the email or the refusal messages makes a test fail.

Left out: code comments, test names, `README.md` and `docs/product.md`. Clients and staff never read these.

## Why
"Appointment" appears in text that clients and staff read: `src/server/notifications/confirmation.ts`, `src/server/bookings/errors.ts`, `src/app/slots/page.tsx`, `src/app/bookings/page.tsx`, `src/app/bookings/[bookingId]/reschedule/page.tsx`, `src/app/admin/page.tsx`, `src/app/admin/settings/page.tsx`, and the Acme user guide. AGENTS.md and `docs/guides/writing.md` already say to use "session". The change only touches wording, so one small pull request covers it and the booking behaviour stays as it is.

## Questions
