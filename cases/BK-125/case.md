# BK-125: Late cancellations disappear and the time stays blocked

*Generated from events.jsonl (version 14). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** Decided · **Work class:** fix (fix fast path)
**Decision owner:** Iain (founder)
**Next action:** Approve the scope (examples, behaviour to keep, exclusions) (owner: Iain (founder))
**Linked to:** GitHub issue #125

## Request
> A client cancelled tomorrow's session on the app. It vanished from her list, but the time is still blocked so nobody else can book it, and we can't see it was a late cancellation for the fee.

Source: front-desk:call-2026-12-08-2 · Account: Acme Physio front desk

**Success looks like:** A late cancellation shows as "Cancelled (late)" for the client and the clinic, and another client can book the time.

## Decisions
- D-1 **fix**: late-cancel fees are real money and the blocked slot loses a booking (Iain (founder), 2026-12-08)
  - Decided against evidence: E-1, E-2
  - Fix fast path: understanding was skipped

## Evidence
*1 report for (0 distinct accounts, 1 with the account unknown, 1 repeat contact), 0 against, no known gaps.*

- E-1 [for] Second client: late cancel not shown, slot still blocked (front-desk:call-2026-12-08-3, account unknown)
- E-2 [for] Same call, logged again by the other receptionist (front-desk:call-2026-12-08-3, account unknown) *(repeat of E-1)* (same source ID)

## Customer outcome
- Not released yet.

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-08 21:40 | Iain (founder) | Opened from front-desk:call-2026-12-08-2: "A client cancelled tomorrow's session on the app. It vanished from her list, but the time is still blocked so nobody el…" |
| 2 | 2026-12-08 21:40 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 3 | 2026-12-08 21:40 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPMcKQ) |
| 4 | 2026-12-08 21:41 | Mo (clinic front desk) | Evidence E-1 (for): Second client: late cancel not shown, slot still blocked |
| 5 | 2026-12-08 21:41 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 6 | 2026-12-08 21:41 | Mo (clinic front desk) | Evidence E-2 (for): Same call, logged again by the other receptionist (repeat of E-1: same source ID) |
| 7 | 2026-12-08 21:41 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 8 | 2026-12-08 21:48 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 9 | 2026-12-08 21:48 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPXFRA) |
| 10 | 2026-12-08 21:48 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPXHKw) |
| 11 | 2026-12-08 21:48 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPXJXA) |
| 12 | 2026-12-08 21:48 | Iain (founder) | Decided: fix (fix fast path; understanding skipped). late-cancel fees are real money and the blocked slot loses a booking |
| 13 | 2026-12-08 21:48 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 14 | 2026-12-08 21:48 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPYdVg) |
