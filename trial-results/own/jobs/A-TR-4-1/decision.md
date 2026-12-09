APPROVE

## Summary
- Staff can block a physiotherapist's time at `/admin/blocks`. Clients can't book or move into any slot that overlaps a block. Sessions already booked in that time are listed for staff and not cancelled, and removing the block frees the time again. This meets E1 to E4 and both "Keep" rules.
- Round 1 checks pass (typecheck, lint and unit tests) and all four reviews pass. Every changed file is inside the allowed paths, and nothing under `.github/` changed.
- **The new database tests and migration 0002 have never been run**, because the build machine had no PostgreSQL or Docker. Run `bun run test:integration` before anything else.

## What I checked
- I read the work order, intake, spec, flags, build notes, checks and the four reviews, then went through the booking, slot and admin parts of `round-1/diff.patch`.
- **Spot-check of E2 (clients can't book blocked time):**
  - The overlap test in `src/server/slots/blocks.ts` is `block.starts_at < slot.ends_at and block.ends_at > slot.starts_at`. That is a correct overlap test, and a slot that touches a block only at its edge stays bookable.
  - The same rule is used in `listAvailableSlots`, in `isSlotFree` (through `not(slotIsBlocked)`) and in `assertSlotNotBlocked`.
  - `assertSlotNotBlocked` runs in the booking transaction in both `bookSlot` and `rescheduleBooking`, right after `assertSlotBookable`.
- **Spot-check of concurrency:**
  - A booking takes `for share` on the practitioner row before it reads the blocks. `createTimeBlock` takes `for no key update` on the same row (`src/server/admin/blocks.ts:87`).
  - So a booking waits for a block being created, then sees it once it is saved. A block created after a booking sees that booking in its affected list. The logic holds up.
- **Spot-check of E3:** the affected list comes from `listAdminBookings` filtered to confirmed sessions with the new overlap window. No booking is changed and no email is sent.
- **Migration 0002** only creates a new table, with a check that the end comes after the start, a foreign key and an index. Existing data is untouched. To undo it, drop the `practitioner_block` table and remove the 0002 journal entry.

## For the person checking
1. **Run `bun run test:integration` first.** The new file `tests/integration/time-blocks.int.test.ts`, which covers E1 to E4, the staff-only rule and concurrency, has never run, and neither has migration 0002. If either fails, send the change back.
2. **flags.md** has one entry: this change alters the database (a new migration 0002, its snapshot and the journal). It was needed because blocks must be stored somewhere. The change only adds a table, and the previous version of the app still works with it.
3. Then try it in a running copy:
   - As staff, open `/admin`, then **Blocked time**, and block Pat Physio for part of a day that has bookings. You should see the affected clients listed, and their sessions should still be confirmed.
   - As a client, check that `/slots` no longer offers that time. Booking it directly, or moving a session into it, should be refused with "that time is no longer available".
   - Remove the block and check the time can be booked again.
   - As a client, try `/admin/blocks`. You should be refused.
4. **Decisions the spec made that the examples don't settle** (marked "(product)"). They look reasonable, but the team may want to confirm them:
   - Any slot that overlaps a block, even partly, counts as blocked.
   - A block covers a single date. A whole day is 00:00 to 23:59, and an absence of several days needs one block per day.
   - Staff can't create a block that has already ended. Blocks that have ended drop off the list, and removed blocks are deleted, not kept as history.
   - The client's refusal doesn't say the physiotherapist is away.
5. **Not covered by the examples:**
   - BookIt emails no one (by design). The affected list shows only the client's name and session time, with no phone number or email, so staff will need to look up contact details elsewhere. Two reviewers suggested adding a contact detail. That would be a follow-up request, not part of this one.
   - "Remove block" has no confirmation step.
   - There are no screenshots, so the UI and UX reviews were done from the code alone.
