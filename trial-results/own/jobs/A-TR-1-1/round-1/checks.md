PASS

COMMIT: 7490f8814de114be69b9015fe6e3289bf66271c9
COMMAND: bun install --frozen-lockfile && bun run typecheck && bun run lint && bun run test:unit -t '^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*$'
EXIT: 0

## Output
```
bun install v1.4.4 (38afee6c8)

Checked 617 installs across 821 packages (no changes) [974.00ms]
$ tsc --noEmit
$ eslint . --max-warnings 0
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\own\.starterpack-factory\worktrees\A-TR-1-1\starterpack\runner\pack.mjs as it exceeds the max of 500KB.
[BABEL] Note: The code generator has deoptimised the styling of C:\Users\Iainl\bookit-trial\own\.starterpack-factory\worktrees\A-TR-1-1\starterpack\runner\action.mjs as it exceeds the max of 500KB.
$ vitest run --project unit -t "^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*\$"

 RUN  v5.0.5 C:/Users/Iainl/bookit-trial/own/.starterpack-factory/worktrees/A-TR-1-1

 ✓ |unit| tests/unit/request-id-and-logging.test.ts (7 tests | 1 skipped) 8ms
 ✓ |unit| tests/unit/password.test.ts (4 tests) 291ms
 ✓ |unit| tests/unit/tenants.test.ts (13 tests | 1 skipped) 16ms
 ✓ |unit| tests/unit/slot-generation.test.ts (6 tests) 78ms
 ✓ |unit| tests/unit/clock.test.ts (8 tests) 19ms
 ✓ |unit| tests/unit/confirmation.test.ts (11 tests) 22ms
 ✓ |unit| tests/unit/time.test.ts (12 tests) 18ms
 ✓ |unit| tests/unit/admin-csv.test.ts (18 tests) 21ms
 ✓ |unit| tests/unit/password-reset-rules.test.ts (8 tests) 5ms
 ✓ |unit| tests/unit/booking-rules.test.ts (11 tests) 5ms
 ✓ |unit| tests/unit/version-and-startup.test.ts (17 tests) 8ms
 ✓ |unit| tests/unit/sentry-options.test.ts (4 tests) 4ms
 ✓ |unit| tests/unit/report-type.test.ts (1 test) 2ms

 Test Files  13 passed (13)
      Tests  118 passed | 2 skipped (120)
   Start at  16:28:03
   Duration  4.03s (import 81%, transform 9%, tests 8%, worker 2%)

JSON report written to C:/Users/Iainl/bookit-trial/own/.starterpack-factory/worktrees/A-TR-1-1/test-results/vitest/results.json
```
