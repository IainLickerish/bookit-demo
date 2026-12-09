GATE: PASS
COMMIT: 5d317682645c5afb1c40d17b8458d6dc5a0b03c1

## Summary
- checks.sh passed in 100s
- Protected paths: none changed
- Commit 5d31768, synced with the latest main before merging

## Protected paths
None changed.

## checks.sh
Exit 0 in 100s. Last 80 lines of merge-checks.log:

```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [585.00ms]

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/zz/.worktrees/003-trial-t3-clients-see

 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 38ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 78ms
 ✓ |unit| tests/unit/password.test.ts (4 tests) 1113ms
   ✓ password hashing for patient sign-in (REQ-18.1-01) (4)
     ✓ stores a salted scrypt hash, never the password 354ms
     ✓ verifies the right password and rejects others 751ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 254ms
 ✓ |unit| tests/unit/booking-errors.test.ts (11 tests) 9ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 79ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 99ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 88ms
 ✓ |unit| tests/unit/admin-csv.test.ts (13 tests) 92ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 22ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 20ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 21ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 10ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 25ms

 Test Files  14 passed (14)
      Tests  124 passed | 2 skipped (126)
   Start at  16:53:33
   Duration  12.65s (import 83%, tests 10%, transform 5%, worker 1%)

JSON report written to C:/Users/Iainl/bookit-trial/zz/.worktrees/003-trial-t3-clients-see/test-results/vitest/results.json
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\003-trial-t3-clients-see\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\zz\.worktrees\003-trial-t3-clients-see\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"
```
