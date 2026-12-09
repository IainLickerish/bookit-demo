READY

## Summary
- Removed the ASCII guard (`assertAscii` and `ExportEncodingError`) from the CSV export. Accented patient names such as "Zoë Brontë" are now written unchanged in UTF-8 after the existing BOM, and the download no longer returns a 500 error.
- The formula guard (`csvField`), the columns, the BOM and the CRLF line endings are unchanged. New unit tests cover E1, E2 and both Keep items. All 7 new unit test cases fail without the fix and pass with it.
- Typecheck, lint and format pass. Unit tests: 118 passed and 2 failed. The 2 failures are the known POSIX-only tests excluded in commit 6e2bc6e, and my change doesn't affect them. The integration tests were updated but not run, because this PC has neither Docker nor `BOOKIT_TEST_DATABASE_URL`.

## Changes
- `src/server/export/csv.ts`: deleted the `ExportEncodingError` class, the `assertAscii` function and the call to it in `bookingsCsv`. Nothing else in the file changed.
- `src/server/admin/http.ts`: removed the `ExportEncodingError` import and its `reportError` branch in the catch block. The `UnknownReportTypeError` reporting is unchanged. `rg "ExportEncodingError|assertAscii" src tests` now returns nothing (EN-3).
- `tests/unit/admin-csv.test.ts`: added a local `rowWith(name)` helper and the new tests listed below. No existing assertion was changed.
- `tests/helpers/admin-fixture.ts`: the first fixture patient is now `'Zoë Brontë'` instead of `'Zoe Bronte'`. It keeps the same index, so dates, statuses and row counts are unchanged. Addresses are still `…@patients.example.test`.
- `tests/integration/admin-reports.int.test.ts`: renamed the first test to "exports fictional names, including accented ones, …". Its assertions are unchanged and now check the accented name end to end: status 200, CSV content type, attachment header, BOM, the name in the body and the name absent from the logs.
- Docs: `docs/user-guide/acme/07-exporting-bookings-to-csv.md` already tells staff to open the file as UTF-8 so accented names display correctly. It needs no change.

## How each example is covered
- **E1** (the download works in a week with Zoë Brontë):
  - Unit test "exports accented patient names without failing": checks the call doesn't throw and the output contains `"Zoë Brontë"`.
  - Integration test (the first test in `admin-reports.int.test.ts`): the accented fixture row must now give a 200 response with the name in the body. Without the fix it returns 500.
- **E2** (names spelled exactly as on screen): unit test "writes accented names as UTF-8 after a BOM…". It checks:
  - the first three bytes are `EF BB BF`;
  - the bytes contain `C3 AB` and the UTF-8 encoding of `Zoë Brontë`;
  - the text contains `Zoë Brontë` and not `Zoe Bronte`.
- **Keep: formula-leading names** (`=`, `+`, `-` or `@`): `it.each(['=Zoë','+Zoë','-Zoë','@Zoë'])` checks each name is written as `"'<value>"`. The existing `csvField` cases are untouched.
- **Keep: same columns**: unit test "keeps the same columns in the same order" pins the exact header line after the BOM.

## Checks run
- `bun install --frozen-lockfile`: OK.
- `bun run format`: it also reformatted 13 files under `starterpack-trial/`, which are outside the allowed paths. I restored those with `git checkout`. My own files pass `prettier --check`.
- `bun run typecheck`: pass.
- `bun run lint`: pass.
- `bun run test:unit`: 118 passed and 2 failed. The failures are `request-id-and-logging.test.ts` (BOOKIT_LOG_DIR file) and `tenants.test.ts` (private caller credentials). These are the POSIX-only tests skipped for the Windows trial in commit 6e2bc6e, and they're unrelated to this change.
- Red/green check: with the original `csv.ts` restored, 7 of the new unit test cases fail. With the fix, all 18 tests in the file pass.
- `bun run test:integration`: **not run**. Docker isn't available and `BOOKIT_TEST_DATABASE_URL` isn't set. It should be run on a machine that has a database.

No database, migration, package, tenant or `.github/` changes.
