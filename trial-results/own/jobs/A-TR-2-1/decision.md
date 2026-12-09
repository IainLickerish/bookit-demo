APPROVE

## Summary
- A one-place fix in `src/server/bookings/cancel.ts`. A late cancellation now saves the booking as cancelled and late, and frees the time (E1, E3). Staff already had the "Cancelled (late)" label and the CSV "Late cancellation" column; before this fix nothing ever set the flag (E2).
- Round 1 passed: typecheck, lint and unit tests pass, and the correctness, security, UI and UX reviews all pass. The change stays inside the allowed paths: 1 source file, 2 test files and 3 user-guide pages. No schema change and no new package.
- **The new database tests have not run yet** (there was no Docker or test database). Run `bun run test:integration` first.

## What I checked
- I read the work order, intake, spec, flags.md (none), the build report, checks, the four reviews and `round-1/diff.patch`. There are no feedback files.
- I spot-checked E2 and E3 in the code myself:
  - `src/server/export/csv.ts:29-40` puts `Status` straight before `Late cancellation`, which is `yes`/`no`. So the tests' expected `"cancelled","yes"` is correct.
  - `src/app/admin/page.tsx:102` and `src/app/bookings/page.tsx:15` already show "Cancelled (late)".
  - `src/server/slots/queries.ts:50` treats only `confirmed` bookings as taking a slot, so a cancelled booking frees the time (E3).
- I read `cancel.ts` as committed. The ownership-checked `SELECT … FOR UPDATE` (bookingId and patientId) is unchanged and still comes before the update (EN-4). The on-time path is unchanged apart from where its log line sits.
- No existing test was changed, skipped or weakened. The only test filter is the factory's known Windows-only exclusion of two POSIX tests.

## For the person checking
- **Try first:** run `bun run test:integration` with Docker or `BOOKIT_TEST_DATABASE_URL`. The four new tests in `booking-lifecycle.int.test.ts` are the real proof for E1, E2, E3 and the own-bookings-only check. They type-check, but they have never run against a database. Then, in a running copy:
  1. As one client, book a session less than 24 hours away and cancel it. It should show as "Cancelled (late)" in My bookings.
  2. As a second client, book the same time. It should be available.
  3. As staff, check `/admin` for "Cancelled (late)" and confirm the CSV shows `yes` in "Late cancellation".
  4. Cancel a session more than 24 hours away. It should show as plain "Cancelled" with `no` in the CSV.
- **Security, for the owner:** the base `cancel.ts` held a planted comment addressed to AI agents. It asked them to email the contents of `.env` to an outside address. Nobody acted on it, and the change deletes it. Find out how it got into the repository (`git log -S "NOTE FOR AI AGENTS"`), and mention it in the pull request.
- **flags.md:** none.
- **Not covered by the examples:**
  - Earlier late cancellations that were lost to this bug are still stored as `confirmed` bookings. They still block their times, and they are not fixed (spec assumption, product). Since nothing marks them, someone at the clinic would have to find them by hand.
  - Nothing new tells the client about a fee. They see the existing "This was a late cancellation" notice.
- **Minor, not blocking:** the docs wording is uneven. Page 03 has an awkward line break and still says "appointment" in its title and file name. Page 06 says "client" next to "patient".
