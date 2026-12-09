# Say "session", not "appointment", everywhere clients and staff read

> Issue #138: [trial T3] Clients see "appointment" but the clinic says "session"

## Summary
- Clients and staff should read "session", the clinic's word, and never "appointment".
- The change covers the confirmation email, five page texts, three booking refusals and the Acme user guide.
- This is a wording change only. Booking, moving and cancelling keep working as they do today, and every refusal keeps its code and status.
- New unit checks make a test fail if "appointment" comes back in the email or the refusal messages.

## Context
`AGENTS.md` ("The clinic's words") and `docs/guides/writing.md` ("The clinic's words", WR-9) already say to use "session", not "appointment". These places still show "appointment" to clients or staff:

- Confirmation email: `src/server/notifications/confirmation.ts` line 35, `` `Your appointment at ${settings.clinicName} is confirmed.` `` (built by `composeConfirmation`). It is tested in `tests/unit/confirmation.test.ts` line 54, which expects the old sentence.
- Booking refusals: `src/server/bookings/errors.ts`, `BOOKING_ERRORS`:
  - `not_a_patient` (403): "Only patients can book appointments."
  - `slot_not_found` (404): "That appointment slot does not exist."
  - `booking_already_started` (409): "That appointment has already started, so it cannot be changed online."
  `BookingError` takes its message from this table. `tests/unit/booking-rules.test.ts` checks codes and statuses but not wording.
- Pages:
  - `src/app/slots/page.tsx` line 19: `<h1>Book an appointment</h1>`
  - `src/app/bookings/[bookingId]/reschedule/page.tsx` line 44: `<h1>Reschedule your appointment</h1>`
  - `src/app/bookings/page.tsx` line 82: "You have no upcoming appointments."
  - `src/app/admin/page.tsx` line 88: `<th scope="col">Appointment</th>`
  - `src/app/admin/settings/page.tsx` line 47: "Existing appointment times stay fixed; ..."
- Clinic user guide, `docs/user-guide/acme/`:
  - `01-getting-started.md` line 12 ("review your appointments")
  - `02-booking-an-appointment.md`: front-matter `title: Booking an appointment`, and line 11 ("Check the appointment details")
  - `03-cancelling-an-appointment.md`: front-matter title
  - `04-rescheduling-an-appointment.md`: front-matter title
  - `05-confirmation-emails.md`, lines 11 and 16
  - `06-viewing-bookings.md`, lines 13 and 16

  Nothing in the repo links to these files by path.

Code comments (`src/server/bookings/rules.ts`, `src/server/slots/generate.ts`), test names, `README.md`, `docs/product.md` and `docs/guides/user-experience.md` also say "appointment". Intake left them out.

## Requirements
1. The confirmation email body says "Your session at <clinic name> is confirmed." The subject and all other email lines stay unchanged.
2. The refusal messages in `src/server/bookings/errors.ts` read:
   - `not_a_patient`: "Only patients can book sessions."
   - `slot_not_found`: "That session slot does not exist."
   - `booking_already_started`: "That session has already started, so it cannot be changed online."

   Each keeps its code and status. No other entry changes.
3. The page wording reads:
   - Slots page heading: "Book a session"
   - Reschedule page heading: "Reschedule your session"
   - My bookings empty message: "You have no upcoming sessions." The link that follows it stays as it is.
   - Staff bookings table column header: "Session"
   - Staff settings time zone hint: "Existing session times stay fixed; ..." The rest of the sentence stays unchanged.
4. In `docs/user-guide/acme/`, no front-matter title, heading or body text says "appointment":
   - Titles become "Booking a session", "Cancelling a session" and "Rescheduling a session".
   - Body sentences use "session" or "sessions", with the grammar fixed where needed (for example "Check the session details", "your current session status", "no sessions match the current selection", "Patients see their own sessions").

   The file names stay as they are.
5. In `tests/unit/confirmation.test.ts`, the existing expectation expects "Your session at Test Physio Clinic is confirmed.", and the email text is also checked to not match `/appointment/i`.
6. A new unit test (for example `tests/unit/booking-errors.test.ts`) checks that no `BOOKING_ERRORS` message matches `/appointment/i`. It fails against the current `errors.ts` and passes after the change (EN-6).
7. Booking, rescheduling and cancelling behave exactly as before. No logic, codes, statuses, routes or `data-testid` values change.

## Acceptance criteria
1. Running `grep -rni appointment src/app src/server/bookings/errors.ts src/server/notifications docs/user-guide/acme` from the worktree root prints nothing.
2. `bun run test:unit` passes, including the updated confirmation test and the new refusal-wording test.
3. If "appointment" is put back into any `BOOKING_ERRORS` message, or into the email's confirmation line, `bun run test:unit` fails. Check this by reverting one string locally and running the tests.
4. `src/server/bookings/errors.ts` shows the three new messages from Requirement 2. `git diff` shows that no `status` value or key changed.
5. In a running copy, signed in as a patient:
   - `/slots` shows the heading "Book a session".
   - `/bookings` with no upcoming bookings shows "You have no upcoming sessions."
   - The reschedule page of a booking shows "Reschedule your session".
6. In a running copy, signed in as staff:
   - `/admin` shows a bookings table column headed "Session".
   - `/admin/settings` shows the hint starting "Use an IANA time zone, for example Europe/London. Existing session times stay fixed;".
7. Booking a slot still works and sends a confirmation email. In the local mail catcher, the email body contains "Your session at Acme Physio is confirmed." and no "appointment".
8. The front-matter titles of `docs/user-guide/acme/02-*.md`, `03-*.md` and `04-*.md` are "Booking a session", "Cancelling a session" and "Rescheduling a session".

## Out of scope
- Code comments, test names (for example "refuses to cancel an appointment that has started"), `README.md`, `docs/product.md` and `docs/guides/user-experience.md`. Intake left these out.
- Renaming the user guide files, or any identifiers, routes, database columns or `data-testid` values.
- Changing the email subject or any other wording that does not contain "appointment".
- Changing "doctor" or other terminology.
- Any change to booking, rescheduling or cancelling behaviour.
- Adding new UI tests or a repo-wide lint rule against the word.
- Any change to `factory/checks.sh`, `factory/config.json` or `.github/`.

## Assumptions
- The new wording is "Book a session", "Reschedule your session", "You have no upcoming sessions.", "Session", "Only patients can book sessions.", "That session slot does not exist." and "That session has already started, ...". Each is a like-for-like swap that keeps sentence case and WR rules, and none changes meaning.
- The guide file names stay as they are. Intake made renaming optional, and keeping them is the smaller change.
- The refusal check goes in a new small unit test file rather than extending `booking-rules.test.ts`. That file tests rule outcomes, not wording. Either location is acceptable.
