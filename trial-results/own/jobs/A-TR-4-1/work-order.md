# Task A-TR-4-1: implement for TR-4

**For:** factory:starterpack (factory) · **Status:** offered · **Reviewer:** not set · **Escalate to:** Iain (founder)

## The request
> When Priya is on a course or off sick we have to phone every client who booked into her empty afternoon. We want to block her time in BookIt so nobody can book it.

**Success looks like:** Staff choose a physiotherapist, a date and a start and end time, and block that time.

## Scope sr-1:e13e20e0f8a5 (ex-1)
- E1: Staff choose a physiotherapist, a date and a start and end time, and block that time.
- E2: Clients can no longer book any slot inside a blocked time.
- E3: When staff block time that already has bookings, BookIt shows them which clients are affected (it does not cancel them).
- E4: Staff can remove a block, and the time becomes bookable again.
- Keep: Clients only see and change their own bookings; only staff can block time.
- Not included: Emailing affected clients.



Limits: paths src/**, tests/**, docs/**, drizzle/**, tenants/**, scripts/**; time box none h
