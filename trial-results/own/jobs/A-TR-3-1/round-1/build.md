READY

## Summary
- Wording only: "appointment" became "session" in the confirmation email, five pages, three booking refusals, two code comments and the Acme user guide (text, titles, and three renamed files).
- One existing assertion changed because the request changes what it checks, plus a new `tests/unit/clinic-words.test.ts`. All four affected tests fail on the old code and pass now.
- typecheck, lint and format pass. In test:unit, 114 of 116 tests pass. The 2 failures are the known POSIX-only tests (commit 6e2bc6e), and they fail the same way on unchanged code.

## Changes
- Email (E1): `src/server/notifications/confirmation.ts`: "Your session at … is confirmed." The subject is unchanged.
- Pages (E2):
  - `src/app/slots/page.tsx`: "Book a session".
  - `src/app/bookings/page.tsx`: "You have no upcoming sessions."
  - `src/app/bookings/[bookingId]/reschedule/page.tsx`: "Reschedule your session".
  - `src/app/admin/page.tsx`: column header "Session".
  - `src/app/admin/settings/page.tsx`: "Existing session times stay fixed". Prettier reflowed this line.
- Refusals (E2): `src/server/bookings/errors.ts`. Only the message text changed; keys and statuses are unchanged.
  - `not_a_patient`: "Only patients can book sessions."
  - `slot_not_found`: "That slot does not exist."
  - `booking_already_started`: "That session has already started, so it cannot be changed online."
- Comments: `src/server/bookings/rules.ts` and `src/server/slots/generate.ts`.
- User guide (E3), in `docs/user-guide/acme/`:
  - Renamed with `git mv`: `02-booking-a-session.md`, `03-cancelling-a-session.md` and `04-rescheduling-a-session.md`. Titles updated, and 02's body updated.
  - Text updated in 01, 05 and 06. 01 line 9 is kept exactly as it was.
  - Front matter format unchanged.
- A search of `src/` and `docs/user-guide/` for "appointment" (case-insensitive) now finds nothing.

## How each example is covered
- E1: `tests/unit/confirmation.test.ts` now expects "Your session at Test Physio Clinic is confirmed." It also checks that neither the email text nor the subject matches /appointment/i.
- E2: `tests/unit/clinic-words.test.ts`:
  - "no page says appointment" scans every .ts/.tsx file under `src/app`.
  - "no booking refusal says appointment" checks every `BOOKING_ERRORS` message.
- E3: the same file, "the user guide says session, not appointment", checks every guide file's name and content.
- Proof: I put the src/docs changes aside and ran these tests on the old code. All 4 failed (3 new, plus the updated confirmation test). With the change in place, they pass.
- Keep: no logic, routes, status codes, error keys, `data-testid` values or schema changed. The existing booking, cancelling and rescheduling tests pass unchanged.

## Checks
- `bun install --frozen-lockfile`, `bun run typecheck`, `bun run lint`: pass.
- `bun run format`: run. It also reformatted files under `starterpack-trial/`, which are out of scope, so I reverted those. Prettier check on src, tests and docs/user-guide: clean.
- `bun run test:unit`: 114 passed, 2 failed.
  - The failures are `tenants.test.ts` "creates private caller credentials…" and `request-id-and-logging.test.ts` "writes <BOOKIT_LOG_DIR>/…".
  - These are the POSIX-only tests that commit 6e2bc6e skips in the factory checks. They fail identically on the unchanged code on this Windows machine.

## Not changed (per spec)
- README, AGENTS.md, docs/product.md, docs/guides, starterpack-trial.
- Test titles that use the word.
