# TR-4: Let staff block a physiotherapist's time

*Generated from events.jsonl (version 6). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** In progress · **Work class:** improvement
**Decision owner:** Iain (founder)
**Next action:** Deliver a candidate change (owner: factory:starterpack)

## Request
> When Priya is on a course or off sick we have to phone every client who booked into her empty afternoon. We want to block her time in BookIt so nobody can book it.

Source: trial:T4 · Account: Acme Physio

**Success looks like:** Staff choose a physiotherapist, a date and a start and end time, and block that time.

## Decisions
- D-1 **build**: trial (Iain (founder), 2026-12-09)
  - Alternative considered: phone clients
  - Success measure: no more phoning round
  - Displaces: nothing (trial)
  - Decided against evidence: none recorded

## Scope
### sr-1:e13e20e0f8a5 (ex-1) (current)
- Example "E1": Staff choose a physiotherapist, a date and a start and end time, and block that time.
- Example "E2": Clients can no longer book any slot inside a blocked time.
- Example "E3": When staff block time that already has bookings, BookIt shows them which clients are affected (it does not cancel them).
- Example "E4": Staff can remove a block, and the time becomes bookable again.
- Keep: Clients only see and change their own bookings; only staff can block time.
- Not included: Emailing affected clients.
- Approved by Iain (founder) on 2026-12-09

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-TR-4-1 | implement | factory:starterpack (factory; claude-code, native seat) | offered | sr-1:e13e20e0f8a5 |  |

## Route
Software factory under the factory policy (trial-1, rule factory-policy): Our policy sends improvement work within the factory's approved capability to the factory.

## Customer outcome
- Not released yet.

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-09 15:52 | Mo (clinic front desk) | Opened from trial:T4: "When Priya is on a course or off sick we have to phone every client who booked into her empty afternoon. We want to blo…" |
| 2 | 2026-12-09 15:52 | Iain (founder) | Classified as improvement |
| 3 | 2026-12-09 15:52 | Iain (founder) | Decided: build. trial |
| 4 | 2026-12-09 15:52 | Iain (founder) | Scope sr-1:e13e20e0f8a5 approved (4 examples) |
| 5 | 2026-12-09 15:52 | Lee (lead engineer) | Route: software factory (factory policy, rule factory-policy): Our policy sends improvement work within the factory's approved capability to the factory. |
| 6 | 2026-12-09 15:52 | Lee (lead engineer) | A-TR-4-1: implement offered to factory:starterpack (factory) |
