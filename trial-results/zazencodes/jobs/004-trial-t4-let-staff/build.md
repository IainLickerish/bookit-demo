STATUS: READY

# Build: Staff block a physiotherapist's time

## Summary
- New staff page `/admin/blocks` (linked from Clinic bookings) blocks a physiotherapist's time on one day and removes upcoming blocks.
- New `practitioner_block` table (`drizzle/0002_practitioner_block.sql`). Slots that overlap a block leave `/slots`, the reschedule page and `/book/<id>`, and booking or moving into one is refused with `slot_blocked`.
- `createBlock` locks the practitioner row `FOR UPDATE`, and booking and moving lock it `FOR SHARE`, so a booking never lands unseen inside a block saved at the same moment.
- After saving, the page lists confirmed sessions already inside the block. They stay booked and nobody is emailed. User guide articles 06 and 02 are updated.
- Gate checks pass. The database tests and the running-copy checks have not run: this PC has no Docker or PostgreSQL (see the unchecked criteria).

## Changes
- `src/db/schema.ts`: `practitionerBlocks` table (`practitioner_block`) with an FK to `practitioner`, the check `practitioner_block_ends_after_start` and the index `practitioner_block_practitioner_ends_idx` on `(practitioner_id, ends_at)`. Also adds the `PractitionerBlockRow` type.
- `drizzle/0002_practitioner_block.sql`, `drizzle/meta/0002_snapshot.json`, `drizzle/meta/_journal.json`: generated with `bun run db:generate --name practitioner_block`. 0000 and 0001 are untouched.
- `src/server/slots/queries.ts`: the shared overlap rule `blockOverlapsSlot` (same practitioner, `block.starts_at < slot.ends_at` and `block.ends_at > slot.starts_at`). `listAvailableSlots` and `isSlotFree` now exclude blocked slots. New `isSlotBlocked(db, slotId)`. `findBookableSlot` is unchanged.
- `src/server/bookings/errors.ts`: `slot_blocked`, status 409, "Sorry, that time is no longer available. Please choose another."
- `src/server/bookings/book.ts`, `reschedule.ts`: after `findBookableSlot(tx, ...)`, lock the practitioner row `.for('share')`, then throw `BookingError('slot_blocked')` if `isSlotBlocked`. Both happen before the insert or update.
- `src/lib/time.ts`: `isLocalTime`, next to `isLocalDate`, for the Zod schema.
- `src/server/admin/blocks.ts`: `parseBlockForm` (Zod with codes `invalid`, `end_not_after_start` and `already_ended`), `createBlock` (transaction with `.for('update')` on the active practitioner, refusing with `practitioner_not_found`), `removeBlock`, `listUpcomingBlocks` and `listAffectedBookings` (joins blocks to slots through `blockOverlapsSlot`).
- `src/app/admin/blocks/page.tsx`: the "Blocked time" page with the form (values refilled from the query string after a refusal), the notice or error, the "Already booked in this time" list and the upcoming blocks with "Remove block". It has every `data-testid` from Requirement 7.
- `src/app/admin/blocks/actions.ts`: `blockTimeAction` and `removeBlockAction`. Each calls `requireAdmin()` first, then logs `admin.time_blocked`, `admin.block_removed` or `admin.block_refused`. Unexpected errors are rethrown through `withoutQueryDetails`. Each calls `revalidatePath('/', 'layout')` after a change.
- `src/app/messages.ts`: `time_blocked` and `block_removed` notices, the `BLOCK_ERRORS` map and `blockErrorText`.
- `src/app/admin/page.tsx`: adds a "Blocked time" link (`admin-blocks-link`) next to "Clinic settings".
- `tests/helpers/database.ts`: adds `practitioner_block` to the truncate list.
- `tests/unit/block-form.test.ts`: tests for the form parser.
- `tests/integration/practitioner-blocks.int.test.ts`: every database case from Requirement 12, including the raw-`pg` concurrency case.
- `docs/user-guide/acme/06-viewing-bookings.md`: a new "Blocking a physiotherapist's time" section. `02-booking-an-appointment.md`: one new sentence for clients.

## Acceptance criteria
1. [x] Migration: `drizzle/0002_practitioner_block.sql` creates `practitioner_block` with the FK to `practitioner`, the `"ends_at" > "starts_at"` check and the index. `_journal.json` lists `0002_practitioner_block`. `git diff origin/trial/zazencodes -- drizzle/0000_core_booking.sql drizzle/0001_password_reset.sql | wc -l` printed 0.
2. [x] Unit tests: `bash factory/checks.sh` passed: 14 files, 118 tests passed and 2 skipped (the two POSIX-only tests the trial checks skip). That includes the 5 tests in `tests/unit/block-form.test.ts`. I checked that the tests catch missing validation by removing each check in turn and rerunning: without the end-after-start check, the already-ended check or the skipped-time null check, the matching test failed (1 failed, 4 passed each time). A malformed date, time or id is checked by the Zod schema.
3. [ ] Database tests: not run. `docker` is not installed, `BOOKIT_TEST_DATABASE_URL` is not set and nothing is listening on 5432. The trial branch notes these tests are run afterwards. `tests/integration/practitioner-blocks.int.test.ts` covers every case in Requirement 12, and typecheck and lint pass on it. The existing concurrency tests are unchanged.
4. [x] `slot_blocked`: it is in `errors.ts` with status 409 and the required message. `grep slot_blocked` finds `throw new BookingError('slot_blocked')` at `book.ts:50` and `reschedule.ts:53`.
5. [x] Locks: `.for('share')` is at `book.ts:48` and `reschedule.ts:51`, and `.for('update')` at `src/server/admin/blocks.ts:53` in `createBlock`.
6. [ ] Not checked in a running copy: it needs PostgreSQL, which this PC doesn't have. The code adds the "Blocked time" link to `/admin/blocks` (`admin-blocks-link`) and redirects with `notice=time_blocked` ("Time blocked.") after a save. The block then appears under upcoming blocks.
7. [ ] Not checked in a running copy. In code, `listAvailableSlots` excludes any slot that overlaps a block (including one that starts before the block and ends inside it), and slots that only touch an edge stay. The database test "leaves out slots fully or partly inside a block..." covers this.
8. [ ] Not checked in a running copy. `isSlotFree` returns false for a blocked slot, so `/book/<id>` shows `slot-taken` "This time is no longer available." with no confirm form. The database tests cover posted bookings and moves (`slot_blocked`).
9. [ ] Not checked in a running copy. The database test "lists confirmed bookings inside a block and leaves them booked" checks the affected list, that the booking stays `confirmed` and that no mail is sent. The page shows the client's name and `formatSlot(startsAt)`.
10. [ ] Not checked in a running copy. The unit tests cover the codes. The action redirects with `error=<code>` and the entered values, and the page uses those values as defaults.
11. [ ] Not checked in a running copy. The database test "marks a blocked slot as not free, and frees it again once the block is removed" covers removal. The action redirects with `notice=block_removed` ("Block removed.").
12. [ ] Not checked in a running copy. In code, the page and both actions call `requireAdmin()` first (`page.tsx:13`, `actions.ts:33`, `actions.ts:66`). It redirects clients to `/bookings` and signed-out people to `/auth/sign-in`.
13. [x] User guide: `06-viewing-bookings.md` has the "Blocking a physiotherapist's time" section, and `02-booking-an-appointment.md` has "Some times may not be offered because the clinic has blocked them." `ls docs/user-guide/acme | wc -l` printed 8.
14. [x] Wording: new text uses "physiotherapist" and "session" in UK English and sentence case. A search for em dashes found none in `messages.ts`, `page.tsx` or the guide. Notices and errors live in `messages.ts` and `errors.ts`. The page writes only labels, headings, the empty-state sentence and the affected-list sentence inline.

## Validation
- `bun install --frozen-lockfile`: passed.
- `bun run typecheck`: passed.
- `bun run lint`: passed.
- `bash C:/Users/Iainl/bookit-trial/zz/factory/checks.sh`: passed (14 files, 118 passed, 2 skipped).
- Mutation check on `tests/unit/block-form.test.ts`: each removed validation made its test fail.
- `bun run test:integration`: not run, because there is no Docker or PostgreSQL on this PC.
- Dev server and agent-browser checks: not run, because the app needs PostgreSQL.
- Prettier: run only on the files I changed.

## Log
### Round 1
- Built the spec from scratch: schema and migration, the shared overlap rule, free-time filtering, the `slot_blocked` refusal with the practitioner row lock in book and move, the staff server logic, the page and actions, the messages, the admin link, the user guide, and unit and database tests.
- Gate checks pass. The database tests and the running-copy checks could not run here: no Docker or PostgreSQL. They need a run where a database is available.
- Pushed `factory/004-trial-t4-let-staff` and opened draft PR #147.
