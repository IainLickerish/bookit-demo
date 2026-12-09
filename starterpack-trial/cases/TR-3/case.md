# TR-3: Clients see "appointment" but the clinic says "session"

*Generated from events.jsonl (version 6). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** In progress · **Work class:** fix
**Decision owner:** Iain (founder)
**Next action:** Deliver a candidate change (owner: factory:starterpack)

## Request
> Clients keep phoning to ask whether an "appointment" in the email is different from the "session" we booked them. The emails and the booking pages should use our word.

Source: trial:T3 · Account: Acme Physio

**Success looks like:** The confirmation email says "session", never "appointment".

## Decisions
- D-1 **fix**: trial (Iain (founder), 2026-12-09)
  - Alternative considered: leave it
  - Success measure: front desk confirms
  - Decided against evidence: none recorded

## Scope
### sr-1:9b21f6f500da (ex-1) (current)
- Example "E1": The confirmation email says "session", never "appointment".
- Example "E2": Every page a client or staff member sees says "session", never "appointment".
- Example "E3": The clinic's user guide uses the same word.
- Keep: Booking, moving and cancelling work exactly as today.
- Not included: nothing beyond the examples
- Approved by Iain (founder) on 2026-12-09

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-TR-3-1 | implement | factory:starterpack (factory; claude-code, native seat) | offered | sr-1:9b21f6f500da |  |

## Route
Software factory under the factory policy (trial-1, rule factory-policy): Our policy sends fix work within the factory's approved capability to the factory.

## Customer outcome
- Not released yet.

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-09 15:52 | Mo (clinic front desk) | Opened from trial:T3: "Clients keep phoning to ask whether an "appointment" in the email is different from the "session" we booked them. The e…" |
| 2 | 2026-12-09 15:52 | Iain (founder) | Classified as fix |
| 3 | 2026-12-09 15:52 | Iain (founder) | Decided: fix. trial |
| 4 | 2026-12-09 15:52 | Iain (founder) | Scope sr-1:9b21f6f500da approved (3 examples) |
| 5 | 2026-12-09 15:52 | Lee (lead engineer) | Route: software factory (factory policy, rule factory-policy): Our policy sends fix work within the factory's approved capability to the factory. |
| 6 | 2026-12-09 15:52 | Lee (lead engineer) | A-TR-3-1: implement offered to factory:starterpack (factory) |
