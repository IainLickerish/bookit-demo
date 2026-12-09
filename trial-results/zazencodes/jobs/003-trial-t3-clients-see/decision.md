APPROVE

## Summary
- Clients and staff now read "session" instead of "appointment" in the confirmation email, three booking refusals, five page texts and the Acme user guide.
- Only wording changed. No logic, refusal codes, statuses, routes or `data-testid` values changed.
- New unit checks fail if "appointment" comes back in the email or any booking refusal. The build showed them failing with the old wording.
- Round 1 gate passed, and the code, UI and UX reviews all passed with no findings.
- The pages and the email were not checked in a running copy because this PC has no database. The text swaps were checked in the source instead.

## Why
The diff matches the spec line for line and stays inside intake's Scope: 15 files, all wording or tests, and none of them protected. It touches nothing on the escalation list: no auth or permission logic, no schema, CI or dependency changes, and no product or business decision (the clinic's own conventions already require "session"). The running-copy criteria are plain JSX text swaps that I checked in the source, so their risk is very low.

## Acceptance criteria
1. Grep is empty: met. I ran the grep in the worktree and it printed nothing (exit 1). Across `src/`, "appointment" is now only in code comments in `rules.ts` and `generate.ts`, which the spec leaves out of scope.
2. `bun run test:unit` passes: met. In round 1 `checks.md`, 14 files passed (122 passed, 2 skipped). The 2 skipped are POSIX-only tests that the trial skips. `booking-errors.test.ts` (11) and `confirmation.test.ts` (11) both passed.
3. Tests fail if "appointment" comes back: met. build.md records the revert-and-run (2 failed, then restored and 22/22 passed). The new test checks every `BOOKING_ERRORS` message against `/appointment/i`, and the confirmation test now checks the email text against it too.
4. Three new refusal messages, no status or key changes: met. I checked the diff of `errors.ts`, and only the three `message:` lines changed.
5. Patient pages: met in the source (not run). The diff shows "Book a session", "You have no upcoming sessions." and "Reschedule your session".
6. Staff pages: met in the source (not run). The diff shows the `<th>Session</th>` header and the settings hint "Existing session times stay fixed;" with the rest of the sentence the same.
7. Booking sends an email saying "Your session at Acme Physio is confirmed.": met through the unit test of `composeConfirmation` (not checked in the mail catcher). No booking logic changed.
8. User guide titles: met. The diff shows "Booking a session", "Cancelling a session" and "Rescheduling a session".
