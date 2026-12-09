GATE: PASS
COMMIT: ce21d2a5aa2e8d8a1e1f0f9cd91e3022405b4b7d

## Summary
- checks.sh passed in 118s
- Protected paths: none changed
- Commit ce21d2a

## Protected paths
None changed.

## checks.sh
Exit 0 in 118s. Last 80 lines of checks.log:

```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [1010.00ms]

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/zz/.worktrees/002-trial-t2-late-cancellations

 ✓ |unit| tests/unit/password.test.ts (4 tests) 1171ms
   ✓ password hashing for patient sign-in (REQ-18.1-01) (4)
     ✓ stores a salted scrypt hash, never the password 441ms
     ✓ verifies the right password and rejects others 718ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 304ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 106ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 73ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 85ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 56ms
 ✓ |unit| tests/unit/admin-csv.test.ts (11 tests) 87ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 37ms
 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 63ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 31ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 11ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 22ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 45ms

 Test Files  13 passed (13)
      Tests  111 passed | 2 skipped (113)
   Start at  16:44:52
   Duration  17.01s (import 86%, tests 9%, transform 3%, worker 1%)

JSON report written to C:/Users/Iainl/bookit-trial/zz/.worktrees/002-trial-t2-late-cancellations/test-results/vitest/results.json
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\002-trial-t2-late-cancellations\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\002-trial-t2-late-cancellations\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"
```
