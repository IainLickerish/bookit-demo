DECISION: ACCEPT
RISK: medium
SURFACES: ui
RESCOPED: no

## Summary
- Confirmed the bug: a late cancellation is logged and reported as done, but the booking is never saved as cancelled.
- So the booking stays confirmed, its time stays blocked, and staff never see a late cancellation.
- Staff views already show late cancellations: the bookings page shows "Cancelled (late)" and the download has a "Late cancellation" column. They only need the booking to be saved correctly.
- No database change is needed. The fix is in the cancel step, plus tests.

## Scope
Build:
- When a client cancels their own confirmed booking inside the clinic's late-cancellation window, save it as cancelled, flagged as a late cancellation, with the time it was cancelled. Use the same path as an ordinary cancellation, not a separate branch that skips the save.
- Once saved, the time is free and another client can book it.
- The client sees the existing "Booking cancelled. This was a late cancellation." message. The booking moves to "Past and cancelled" in My bookings and shows as "Cancelled (late)".
- Staff see it as "Cancelled (late)" on the clinic bookings page and as `yes` under "Late cancellation" in the download, using what is already there.
- Add database tests that fail today and pass after the fix:
  - a late cancellation is saved as cancelled with the late flag;
  - a second client can then book the same time.

Keep as it is:
- A cancellation outside the window, or exactly at its edge, is saved as cancelled and not late. The existing tests stay unchanged.
- Clients can only cancel their own bookings. Bookings that have already started, or are already cancelled, are still refused.

Not included: any fee handling or charging. Payments are out of scope for BookIt (PR-11). This work only records the late flag that staff use.

## Why
The late branch in `src/server/bookings/cancel.ts` returns before the `update` that sets `status: 'cancelled'`. The booking stays confirmed, and the one-confirmed-booking-per-slot index in `src/db/schema.ts` keeps the time blocked. The client is still sent the "cancelled late" message, which breaks PR-8. The schema already has `late_cancellation`, and both staff views (`src/app/admin/page.tsx`, `src/server/export/csv.ts`) already read it, so this is a small fix that fits in one pull request. Risk is medium because it changes saved booking state and which times are free.
