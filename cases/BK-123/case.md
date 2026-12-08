# BK-123: Bookings download fails when a client name has an accent

*Generated from events.jsonl (version 7). Do not edit by hand: the journal is the source of truth. Audience: team.*

**State:** Decided · **Work class:** fix (fix fast path)
**Flags:** reassessment suggested
**Decision owner:** Iain (founder)
**Next action:** Approve the scope (examples, behaviour to keep, exclusions) (owner: Iain (founder))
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

## Customer outcome
- Not released yet.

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
