# BK-128: Clients see "appointment" but the clinic says "session"

*Generated from events.jsonl (version 52). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** Live, checking with customer · **Work class:** fix (fix fast path)
**Flags:** waiting for customer confirmation
**Decision owner:** Iain (founder)
**Next action:** Ask the front desk on 15 Dec whether the calls stopped (owner: Sam (second operator))
**Linked to:** GitHub issue #128

## Request
> Clients keep phoning to ask whether an "appointment" in the email is different from the "session" we booked them. The emails and the booking pages should use our word.

Source: front-desk:call-2026-12-08-5 · Account: Acme Physio front desk

**Success looks like:** Every page and email a client sees says "session", never "appointment".

## Decisions
- D-1 **fix**: clients phone the front desk to ask what the difference is (Iain (founder), 2026-12-08)
  - Decided against evidence: none recorded
  - Fix fast path: understanding was skipped

## Scope
### sr-1:e50c54deb91e (ex-1) (current)
- Example "confirmation email": input `A client books a session` → The email says "Your session at Acme Physio is confirmed"
- Example "booking pages": input `A client opens Book, My bookings and Reschedule` → Headings and empty-list text say session, never appointment
- Example "refusals": input `A client tries to change a session that has already started` → The message says session, not appointment
- Keep: email subject and times unchanged apart from the word; staff pages keep working as today
- Not included: renaming database tables or code identifiers
- Approved by Iain (founder) on 2026-12-08

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-BK-128-1 | implement | Dana (developer) (person; claude-code, native seat) | superseded | sr-1:e50c54deb91e |  |
| A-BK-128-2 | implement | Raj (developer, reviews) (person; codex, native seat) | candidate_ready · continues branch BK-128-session-wording @ bc482d2 | sr-1:e50c54deb91e |  |
| A-BK-128-3 | verify | Dana (developer) (person) | superseded | sr-1:e50c54deb91e | c56675f |
| A-BK-128-4 | verify | Lee (lead engineer) (person; claude-code) | verification_complete | sr-1:e50c54deb91e | c56675f |

## Scope questions
- Q-1 from Dana (developer) to Iain (founder) (2026-12-08): The client user guide file is called 03-cancelling-an-appointment.md. Rename the file too, or only change the words inside?
  - Answered by Iain (founder) on 2026-12-08: Only the words inside. Keep file names and links as they are.

## Route
Engineering team under the mixed policy (bookit-routes-1, rule outside-approved-surface): The change is not entirely on a surface approved for the factory, so it goes to the team.

## Candidates and verification
- Candidate c56675f (iainlickerish/bookit-demo#129) by Raj (developer, reviews)
- Verdict **pass** on c56675f against sr-1:e50c54deb91e/ex-1 by Lee (lead engineer)

## Releases
- R-1: c56675f to **rehearsal demo copy (branch, not merged)** on 2026-12-08 by Lee (lead engineer). released commit equals verified commit c56675f. Revert: revert PR #129

## Customer outcome
- 2026-12-08: **inconclusive**. Only one client has booked on the demo copy since; no calls about it yet (observed by Iain (founder); release R-1)
  - Missing: a week of front-desk calls. Next: Iain (founder)
- Still waiting for a conclusive customer observation.

## AI use
- Declared sessions: rehearsal-raj-1
- PRs with an AI-Host trailer (PRs, not sessions): iainlickerish/bookit-demo#129 (codex)

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-08 21:56 | Iain (founder) | Opened from front-desk:call-2026-12-08-5: "Clients keep phoning to ask whether an "appointment" in the email is different from the "session" we booked them. The e…" |
| 2 | 2026-12-08 21:56 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 3 | 2026-12-08 21:56 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPkThg) |
| 4 | 2026-12-08 21:57 | Iain (founder) | Decided: fix (fix fast path; understanding skipped). clients phone the front desk to ask what the difference is |
| 5 | 2026-12-08 21:57 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 6 | 2026-12-08 21:57 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPlEag) |
| 7 | 2026-12-08 21:57 | Iain (founder) | Scope sr-1:e50c54deb91e approved (3 examples) |
| 8 | 2026-12-08 21:57 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 9 | 2026-12-08 21:57 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPlrtw) |
| 10 | 2026-12-08 21:58 | Lee (lead engineer) | Route: engineering team (mixed policy, rule outside-approved-surface): The change is not entirely on a surface approved for the factory, so it goes to the team. |
| 11 | 2026-12-08 21:58 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 12 | 2026-12-08 21:58 | Lee (lead engineer) | A-BK-128-1: implement offered to github:dana-bookit (person) |
| 13 | 2026-12-08 21:58 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 14 | 2026-12-08 21:58 | Dana (developer) | A-BK-128-1 paused (quota exhausted): Claude seat weekly limit reached; email and refusals done, pages and user guide not started; work kept in branch BK-128-session-wording @ bc482d2 |
| 15 | 2026-12-08 21:58 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 16 | 2026-12-08 21:58 | Dana (developer) | Scope question Q-1 sent to github:IainLickerish: The client user guide file is called 03-cancelling-an-appointment.md. Rename the file too, or only change the words inside? |
| 17 | 2026-12-08 21:58 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 18 | 2026-12-08 21:58 | Iain (founder) | Q-1 answered by github:IainLickerish: Only the words inside. Keep file names and links as they are. |
| 19 | 2026-12-08 21:59 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 20 | 2026-12-08 21:59 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPnWhA) |
| 21 | 2026-12-08 21:59 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPnYIg) |
| 22 | 2026-12-08 21:59 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPnZyw) |
| 23 | 2026-12-08 21:59 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPnbmQ) |
| 24 | 2026-12-08 21:59 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwPndQA) |
| 25 | 2026-12-08 21:59 | Lee (lead engineer) | implement reassigned from A-BK-128-1 to github:raj-bookit as A-BK-128-2 |
| 26 | 2026-12-08 21:59 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 27 | 2026-12-08 22:01 | Raj (developer, reviews) | Candidate c56675f submitted (iainlickerish/bookit-demo#129) |
| 28 | 2026-12-08 22:01 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 29 | 2026-12-08 22:01 | Lee (lead engineer) | A-BK-128-3: verify offered to github:dana-bookit (person) |
| 30 | 2026-12-08 22:01 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 31 | 2026-12-08 22:14 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwP-qCQ) |
| 32 | 2026-12-08 22:14 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwP-rnA) |
| 33 | 2026-12-08 22:14 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwP-tPA) |
| 34 | 2026-12-08 22:16 | Lee (lead engineer) | verify reassigned from A-BK-128-3 to github:lee-bookit as A-BK-128-4 |
| 35 | 2026-12-08 22:16 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 36 | 2026-12-08 22:16 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQBt5A) |
| 37 | 2026-12-08 22:17 | Lee (lead engineer) | Verdict on c56675f: pass |
| 38 | 2026-12-08 22:17 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 39 | 2026-12-08 22:17 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQCt_g) |
| 40 | 2026-12-08 22:17 | Lee (lead engineer) | Released c56675f to rehearsal demo copy (branch, not merged) (released commit equals verified commit c56675f) |
| 41 | 2026-12-08 22:17 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 42 | 2026-12-08 22:17 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQDyGg) |
| 43 | 2026-12-08 22:18 | Iain (founder) | Observed on 2026-12-08: inconclusive. Only one client has booked on the demo copy since; no calls about it yet Missing: a week of front-desk calls |
| 44 | 2026-12-08 22:18 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 45 | 2026-12-08 22:18 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQEePw) |
| 46 | 2026-12-08 22:29 | Lee (lead engineer) | Next action: Ask the front desk on 15 Dec whether the calls stopped |
| 47 | 2026-12-08 22:29 | Sam (second operator) | Next action: x |
| 48 | 2026-12-08 22:29 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 49 | 2026-12-08 22:29 | Sam (second operator) | Next action: Ask the front desk on 15 Dec whether the calls stopped |
| 50 | 2026-12-08 22:29 | system:github | External action pending: comment on IainLickerish/bookit-demo#128 |
| 51 | 2026-12-08 22:30 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQVEGQ) |
| 52 | 2026-12-08 22:30 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQVFVQ) |
