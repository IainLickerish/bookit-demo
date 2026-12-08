# BK-125: Late cancellations disappear and the time stays blocked

*Generated from events.jsonl (version 52). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** Closed (helped) · **Work class:** fix (fix fast path)
**Decision owner:** Iain (founder)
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

## Scope
### sr-1:3c78fb8f9833 (ex-1) (current)
- Example "late cancel is recorded": input `A client cancels a session that starts in 3 hours (late window is 24 hours)` → Their list shows it as Cancelled (late); staff bookings and the export mark it late
- Example "time is freed": input `After that late cancellation, another client opens the same day` → The same time can be booked
- Example "on-time cancel unchanged": input `A client cancels a session three days ahead` → Shows Cancelled, not late, exactly as today
- Keep: a client can only cancel their own bookings; cancelling twice is refused
- Not included: charging the late fee; changing the late-cancellation window setting
- Approved by Iain (founder) on 2026-12-08

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-BK-125-1 | implement | Dana (developer) (person; claude-code, native seat) | candidate_ready | sr-1:3c78fb8f9833 |  |
| A-BK-125-2 | verify | Raj (developer, reviews) (person; codex) | verification_complete | sr-1:3c78fb8f9833 | 38de891 |
| A-BK-125-3 | verify | Raj (developer, reviews) (person; codex) | verification_complete | sr-1:3c78fb8f9833 | 1d95c50 |

## Route
Engineering team under the mixed policy (bookit-routes-1, rule override (policy: mixed-eligible)): A known, reproducible fix with examples, on an approved surface, with a revert route: eligible for the factory. Overridden.. Overridden by Lee (lead engineer): late-cancel records drive fees; a person should own this one

## Candidates and verification
- Candidate 38de891 (iainlickerish/bookit-demo#127) by Dana (developer) (superseded)
- Candidate 1d95c50 (iainlickerish/bookit-demo#127) by Dana (developer)
- Verdict **pass** on 38de891 against sr-1:3c78fb8f9833/ex-1 by Raj (developer, reviews) (stale: a newer revision exists)
- Verdict **pass** on 1d95c50 against sr-1:3c78fb8f9833/ex-1 by Raj (developer, reviews)

## Releases
- R-1: 1d95c50 to **rehearsal demo copy (branch BK-125-late-cancellations, not merged)** on 2026-12-08 by Lee (lead engineer). released commit equals verified commit 1d95c50. Revert: revert PR #127

## Customer outcome
- 2026-12-08: **helped**. Front desk cancelled a test session 3 hours ahead on the demo copy: it showed Cancelled (late) and Mo could book the same time for another client (observed by Iain (founder); release R-1)

## AI use
- Declared sessions: rehearsal-dana-1
- PRs with an AI-Host trailer (PRs, not sessions): iainlickerish/bookit-demo#127 (claude-code)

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
| 15 | 2026-12-08 21:49 | Iain (founder) | Scope sr-1:3c78fb8f9833 approved (3 examples) |
| 16 | 2026-12-08 21:49 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 17 | 2026-12-08 21:49 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPZX5A) |
| 18 | 2026-12-08 21:49 | Lee (lead engineer) | Route: software factory (mixed policy, rule mixed-eligible): A known, reproducible fix with examples, on an approved surface, with a revert route: eligible for the factory. |
| 19 | 2026-12-08 21:49 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 20 | 2026-12-08 21:49 | Lee (lead engineer) | Route: engineering team (mixed policy, rule override (policy: mixed-eligible), overridden by github:lee-bookit: late-cancel records drive fees; a person should own this one): A known, reproducible fix with examples, on an approved surface, with a revert route: eligible for the factory. Overridden. |
| 21 | 2026-12-08 21:49 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 22 | 2026-12-08 21:50 | Lee (lead engineer) | A-BK-125-1: implement offered to github:dana-bookit (person) |
| 23 | 2026-12-08 21:50 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 24 | 2026-12-08 21:52 | Dana (developer) | Candidate 38de891 submitted (iainlickerish/bookit-demo#127) |
| 25 | 2026-12-08 21:52 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 26 | 2026-12-08 21:52 | Lee (lead engineer) | A-BK-125-2: verify offered to github:raj-bookit (person) |
| 27 | 2026-12-08 21:52 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 28 | 2026-12-08 21:53 | Raj (developer, reviews) | Verdict on 38de891: pass |
| 29 | 2026-12-08 21:53 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 30 | 2026-12-08 21:53 | Dana (developer) | Candidate 1d95c50 submitted (iainlickerish/bookit-demo#127); earlier verdicts are now stale |
| 31 | 2026-12-08 21:53 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 32 | 2026-12-08 21:53 | Lee (lead engineer) | A-BK-125-3: verify offered to github:raj-bookit (person) |
| 33 | 2026-12-08 21:53 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 34 | 2026-12-08 21:54 | Raj (developer, reviews) | Verdict on 1d95c50: pass |
| 35 | 2026-12-08 21:54 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 36 | 2026-12-08 21:54 | Lee (lead engineer) | Released 1d95c50 to rehearsal demo copy (branch BK-125-late-cancellations, not merged) (released commit equals verified commit 1d95c50) |
| 37 | 2026-12-08 21:54 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 38 | 2026-12-08 21:54 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 39 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPg-Ew) |
| 40 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhAEQ) |
| 41 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhCnQ) |
| 42 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhE3Q) |
| 43 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhHEg) |
| 44 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhJjQ) |
| 45 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhLhQ) |
| 46 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhNdg) |
| 47 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhPgQ) |
| 48 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhSCA) |
| 49 | 2026-12-08 21:54 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPhU4Q) |
| 50 | 2026-12-08 21:55 | Iain (founder) | Observed on 2026-12-08: helped. Front desk cancelled a test session 3 hours ahead on the demo copy: it showed Cancelled (late) and Mo could book the same time for another client |
| 51 | 2026-12-08 21:55 | system:github | External action pending: comment on IainLickerish/bookit-demo#125 |
| 52 | 2026-12-08 21:55 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPibqA) |
