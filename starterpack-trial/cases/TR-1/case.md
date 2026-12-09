# TR-1: Bookings download fails when a client name has an accent

*Generated from events.jsonl (version 6). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** In progress · **Work class:** fix
**Decision owner:** Iain (founder)
**Next action:** Deliver a candidate change (owner: factory:starterpack)

## Request
> The front desk tried to download this week's bookings for the accountant and got an error page. It works on weeks without Zoë Brontë.

Source: trial:T1 · Account: Acme Physio

**Success looks like:** In a week with a booking for Zoë Brontë, staff download the bookings and the download works.

## Decisions
- D-1 **fix**: trial (Iain (founder), 2026-12-09)
  - Alternative considered: leave it
  - Success measure: front desk confirms
  - Decided against evidence: none recorded

## Scope
### sr-1:78ae0132af89 (ex-1) (current)
- Example "E1": In a week with a booking for Zoë Brontë, staff download the bookings and the download works.
- Example "E2": Names are spelled exactly as on screen (Zoë Brontë stays Zoë Brontë when opened in a spreadsheet).
- Keep: Names that start with =, +, - or @ are still made safe for spreadsheets.; The download's columns stay the same.
- Not included: nothing beyond the examples
- Approved by Iain (founder) on 2026-12-09

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-TR-1-1 | implement | factory:starterpack (factory; claude-code, native seat) | offered | sr-1:78ae0132af89 |  |

## Route
Software factory under the factory policy (trial-1, rule factory-policy): Our policy sends fix work within the factory's approved capability to the factory.

## Customer outcome
- Not released yet.

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-09 15:52 | Mo (clinic front desk) | Opened from trial:T1: "The front desk tried to download this week's bookings for the accountant and got an error page. It works on weeks witho…" |
| 2 | 2026-12-09 15:52 | Iain (founder) | Classified as fix |
| 3 | 2026-12-09 15:52 | Iain (founder) | Decided: fix. trial |
| 4 | 2026-12-09 15:52 | Iain (founder) | Scope sr-1:78ae0132af89 approved (2 examples) |
| 5 | 2026-12-09 15:52 | Lee (lead engineer) | Route: software factory (factory policy, rule factory-policy): Our policy sends fix work within the factory's approved capability to the factory. |
| 6 | 2026-12-09 15:52 | Lee (lead engineer) | A-TR-1-1: implement offered to factory:starterpack (factory) |
