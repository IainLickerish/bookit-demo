GATE: PASS
COMMIT: f6e46803d08604c0ac7975006dc6eae336213bd9

## Summary
- checks.sh passed in 37s
- Protected paths: none changed
- Commit f6e4680, synced with the latest main before merging

## Protected paths
None changed.

## checks.sh
Exit 0 in 37s. Last 80 lines of merge-checks.log:

```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [362.00ms]

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/zz/.worktrees/001-trial-t1-bookings-download

 ✓ |unit| tests/unit/password.test.ts (4 tests) 387ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 113ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 23ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 23ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 32ms
 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 17ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 30ms
 ✓ |unit| tests/unit/admin-csv.test.ts (13 tests) 25ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 8ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 8ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 8ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 12ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 4ms

 Test Files  13 passed (13)
      Tests  113 passed | 2 skipped (115)
   Start at  16:47:21
   Duration  5.52s (import 82%, tests 8%, worker 5%, transform 4%)

JSON report written to C:/Users/Iainl/bookit-trial/zz/.worktrees/001-trial-t1-bookings-download/test-results/vitest/results.json
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\001-trial-t1-bookings-download\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\001-trial-t1-bookings-download\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"
```
