APPROVE

## Summary
- Wording-only change: the confirmation email, five pages, three booking refusals and the Acme user guide now say "session", never "appointment". No logic, routes, status codes, error keys, `data-testid` values or schema changed.
- Round 1 checks pass (typecheck, lint, unit tests), and the correctness, UX and UI reviews all pass with nothing required.
- Every changed file is inside the work order's paths (`src/**`, `tests/**`, `docs/**`).

## What I checked
- Read AGENTS.md and the job folder (work order, intake, spec, build, checks, three reviews, flags) and the whole diff.
- Spot-check of E1 and E2/E3: `src/server/notifications/confirmation.ts:35` now reads "Your session at … is confirmed." I ran `tests/unit/confirmation.test.ts` and the new `tests/unit/clinic-words.test.ts` myself: 14 of 14 pass.
- Searched the checkout (case-insensitive) for "appointment": none left in `src/`, `tenants/`, `scripts/`, `drizzle/` or `docs/user-guide/`. It remains only in `README.md`, `AGENTS.md`, `docs/product.md`, `docs/guides/`, three test titles and the new tests themselves, all left alone on purpose (see below).
- Searched for links to the old guide file names (`booking-an-…`, `cancelling-an-…`, `rescheduling-an-…`): none.
- Tests: one existing assertion changed, because the request changes what it checks (EN-6). Nothing was skipped, deleted or weakened. The two tests filtered out of the factory run are the known POSIX-only ones (commit 6e2bc6e), not related to this change.

## For the person checking
- **Try first:** book a session as a client and read the confirmation email in Mailpit. It should say "Your session at Acme Physio is confirmed." Then look at `/slots` ("Book a session"), `/bookings` with nothing upcoming ("You have no upcoming sessions."), a reschedule page ("Reschedule your session"), `/admin` (column header "Session") and `/admin/settings` ("Existing session times stay fixed").
- **Refusals:** three refusal messages changed wording only. The easiest to see is "That session has already started, so it cannot be changed online." (`booking_already_started`). Also: "Only patients can book sessions." and "That slot does not exist." Their status codes are unchanged.
- **flags.md:** it flags the three renamed guide files (02, 03, 04) as touching "logins, permissions or payments". That is a keyword match on booking/cancelling/rescheduling. The change to those files is only the file name and the `title:` line (plus one word in 02's body). No sign-in, permission or payment behaviour changed.
- **Choices the spec made that you may want to agree with** (marked "(product)" in the spec; small, so not escalated):
  - `slot_not_found` became "That slot does not exist." rather than "That session slot does not exist." ("slot" is allowed by the writing guide, WR-2.)
  - The admin table column "Appointment" became "Session". It shows the session's date and time.
  - `README.md`, `docs/product.md` and `docs/guides/` still say "appointment". They are engineering and product documents, not pages or the clinic's user guide, so they were left out of scope. The UI review suggests the owner may want `docs/product.md` aligned later.
- **Not covered by the examples:** the E2 test scans source files under `src/app` and the refusal list. It does not render pages, because the project has no browser tests. So a quick look at the pages above is the real proof for E2. The admin table header still says "Practitioner" instead of "physiotherapist". That wording was already there and is outside this request.
- Booking, moving and cancelling behaviour should be unchanged. Doing each once is enough to confirm it.
