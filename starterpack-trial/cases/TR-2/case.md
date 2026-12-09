# TR-2: Late cancellations disappear and the time stays blocked

*Generated from events.jsonl (version 6). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** In progress · **Work class:** fix
**Decision owner:** Iain (founder)
**Next action:** Deliver a candidate change (owner: factory:starterpack)

## Request
> A client cancelled tomorrow's session on the app. It vanished from her list, but the time is still blocked so nobody else can book it, and we can't see it was a late cancellation for the fee.

Source: trial:T2 · Account: Acme Physio

**Success looks like:** When a client cancels inside the clinic's late-cancellation window, the booking is saved as cancelled and marked as a late cancellation.

## Decisions
- D-1 **fix**: trial (Iain (founder), 2026-12-09)
  - Alternative considered: leave it
  - Success measure: front desk confirms
  - Decided against evidence: none recorded

## Scope
### sr-1:f71bd5a50ff9 (ex-1) (current)
- Example "E1": When a client cancels inside the clinic's late-cancellation window, the booking is saved as cancelled and marked as a late cancellation.
- Example "E2": Staff can see it was a late cancellation (on the bookings page and in the download).
- Example "E3": The time becomes free again, so another client can book it.
- Keep: Cancelling outside the window works as today (cancelled, not late).; A client can only cancel their own bookings.
- Not included: nothing beyond the examples
- Approved by Iain (founder) on 2026-12-09

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-TR-2-1 | implement | factory:starterpack (factory; claude-code, native seat) | offered | sr-1:f71bd5a50ff9 |  |

## Route
Software factory under the factory policy (trial-1, rule factory-policy): Our policy sends fix work within the factory's approved capability to the factory.

## Customer outcome
- Not released yet.

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-09 15:52 | Mo (clinic front desk) | Opened from trial:T2: "A client cancelled tomorrow's session on the app. It vanished from her list, but the time is still blocked so nobody el…" |
| 2 | 2026-12-09 15:52 | Iain (founder) | Classified as fix |
| 3 | 2026-12-09 15:52 | Iain (founder) | Decided: fix. trial |
| 4 | 2026-12-09 15:52 | Iain (founder) | Scope sr-1:f71bd5a50ff9 approved (3 examples) |
| 5 | 2026-12-09 15:52 | Lee (lead engineer) | Route: software factory (factory policy, rule factory-policy): Our policy sends fix work within the factory's approved capability to the factory. |
| 6 | 2026-12-09 15:52 | Lee (lead engineer) | A-TR-2-1: implement offered to factory:starterpack (factory) |
