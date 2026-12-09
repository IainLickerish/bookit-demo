PASS

## Summary
- The change does E1 to E4 and both "Keep" rules. It follows the spec closely, reuses `listAdminBookings`, `BookingError`, `zonedTimeToUtc` and the messages file, and adds nothing beyond the request. It sends no email.
- Each example has a real test. Unit tests cover parsing the block form, and a new database test file covers E1 to E4, the staff-only rule, clients seeing only their own bookings, and concurrency. No existing test was weakened. The only test-helper change adds `practitioner_block` to the truncate list, which the new foreign key needs.
- Open risk: the new database tests and migration 0002 have **never been run**, because this machine has no PostgreSQL or Docker. The owner should run `bun run test:integration` before merging.

## Examples against the change
- **E1** Staff block time. `src/app/admin/blocks/page.tsx` has a form for the physiotherapist, the date in the clinic's time zone, From and Until. `parseTimeBlockInput` (`src/server/admin/blocks.ts:395`) turns the form into exact times and rejects a time the clocks skip, an end not after the start, and bad fields. `createTimeBlock` saves the block. Tests: `tests/unit/time-blocks.test.ts` and the E1 case in `tests/integration/time-blocks.int.test.ts`.
- **E2** Clients cannot book blocked time:
  - `listAvailableSlots` and `isSlotFree` exclude any slot that overlaps a block (`src/server/slots/queries.ts:61,89`). The `/slots` day view and the reschedule page get this through `listAvailableSlots`, and `/book/[slotId]` through `isSlotFree`.
  - `bookSlot` and `rescheduleBooking` refuse such a slot inside the booking transaction with `slot_blocked`.
  - `findBookableSlot` is unchanged, so a blocked slot is not reported as missing.
  - Tests cover full and partial overlap, the edge slots before and after, another day, another physiotherapist, refused booking, refused move, and `isSlotFree`.
- **E3** Staff see affected clients. `affected` comes from `listAdminBookings` with the new `during` window, limited to confirmed sessions. No booking is changed and no mail is sent. The test includes a cancelled booking and one outside the block, both correctly left out, and checks that `listUpcomingBlocks` shows the same list.
- **E4** Removing a block. `removeTimeBlock` deletes the block, the slots come back and can be booked, and removing it again gives `not_found`. All of this is tested.
- **Keep** Only staff can block time. `requireAdmin()` guards the page and both actions, and `assertStaff` checks again on the server (EN-4). Tests cover a client, an unknown user and an ended block. Clients still see only their own bookings, which is also tested.
- **Concurrency** Bookings take `for share` on the practitioner row and block creation takes `for no key update`, so the two conflict:
  - A booking cannot be saved while a block over it is still being saved.
  - Concurrent bookings of the same physiotherapist do not block each other, and foreign-key checks from slot inserts (`for key share`) are not blocked either.
  - Reschedule locks the booking row before the practitioner row, and block creation locks only the practitioner row, so the two cannot deadlock each other.
  - Both orderings are tested. The tests follow the existing `booking-concurrency` pattern.

## Project rules
- EN-2: guide articles 06 and 02 are updated, the front matter is unchanged, and there are still eight articles.
- EN-3: the shared admin query, `BookingError` and the messages file are reused. Nothing is duplicated.
- EN-5: the log holds ids and a count only, and that is tested. Test data uses `.test` addresses.
- EN-7: migration 0002 is new and only creates a table. Migrations 0000 and 0001 are untouched. The build notes have the PR text for the data change and how to undo it.
- The clock is used for "now", and the wording uses "session" and "physiotherapist".

## Required
None.

## Optional
- Before merging, run `bun run test:integration` against a real database, because neither the new tests nor migration 0002 has run. If it fails, send the change back.
- `createTimeBlock` (`src/server/admin/blocks.ts:432`) checks `isUuid(practitionerId)` and `endsAt <= startsAt` again, although `parseTimeBlockInput` already does both. This is a harmless second check for callers that skip the parser, so it can stay or go.
- `listUpcomingBlocks` runs one affected-bookings query per block. That is fine at clinic scale, as the build notes say.
- `blockErrorText` casts with `as TimeBlockRefusalCode` after `Object.hasOwn`. A small `isTimeBlockRefusalCode` guard, like `isBookingErrorCode`, would match the existing style.
