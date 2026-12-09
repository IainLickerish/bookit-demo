GATE: PASS
COMMIT: f6e46803d08604c0ac7975006dc6eae336213bd9

## Summary
- checks.sh passed in 125s
- Protected paths: none changed
- Commit f6e4680

## Protected paths
None changed.

## checks.sh
Exit 0 in 125s. Last 80 lines of checks.log:

```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [1333.00ms]

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/zz/.worktrees/001-trial-t1-bookings-download

 ✓ |unit| tests/unit/password.test.ts (4 tests) 1547ms
   ✓ password hashing for patient sign-in (REQ-18.1-01) (4)
     ✓ stores a salted scrypt hash, never the password 575ms
     ✓ verifies the right password and rejects others 963ms
 ✓ |unit| tests/unit/admin-csv.test.ts (13 tests) 96ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 387ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 64ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 141ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 146ms
 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 31ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 105ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 38ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 49ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 39ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 15ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 98ms

 Test Files  13 passed (13)
      Tests  113 passed | 2 skipped (115)
   Start at  16:42:33
   Duration  21.49s (import 86%, tests 9%, transform 3%, worker 1%)

JSON report written to C:/Users/Iainl/bookit-trial/zz/.worktrees/001-trial-t1-bookings-download/test-results/vitest/results.json
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\001-trial-t1-bookings-download\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\001-trial-t1-bookings-download\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"
```
