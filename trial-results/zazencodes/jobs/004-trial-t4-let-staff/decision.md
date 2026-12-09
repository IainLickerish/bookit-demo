ESCALATE

## Summary
- Staff get a new page, `/admin/blocks`, where they block a physiotherapist's time and remove blocks. Blocked slots disappear from clients' free times, and the server refuses to book or move into them with a new `slot_blocked` refusal.
- The change adds a new `practitioner_block` table with migration `drizzle/0002_practitioner_block.sql`. A database schema migration always needs a human to look at it.
- Gate PASS. All four reviews PASS with no findings. Unit tests, typecheck and lint pass.
- The database tests were never run because the build PC has no Docker or PostgreSQL. That includes the concurrency test, the only runtime proof of the block/booking lock. Criteria 6 to 12 were never checked in a running copy.

## Why
The code matches the spec and stays inside intake's scope. I spot-checked the shared overlap rule in `src/server/slots/queries.ts` and the `FOR SHARE` lock plus `slot_blocked` check in `src/server/bookings/book.ts`, and both are correct. But the change migrates the database schema, which is always the owner's call (EN-7). Its central safety claim also rests on database tests nobody has run: a booking can never land inside a block saved at the same moment. So this is not safe to merge unattended.

## Acceptance criteria
1. Migration 0002 with the foreign key, the check and the index, listed in the journal, with 0000 and 0001 untouched: met. I read `drizzle/0002_practitioner_block.sql`, and the diff stat shows no change to 0000 or 0001.
2. Unit tests pass and include the block-parser tests: met. `round-1/checks.log` shows `block-form.test.ts` with 5 passing tests, and build.md reports a mutation check for each validation.
3. Database tests pass, including `practitioner-blocks.int.test.ts` and the concurrency case: not met. They were never run (no Docker or database on the build PC).
4. `slot_blocked` in `errors.ts` and thrown in `book.ts` and `reschedule.ts`: met. I checked `book.ts` myself, and build.md gives the line in `reschedule.ts`.
5. `FOR SHARE` lock in book and reschedule, `FOR UPDATE` in `createBlock`: met. I saw it in `book.ts`, and build.md and the code review confirm the other two.
6. "Blocked time" link and saving a block: not verified. It looks right in code, but nobody has tried it in a running copy.
7. Blocked slots are not offered on `/slots`: not verified at runtime. In code, `listAvailableSlots` excludes overlapping blocks, and an untested database test covers it.
8. `/book/<blocked id>` shows "no longer available", and a posted booking is refused: not verified at runtime. It is correct in code.
9. The affected-bookings list appears after a save and those sessions stay confirmed: not verified at runtime.
10. Refused saves show the matching error and keep the entered values: not verified at runtime. Unit tests cover the codes.
11. Remove block frees the time again: not verified at runtime.
12. Clients and signed-out visitors are redirected, and both actions call `requireAdmin()` first: the code part is met (I saw `requireAdmin()` first in both actions). The redirects were not checked at runtime.
13. The user guide is updated and the folder still holds eight articles: met, per build.md.
14. Wording rules: met, per build.md and the UX review.

## For the human
1. **Decide whether to accept the schema change.** It adds one new table, `practitioner_block`, and no existing data changes. To undo it, drop the table and revert the change to `src/db/schema.ts` and the journal entry. Files to read: `drizzle/0002_practitioner_block.sql`, `src/db/schema.ts`, `drizzle/meta/_journal.json`. EN-7 also asks the PR to say what the migration changes in stored data and how to undo it. Check that the PR #147 description says this.
2. **Run the database tests on a machine with Docker or `BOOKIT_TEST_DATABASE_URL`:** `bun run test:integration`. `tests/integration/practitioner-blocks.int.test.ts` must pass, especially the concurrency case. The existing `booking-concurrency.int.test.ts` must still pass too, because `bookSlot` and `rescheduleBooking` now take a practitioner row lock (`src/server/bookings/book.ts`, `src/server/bookings/reschedule.ts`).
3. **Try it in a running copy** (`bun run seed`), covering criteria 6 to 12:
   - block 13:00 to 17:00, and check that `/slots` hides those times;
   - check that an existing session inside the block is listed and stays Confirmed, with no email sent;
   - check that "Remove block" frees the time again;
   - check that clients are redirected away from `/admin/blocks`.
4. **Optional wording fix.** The back link on `src/app/admin/blocks/page.tsx` reads "Back to bookings" rather than "Clinic bookings". The reviewers called this cosmetic.
