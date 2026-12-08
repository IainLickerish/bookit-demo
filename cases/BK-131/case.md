# BK-131: Let staff block a physiotherapist's time

*Generated from events.jsonl (version 46). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** Closed (deferred) · **Work class:** improvement
**Decision owner:** Iain (founder)
**Linked to:** GitHub issue #131

## Request
> When Priya is on a course or off sick we have to phone every client who booked into her empty afternoon. We want to block her time in BookIt so nobody can book it.

Source: clinic-manager:email-2026-12-08 · Account: Acme Physio clinic manager

**Success looks like:** Staff block a physiotherapist's afternoon and no client can book a session in it.

## Decisions
- D-2 **defer**: the trial says blocking ahead already works with the workaround, and same-day absences still need phoning, which this feature would not fix (Iain (founder), 2026-12-08)
  - Alternative considered: keep the fake-booking workaround, written up in the staff guide
  - Success measure: calls per planned absence stay at 0
  - Reopen when: the clinic adds a second physiotherapist or same-day absences stop being the main case
  - Review: by 2027-03-31
  - Decided against evidence: E-1, E-2, E-3, E-4, E-5, E-6, E-7, E-8
  - Informed by experiment X-1
- D-1 **test** (earlier decision, kept as history): three absences this quarter, but the clinic manager thinks phoning is fine (Iain (founder), 2026-12-08)
  - Alternative considered: keep phoning clients, or keep the fake-booking workaround
  - Success measure: front-desk calls per absence drop from about 6 to 0
  - Review: by 2027-01-31
  - Learning question: will staff actually block time in advance, or only on the day?
  - Learning owner: Iain (founder)
  - Decided against evidence: E-1, E-2, E-3, E-4, E-5, E-6, E-7

## Evidence
*4 reports for (2 distinct accounts, 1 with the account unknown), 3 against, 1 gap (1 not searched yet).*

- E-1 [for] Priya off sick 3 Dec: 6 clients phoned, 2 came in anyway (front-desk:log-2026-12-03, Acme Physio front desk, 2026-12-03)
- E-2 [for] Course day 19 Nov: manager blocked it with fake bookings under her own name (clinic-manager:email-2026-11-19, Acme Physio clinic manager, 2026-11-19)
- E-3 [against] Only 2 absences in 3 months; phoning takes about 20 minutes each time (front-desk:log-2026-q4, Acme Physio front desk)
- E-4 [gap] Other clinics: no data, BookIt has one clinic (none) *(not searched yet)*
- E-5 [for] Physio course again in January (clinic-manager:email-2026-12-08b, Acme Physio clinic manager)
- E-6 [against] Clinic manager: we could just close the diary by phone (clinic-manager:call-2026-12-08, Acme Physio clinic manager)
- E-7 [for] Third absence this quarter (Priya, dentist) (front-desk:log-2026-12-08, account unknown)
- E-8 [against] Same-day absences still need phone calls even with blocking (front-desk:log-2027-01, Acme Physio front desk)

## Experiments and learning
- X-1 **contradicts** on "will staff actually block time in advance, or only on the day?": Rehearsal (4 weeks compressed): two absences; the manager blocked one a day ahead and one on the morning itself. Calls per absence: 0 and 5. Blocking ahead works with the workaround; on-the-day absences still need phoning, which a block-time feature would not fix. (observed by Mo (clinic front desk), witnessed by Lee (lead engineer), 2026-12-08)
  - Strength: weak. Limits: two absences, one clinic
  - Evidence added: E-8

## Scope
### sr-1:6d490d35f9c0 (ex-1) (current)
Experiment plan: For four weeks the clinic manager blocks absences with the existing fake-booking workaround as soon as she knows, and the front desk logs every client call about a cancelled session. No code.
- Not included: building a block-time feature before the review
- Approved by Iain (founder) on 2026-12-08

## Assignments
| ID | Step | Executor | Status | Scope | Candidate |
|---|---|---|---|---|---|
| A-BK-131-1 | experiment | Mo (clinic front desk) (person; none, manual) | verification_complete | sr-1:6d490d35f9c0 |  |

## Customer outcome
- Nothing was released: closed (deferred).

## History
| # | When | Who | What |
|---|---|---|---|
| 1 | 2026-12-08 22:18 | Iain (founder) | Opened from clinic-manager:email-2026-12-08: "When Priya is on a course or off sick we have to phone every client who booked into her empty afternoon. We want to blo…" |
| 2 | 2026-12-08 22:18 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 3 | 2026-12-08 22:18 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQFM9Q) |
| 4 | 2026-12-08 22:19 | Iain (founder) | Classified as improvement |
| 5 | 2026-12-08 22:19 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 6 | 2026-12-08 22:19 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQGHkA) |
| 7 | 2026-12-08 22:19 | Mo (clinic front desk) | Evidence E-1 (for): Priya off sick 3 Dec: 6 clients phoned, 2 came in anyway |
| 8 | 2026-12-08 22:19 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 9 | 2026-12-08 22:19 | Mo (clinic front desk) | Evidence E-2 (for): Course day 19 Nov: manager blocked it with fake bookings under her own name |
| 10 | 2026-12-08 22:19 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 11 | 2026-12-08 22:20 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQG9Ug) |
| 12 | 2026-12-08 22:20 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQG-pw) |
| 13 | 2026-12-08 22:20 | Lee (lead engineer) | Evidence E-3 (against): Only 2 absences in 3 months; phoning takes about 20 minutes each time |
| 14 | 2026-12-08 22:20 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 15 | 2026-12-08 22:20 | Mo (clinic front desk) | Evidence E-4 (gap): Other clinics: no data, BookIt has one clinic |
| 16 | 2026-12-08 22:20 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 17 | 2026-12-08 22:20 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQHtkQ) |
| 18 | 2026-12-08 22:20 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQHu_A) |
| 19 | 2026-12-08 22:21 | Iain (founder) | Evidence E-5 (for): Physio course again in January |
| 20 | 2026-12-08 22:21 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 21 | 2026-12-08 22:21 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQJRzQ) |
| 22 | 2026-12-08 22:23 | Iain (founder) | Evidence E-6 (against): Clinic manager: we could just close the diary by phone |
| 23 | 2026-12-08 22:23 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 24 | 2026-12-08 22:23 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQLMsw) |
| 25 | 2026-12-08 22:23 | Mo (clinic front desk) | Evidence E-7 (for): Third absence this quarter (Priya, dentist) |
| 26 | 2026-12-08 22:23 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 27 | 2026-12-08 22:23 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQL_OQ) |
| 28 | 2026-12-08 22:25 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 29 | 2026-12-08 22:25 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQPMmA) |
| 30 | 2026-12-08 22:26 | Iain (founder) | Decided: test. three absences this quarter, but the clinic manager thinks phoning is fine |
| 31 | 2026-12-08 22:26 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 32 | 2026-12-08 22:26 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQQCxg) |
| 33 | 2026-12-08 22:26 | Iain (founder) | Scope sr-1:6d490d35f9c0 approved (0 examples) |
| 34 | 2026-12-08 22:26 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 35 | 2026-12-08 22:26 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQQjTA) |
| 36 | 2026-12-08 22:27 | Lee (lead engineer) | A-BK-131-1: experiment offered to github:mo-bookit (person) |
| 37 | 2026-12-08 22:27 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 38 | 2026-12-08 22:27 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQRPfg) |
| 39 | 2026-12-08 22:27 | Mo (clinic front desk) | Experiment result (contradicts): Rehearsal (4 weeks compressed): two absences; the manager blocked one a day ahead and one on the morning itself. Calls per absence: 0 and 5. Blocking ahead works with the workaround; on-the-day absences still need phoning, which a block-time feature would not fix. (observed by github:mo-bookit, witnessed by github:lee-bookit) |
| 40 | 2026-12-08 22:27 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 41 | 2026-12-08 22:27 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQR_8g) |
| 42 | 2026-12-08 22:28 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 43 | 2026-12-08 22:28 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQSuwA) |
| 44 | 2026-12-08 22:28 | Iain (founder) | Decided: defer. the trial says blocking ahead already works with the workaround, and same-day absences still need phoning, which this feature would not fix |
| 45 | 2026-12-08 22:28 | system:github | External action pending: comment on IainLickerish/bookit-demo#131 |
| 46 | 2026-12-08 22:28 | system:github | External action confirmed: comment (IC_kwDOVUdXUM8AAAABwQTZEA) |
