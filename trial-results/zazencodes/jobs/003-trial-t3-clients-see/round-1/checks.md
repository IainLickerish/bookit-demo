GATE: PASS
COMMIT: c2fd70d31cb64c3aef09b6504e5709795c77e9e0

## Summary
- checks.sh passed in 73s
- Protected paths: none changed
- Commit c2fd70d

## Protected paths
None changed.

## checks.sh
Exit 0 in 73s. Last 80 lines of checks.log:

```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [1164.00ms]

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/zz/.worktrees/003-trial-t3-clients-see

 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 14ms
 ✓ |unit| tests/unit/password.test.ts (4 tests) 373ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 46ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 95ms
 ✓ |unit| tests/unit/booking-errors.test.ts (11 tests) 4ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 29ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 28ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 25ms
 ✓ |unit| tests/unit/admin-csv.test.ts (11 tests) 30ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 7ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 5ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 6ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 3ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 9ms

 Test Files  14 passed (14)
      Tests  122 passed | 2 skipped (124)
   Start at  16:46:38
   Duration  4.81s (import 82%, tests 10%, transform 5%, worker 3%)

JSON report written to C:/Users/Iainl/bookit-trial/zz/.worktrees/003-trial-t3-clients-see/test-results/vitest/results.json
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\003-trial-t3-clients-see\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\003-trial-t3-clients-see\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"
```
