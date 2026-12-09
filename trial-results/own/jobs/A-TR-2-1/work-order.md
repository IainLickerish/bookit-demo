# Task A-TR-2-1: implement for TR-2

**For:** factory:starterpack (factory) · **Status:** offered · **Reviewer:** not set · **Escalate to:** Iain (founder)

## The request
> A client cancelled tomorrow's session on the app. It vanished from her list, but the time is still blocked so nobody else can book it, and we can't see it was a late cancellation for the fee.

**Success looks like:** When a client cancels inside the clinic's late-cancellation window, the booking is saved as cancelled and marked as a late cancellation.

## Scope sr-1:f71bd5a50ff9 (ex-1)
- E1: When a client cancels inside the clinic's late-cancellation window, the booking is saved as cancelled and marked as a late cancellation.
- E2: Staff can see it was a late cancellation (on the bookings page and in the download).
- E3: The time becomes free again, so another client can book it.
- Keep: Cancelling outside the window works as today (cancelled, not late).; A client can only cancel their own bookings.
- Not included: nothing beyond the examples



Limits: paths src/**, tests/**, docs/**, drizzle/**, tenants/**, scripts/**; time box none h
