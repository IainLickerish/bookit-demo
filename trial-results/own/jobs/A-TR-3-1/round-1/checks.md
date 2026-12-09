PASS

COMMIT: 23a868f39e78479cc467d21e90b4bda48f7386b8
COMMAND: bun install --frozen-lockfile && bun run typecheck && bun run lint && bun run test:unit -t '^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*$'
EXIT: 0

## Output
```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [1.90s]
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\own\.starterpack-factory\worktrees\A-TR-3-1\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\own\.starterpack-factory\worktrees\A-TR-3-1\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/own/.starterpack-factory/worktrees/A-TR-3-1

 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 42ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 82ms
 ✓ |unit| tests/unit/password.test.ts (4 tests) 1076ms
   ✓ password hashing for patient sign-in (REQ-18.1-01) (4)
     ✓ stores a salted scrypt hash, never the password 382ms
     ✓ verifies the right password and rejects others 686ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 291ms
 ✓ |unit| tests/unit/clinic-words.test.ts (3 tests) 87ms
 ✓ |unit| tests/unit/admin-csv.test.ts (11 tests) 170ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 95ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 80ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 90ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 29ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 41ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 37ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 26ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 13ms

 Test Files  14 passed (14)
      Tests  114 passed | 2 skipped (116)
   Start at  16:42:26
   Duration  18.04s (import 87%, tests 8%, transform 4%, worker 1%)

JSON report written to C:/Users/Iainl/bookit-trial/own/.starterpack-factory/worktrees/A-TR-3-1/test-results/vitest/results.json
```
