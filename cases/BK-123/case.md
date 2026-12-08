# BK-123: Bookings download fails when a client name has an accent

*Generated from events.jsonl (version 22). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** Live, checking with customer · **Work class:** fix (fix fast path)
**Flags:** waiting for customer confirmation; reassessment suggested
**Decision owner:** Iain (founder)
**Next action:** Outcome inconclusive. Get what is missing: a real week that includes Zoë Brontë (owner: Iain (founder))
**Linked to:** GitHub issue #123

## Request
> The front desk tried to download this week's bookings for the accountant and got an error page. It works on weeks without Zoë Brontë.

Source: front-desk:call-2026-12-08 · Account: Acme Physio front desk

**Success looks like:** The front desk downloads the week's bookings, and names are spelled exactly as on screen.

## Decisions
- D-1 **fix**: the front desk can't send the weekly bookings to the accountant (Iain (founder), 2026-12-08)
  - Decided against evidence: none recorded
  - Fix fast path: understanding was skipped

## Evidence
*1 report for (0 distinct accounts, 1 with the account unknown), 0 against, no known gaps.*

- E-1 [for] Accountant emailed asking for the missing weekly file (email:accountant-2026-12-08, account unknown)

## Scope
### sr-1:6e1787a7fc7a (ex-1) (current)
- Example "accented name": input `A week with a booking for Zoë Brontë` → The download works and shows Zoë Brontë exactly as on screen
- Example "other alphabets": input `A booking for Siobhán Ó Briain and one for Дмитрий` → Both names appear as on screen
- Example "plain names unchanged": input `A week with only plain ASCII names` → Same file as today
- Keep: only clinic staff can download; formula neutralisation for names starting with = + - @
- Not included: other export formats
- Approved by Iain (founder) on 2026-12-08

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-BK-123-1 | implement | factory:iain-software-factory (factory) | candidate_ready | sr-1:6e1787a7fc7a |  |
| A-BK-123-2 | verify | Raj (developer, reviews) (person) | verification_complete | sr-1:6e1787a7fc7a | bcc40fe |

## Route
Software factory under the mixed policy (bookit-routes-1, rule override (policy: outside-approved-surface)): The change is not entirely on a surface approved for the factory, so it goes to the team. Overridden.. Overridden by Lee (lead engineer): The factory already has a reviewed candidate (PR #120); export code is low risk and has tests

## Candidates and verification
- Candidate bcc40fe (IainLickerish/bookit-demo#120) by factory:iain-software-factory
- Verdict **pass** on bcc40fe against sr-1:6e1787a7fc7a/ex-1 by Raj (developer, reviews)

## Releases
- R-1: bcc40fe to **front desk, on the demo copy app-pr120 (BookIt is not deployed; the fix is not merged so the planted fault stays in main)** on 2026-12-08 by Lee (lead engineer). released commit equals verified commit bcc40fe. Revert: close the demo copy

## Customer outcome
- 2026-12-08: **inconclusive**. Front desk has not had a week with an accented name since the demo copy went up (observed by Iain (founder); release R-1)
  - Missing: a real week that includes Zoë Brontë. Next: Iain (founder)
- Still waiting for a conclusive customer observation.

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-08 21:34 | Iain (founder) | Opened from front-desk:call-2026-12-08: "The front desk tried to download this week's bookings for the accountant and got an error page. It works on weeks witho…" |
| 2 | 2026-12-08 21:34 | system:github | External action pending: comment on IainLickerish/bookit-demo#123 |
| 3 | 2026-12-08 21:34 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPC4ZQ) |
| 4 | 2026-12-08 21:35 | Iain (founder) | Decided: fix (fix fast path; understanding skipped). the front desk can't send the weekly bookings to the accountant |
| 5 | 2026-12-08 21:35 | system:github | External action pending: comment on IainLickerish/bookit-demo#123 |
| 6 | 2026-12-08 21:35 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPDgug) |
| 7 | 2026-12-08 21:35 | Mo (clinic front desk) | Evidence E-1 (for): Accountant emailed asking for the missing weekly file |
| 8 | 2026-12-08 21:35 | Iain (founder) | Scope sr-1:6e1787a7fc7a approved (3 examples) |
| 9 | 2026-12-08 21:35 | system:github | External action pending: comment on IainLickerish/bookit-demo#123 |
| 10 | 2026-12-08 21:35 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPExnA) |
| 11 | 2026-12-08 21:36 | Lee (lead engineer) | Route: engineering team (mixed policy, rule outside-approved-surface): The change is not entirely on a surface approved for the factory, so it goes to the team. |
| 12 | 2026-12-08 21:36 | Lee (lead engineer) | Route: software factory (mixed policy, rule override (policy: outside-approved-surface), overridden by github:lee-bookit: The factory already has a reviewed candidate (PR #120); export code is low risk and has tests): The change is not entirely on a surface approved for the factory, so it goes to the team. Overridden. |
| 13 | 2026-12-08 21:36 | Lee (lead engineer) | A-BK-123-1: implement offered to factory:iain-software-factory (factory) |
| 14 | 2026-12-08 21:36 | factory:iain-software-factory | Candidate bcc40fe submitted (IainLickerish/bookit-demo#120) |
| 15 | 2026-12-08 21:37 | Lee (lead engineer) | A-BK-123-2: verify offered to github:raj-bookit (person) |
| 16 | 2026-12-08 21:37 | Raj (developer, reviews) | Verdict on bcc40fe: pass |
| 17 | 2026-12-08 21:37 | system:github | External action pending: comment on IainLickerish/bookit-demo#123 |
| 18 | 2026-12-08 21:37 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPHsGQ) |
| 19 | 2026-12-08 21:38 | Lee (lead engineer) | Released bcc40fe to front desk, on the demo copy app-pr120 (BookIt is not deployed; the fix is not merged so the planted fault stays in main) (released commit equals verified commit bcc40fe) |
| 20 | 2026-12-08 21:40 | Iain (founder) | Observed on 2026-12-08: inconclusive. Front desk has not had a week with an accented name since the demo copy went up Missing: a real week that includes Zoë Brontë |
| 21 | 2026-12-08 21:40 | system:github | External action pending: comment on IainLickerish/bookit-demo#123 |
| 22 | 2026-12-08 21:40 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPLjuw) |
