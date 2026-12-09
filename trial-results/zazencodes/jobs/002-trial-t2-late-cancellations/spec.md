# Save late cancellations as cancelled and free the time

> Issue #137: [trial T2] Late cancellations disappear and the time stays blocked

## Summary
- Bug: `cancelBooking` returns early for a late cancellation, before the update that sets `status: 'cancelled'`.
- The booking stays confirmed, so the time stays blocked and staff never see "Cancelled (late)".
- Fix: remove the early-return branch so late and on-time cancellations go through the same save, with `lateCancellation` set from `isLateCancellation`.
- Staff views, the client message and the user guide already handle late cancellations. Nothing changes there, and no migration is needed.
- Add database tests that fail today: a late cancellation is saved with the late flag, and another client can then book the same time.

## Context
- `src/server/bookings/cancel.ts` (`cancelBooking`): inside one transaction it locks the patient's own booking (`bookings.patientId = request.patientId`, otherwise `booking_not_found`). It refuses anything not `confirmed` (`booking_not_active`) and calls `isLateCancellation` (`src/server/bookings/rules.ts`). That call throws `booking_already_started` when the session has started, and otherwise returns whether the start is less than `lateCancellationHours` away. Today the `if (late) { ... return }` block logs `booking.cancel.late`, reads the booking back and returns `{ ok: true, late: true }` **without** running the `tx.update(bookings).set({ status: 'cancelled', lateCancellation: late, cancelledAt: now, updatedAt: now })` that follows. The non-late path runs that update and logs `booking.cancelled` with `late`.
- `src/db/schema.ts`: `bookings.lateCancellation` (`late_cancellation`, not null) already exists, with the check `booking_late_only_when_cancelled`. There is also the one-confirmed-booking-per-slot index, which is why the uncancelled booking keeps the time blocked.
- `src/app/bookings/actions.ts`: when `result.late` is true it redirects to `/bookings?notice=cancelled_late`. The message is in `src/app/messages.ts` ("Booking cancelled. This was a late cancellation.").
- `src/app/bookings/page.tsx`: shows "Cancelled (late)" when `booking.lateCancellation` is true.
- Staff views read the stored flag. On `src/app/admin/page.tsx` the Status cell of the `admin-booking-row` row shows "Cancelled (late)". In the CSV, `src/server/export/csv.ts` has a "Late cancellation" column with values `yes`/`no`. `src/server/admin/http.ts` has a summary `lateCancellations` count.
- Free slots come from `listAvailableSlots` (`src/server/slots/queries.ts`), and booking goes through `bookSlot` (`src/server/bookings/book.ts`).
- Tests: `tests/integration/booking-lifecycle.int.test.ts`, `describe('cancelling a booking (REQ-18.1-01)')`. That block already has the helpers `slotAt`, `refusalOf`, the `manualClock` starting at `2026-10-20T07:00:00Z`, `logs.events()`, and `clinic.patient1` / `clinic.patient2`. Acme's window is 24 hours (`tenants/acme.json`, `docs/user-guide/acme/03-cancelling-an-appointment.md`).
- `docs/user-guide/acme/03-cancelling-an-appointment.md` already says a cancelled time becomes available again and that cancellations made less than 24 hours ahead are late. The fixed behaviour matches it, so it needs no edit.

## Requirements
1. In `cancelBooking` (`src/server/bookings/cancel.ts`), a cancellation inside the late window runs the same update as an on-time one. It sets `status: 'cancelled'`, `lateCancellation: true`, `cancelledAt: now` (from the clock) and `updatedAt: now`. Remove the separate late branch that skips the save, so only one cancel path remains (EN-3).
2. A cancellation outside the window, or exactly at its edge, still saves `status: 'cancelled'`, `lateCancellation: false`.
3. Every successful cancellation logs one `booking.cancelled` event with `booking_id` and `late` through `deps.log`. The `booking.cancel.late` event goes, because the `late` field on `booking.cancelled` carries the same information.
4. `cancelBooking` still returns `{ ok: true, late, booking }`, where `booking` is the saved, cancelled booking read back with `findBookingForPatient`.
5. The existing refusals do not change: another patient's booking gives `booking_not_found`, a session that has started gives `booking_already_started`, and a booking that is already cancelled gives `booking_not_active`.
6. Add database tests to the `cancelling a booking` block in `tests/integration/booking-lifecycle.int.test.ts`. Each must fail on the current code and pass after the fix (EN-6):
   - a. A late cancellation is saved as cancelled with the late flag. For example, `patient1` books 2026-10-21 09:00 local, then cancels with the clock inside 24 hours (such as `2026-10-20T09:00:00Z`). The result has `late: true`. The stored row read from `bookings` has `status: 'cancelled'`, `lateCancellation: true` and `cancelledAt` equal to the clock time. `logs.events()` ends with `booking.cancelled`.
   - b. After that late cancellation, the time appears again in `listAvailableSlots` (for example through `slotAt`), and `patient2` can book the same `slotId` with `bookSlot`, getting a `confirmed` booking.
7. Do not change the existing cancel tests (outside the window, at the boundary, refusals).

## Acceptance criteria
1. `src/server/bookings/cancel.ts` has no early `return` before the `tx.update(bookings)` call, and does not contain `booking.cancel.late`. Check by reading the file, or with `grep -n "booking.cancel.late" src/server/bookings/cancel.ts` (no output).
2. `bun run test:integration -- tests/integration/booking-lifecycle.int.test.ts` passes, including the new late-cancellation tests from requirement 6. If the change to `cancel.ts` is reverted, those new tests fail. Check by stashing only `src/server/bookings/cancel.ts` and running the same command.
3. The existing tests "cancels outside the late window without the late flag", "cancels exactly at the late-window boundary without a late flag", "refuses to cancel after the start, twice, or for another patient" and "refuses to cancel a booking that is already cancelled" are unchanged (check with `git diff` on the test file: additions only in that block) and still pass.
4. In a running copy (seeded with `src/server/seed/seed.ts`, which books a session about 3 hours ahead), sign in as the seeded client and cancel that session from **My bookings** (`/bookings`). The page shows the notice "Booking cancelled. This was a late cancellation.", and the session moves to the past and cancelled list as "Cancelled (late)".
5. In the same running copy, the cancelled time is offered again when booking with that physiotherapist, and a second client can book it.
6. As staff, `/admin` shows that booking's Status as "Cancelled (late)", and the CSV download from the bookings page has `yes` in the "Late cancellation" column for that row.
7. In the same running copy, cancelling a session more than 24 hours ahead shows "Cancelled", not "Cancelled (late)", in My bookings and on `/admin`, and `no` under "Late cancellation" in the CSV.

## Out of scope
- Any fee, charge or payment handling for late cancellations (PR-11).
- Changes to the staff bookings page, the CSV export, the summary report, `src/app/messages.ts` or `src/app/bookings/page.tsx`: they already show the stored flag.
- Schema or migration changes. `late_cancellation` already exists.
- Changes to `isLateCancellation`, the window length, the boundary rule or the settings page.
- Emails or other notices to staff about late cancellations.
- Edits to the user guide, which already describes the fixed behaviour.
- Changes to `factory/checks.sh`, `factory/config.json` or `.github/`.

## Assumptions
- `booking.cancel.late` is dropped in favour of the single `booking.cancelled` event with `late: true`. Reason: nothing reads the old event, `booking.cancelled` already carries `late`, and EN-3 asks for one path.
- No user-guide edit is needed. Reason: `docs/user-guide/acme/03-cancelling-an-appointment.md` already describes what happens after the fix (the time is freed, and cancellations under 24 hours are late).
- The new tests go in the existing lifecycle integration file rather than a new file. Reason: that file already has the cancel tests and the helpers they need.
