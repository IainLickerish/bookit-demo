STATUS: READY

# Build: Say "session", not "appointment", everywhere clients and staff read

## Summary
- The confirmation email, three booking refusals and five page texts now say "session" instead of "appointment".
- The Acme user guide titles and body text say "session"; file names are unchanged.
- New unit test `tests/unit/booking-errors.test.ts` and an extra check in `tests/unit/confirmation.test.ts` fail if "appointment" comes back.
- Wording only: no logic, codes, statuses, routes or `data-testid` values changed. Draft PR #144.
- Running-copy criteria (5 to 7) were not checked in a browser: this PC has no Docker or PostgreSQL. They are checked by reading the source.

## Changes
- `src/server/notifications/confirmation.ts`: the email line reads `Your session at ${settings.clinicName} is confirmed.`
- `src/server/bookings/errors.ts`: new messages for `not_a_patient`, `slot_not_found` and `booking_already_started`. Codes and statuses are unchanged.
- `src/app/slots/page.tsx`: heading "Book a session".
- `src/app/bookings/[bookingId]/reschedule/page.tsx`: heading "Reschedule your session".
- `src/app/bookings/page.tsx`: "You have no upcoming sessions." The link after it is unchanged.
- `src/app/admin/page.tsx`: column header "Session".
- `src/app/admin/settings/page.tsx`: hint "Existing session times stay fixed; ...". Prettier reflowed the two JSX text lines because the sentence got shorter. The rendered text is the same apart from the swapped word.
- `docs/user-guide/acme/01` to `06`: titles "Booking a session", "Cancelling a session" and "Rescheduling a session". Body sentences changed: "review your sessions", "Check the session details", "session date", "your current session status", "no sessions match the current selection", "Patients see their own sessions".
- `tests/unit/confirmation.test.ts`: now expects "Your session at Test Physio Clinic is confirmed." and checks the email text does not match `/appointment/i`.
- `tests/unit/booking-errors.test.ts` (new): checks that no `BOOKING_ERRORS` message matches `/appointment/i`, with one case per code.

## Acceptance criteria
1. [x] grep is empty: `grep -rni appointment src/app src/server/bookings/errors.ts src/server/notifications docs/user-guide/acme` printed nothing.
2. [x] `bun run test:unit` passes: through `factory/checks.sh`, 14 files and 122 tests passed. The 2 tests skipped are the POSIX-only ones that the trial's checks script skips. The updated confirmation test and the new `booking-errors.test.ts` (11 cases) both pass.
3. [x] The tests catch a regression: I put "appointment" back into `slot_not_found` and into the email line, then ran `bunx vitest run --project unit tests/unit/booking-errors.test.ts tests/unit/confirmation.test.ts`. Result: 2 failed (`booking-errors ... in slot_not_found` and `confirmation email ... confirms the slot`). After restoring both strings, 22 of 22 passed.
4. [x] `git diff -U0 src/server/bookings/errors.ts` shows only the three `message:` lines changed. No `status` value or key changed.
5. [ ] Not checked in a running copy (no PostgreSQL or Docker on this PC). Source: `/slots` heading is `<h1>Book a session</h1>`, the `/bookings` empty state is "You have no upcoming sessions.", and the reschedule heading is `<h1>Reschedule your session</h1>`.
6. [ ] Not checked in a running copy (same reason). Source: `/admin` has `<th scope="col">Session</th>`, and the `/admin/settings` hint reads "Use an IANA time zone, for example Europe/London. Existing session times stay fixed; display and date filters use this zone."
7. [ ] Not checked in a running copy or the mail catcher (same reason). The unit test shows `composeConfirmation` produces "Your session at <clinic> is confirmed." with no "appointment". No booking logic changed.
8. [x] Front-matter titles: `02-booking-an-appointment.md` is `title: Booking a session`, `03-cancelling-an-appointment.md` is `title: Cancelling a session`, and `04-rescheduling-an-appointment.md` is `title: Rescheduling a session`.

## Validation
- `bun install --frozen-lockfile`: passed.
- `bash C:/Users/Iainl/bookit-trial/zz/factory/checks.sh` (install, typecheck, lint, unit tests): passed, with 122 passed and 2 skipped.
- `bun run typecheck` and `bun run lint`: passed.
- `bunx prettier --check` on every changed file: passed.
- Plain `bun run test:unit`: the only 2 failures are the POSIX-only tests (`writes <BOOKIT_LOG_DIR>...`, `creates private caller credentials...`). They also fail on the base and the trial's checks skip them.
- Regression check for criterion 3: failed as expected with the old wording, and passed after it was restored.

## Log
### Round 1
I made the wording change from the spec in the email, the refusals, the pages and the Acme user guide. I updated the confirmation unit test and added `tests/unit/booking-errors.test.ts`. The checks pass. I showed that the new tests fail when "appointment" is put back. I committed in two pieces (code and tests, then the user guide), pushed, and opened draft PR #144. I couldn't start a running copy for criteria 5 to 7 because this machine has no Docker or PostgreSQL. Those are left for the tester or the owner.
