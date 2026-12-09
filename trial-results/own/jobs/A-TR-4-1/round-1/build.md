READY

## Summary
- Staff can block a physiotherapist's time at `/admin/blocks` (new `practitioner_block` table, migration 0002). Each block lists the confirmed sessions already inside it, without cancelling them, and has a **Remove block** button.
- Booking and rescheduling skip and refuse (`slot_blocked`) any slot that overlaps a block. The check runs in the booking transaction under a share lock on the practitioner row; creating a block takes `for no key update`, so a booking and a new block made at the same time cannot both get through.
- Typecheck, lint and unit tests pass (the factory's command, with the two known Windows-only skips). **The new database tests were written and typecheck, but I could not run them here: this machine has no PostgreSQL or Docker.**

## What changed
Data
- `src/db/schema.ts`: `practitionerBlocks` table plus the `PractitionerBlockRow` type, exactly as the spec gives them.
- `drizzle/0002_practitioner_block.sql` (generated with `bun run db:generate`), with `meta/0002_snapshot.json` and a journal entry. I read the SQL: it has only CREATE TABLE, the check, the FK and the index. Migrations 0000 and 0001 are untouched.
- For the PR: "Adds an empty table `practitioner_block`; existing bookings, slots and users are untouched. Undo: `DROP TABLE practitioner_block;` and remove the 0002 journal entry."

Booking side
- New `src/server/slots/blocks.ts`: `slotIsBlocked` (an SQL `exists` that tests for overlap) and `assertSlotNotBlocked(tx, slot)`, which takes a share lock on the practitioner row and then throws `BookingError('slot_blocked')`.
- `src/server/slots/queries.ts`: `listAvailableSlots` and `isSlotFree` exclude blocked slots. `findBookableSlot` is unchanged.
- `src/server/bookings/errors.ts`: new `slot_blocked` (409), "Sorry, that time is no longer available. Please choose another."
- `src/server/bookings/book.ts` and `reschedule.ts`: call `assertSlotNotBlocked` right after `assertSlotBookable`, in the same transaction.

Staff side
- `src/server/admin/bookings.ts`: `listAdminBookings` takes an optional `during` window and keeps slots that overlap it. Existing callers are unchanged.
- New `src/server/admin/blocks.ts`:
  - `TimeBlockError` and `timeBlockFormInput` (Zod).
  - `parseTimeBlockInput`, which uses `zonedTimeToUtc` and returns null for a clock-change gap or when the end is not after the start.
  - `createTimeBlock`: server-side admin check, `ended` check, `for no key update` lock, insert, affected list, then log `admin.block_created` with ids and a count only.
  - `removeTimeBlock` (admin check, `not_found`, logs `admin.block_removed`) and `listUpcomingBlocks`.
- New `src/app/admin/blocks/actions.ts` and `page.tsx`: the form, the list, the affected sessions and remove, with the testids from the spec. `src/app/admin/page.tsx` gets a "Blocked time" link (`admin-blocks-link`).
- `src/app/messages.ts`: three notices, plus `BLOCK_ERRORS` and `blockErrorText`.

Tests and docs
- `tests/helpers/database.ts`: `emptyDatabase` also truncates `practitioner_block`. This is needed because the FK would otherwise make the `practitioner` truncate fail. No test assertions changed.
- New `tests/unit/time-blocks.test.ts` and `tests/integration/time-blocks.int.test.ts`.
- `docs/user-guide/acme/06-viewing-bookings.md` gets a new section, "Blocking a physiotherapist's time". `02-booking-an-appointment.md` gets one sentence. Front matter is unchanged and there are still eight articles.

## How each example is covered
- **E1** (unit): summer and winter forms become the right UTC instants. Bad inputs return null: end equal to or before start, 2026-02-30, a malformed date, 25:00, an empty time, a non-uuid physiotherapist, an extra field, and the spring-forward gap. A block on the day the clocks go back is accepted.
- **E1** (database): the row is saved with the right instants. `listUpcomingBlocks` returns it with "Pat Physio". The `admin.block_created` log has `affected_count`, and no patient name or email.
- **E2** (database):
  - Slots inside 10:30 to 12:00 are hidden. 09:45 (which ends at 10:30) and 12:00 remain, and another day is unaffected.
  - A partial 13:20 to 13:30 block hides the 12:45 slot.
  - `bookSlot` is refused with `slot_blocked`, no booking row is saved and no email is sent.
  - `rescheduleBooking` is refused and the booking stays on its old slot.
  - `isSlotFree` is false for a blocked slot.
  - A block of another physiotherapist does not affect the slot.
- **E3** (database): two confirmed sessions inside the block (one cancelled, one outside) give exactly those two in `affected`, with names and times. All of them stay confirmed, no new email is sent, and `listUpcomingBlocks` shows the same list.
- **E4** (database): after removal the slots reappear, `bookSlot` succeeds, and the list is empty. Removing again, or with a bad id, gives `not_found`.
- **Keep: staff only.** A client creating or removing a block gets `not_staff`, and nothing is saved or removed. An unknown actor also gets `not_staff`, an ended block gets `ended`, and an unknown physiotherapist gets `invalid`. The page and actions also call `requireAdmin()`.
- **Keep: clients see only their own bookings.** Another client's booking list is unchanged by a block over patient1's session.
- **Concurrency:**
  - A raw transaction holding `for no key update` plus a block insert leaves `bookSlot` waiting. After commit, the booking is refused with `slot_blocked`.
  - When `createTimeBlock` and `bookSlot` run in parallel, either the booking is refused, or it is confirmed and listed in `affected`.

## Checks run
- `bun install --frozen-lockfile`: passed.
- `bun run typecheck`: passed. `bun run lint`: passed.
- `bun run test:unit` with the factory's `-t` filter: 124 passed and 2 skipped. Without the filter, only the two known Windows-only tests fail, as before this change.
- `prettier --check` on src, tests, docs and drizzle: clean.
- `bun run format` also rewrote 13 existing `starterpack-trial/` files, which are outside the allowed paths, so I reverted them.
- **Not run:** `bun run test:integration`. `BOOKIT_TEST_DATABASE_URL` is unset, Docker is not installed and nothing is listening on port 5432. The new database test file typechecks and lints. Someone needs to run it against a database before this is trusted.

## Notes for review and the PR
- "Inside a blocked time" means any slot that overlaps the block, even partly.
- Affected clients are not emailed, and clients are told only "that time is no longer available".
- `listUpcomingBlocks` runs one affected-bookings query per upcoming block. That is fine at clinic scale.
