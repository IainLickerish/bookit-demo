SPEC

## Summary
- The CSV export fails for any non-ASCII patient name because of `assertAscii` in `src/server/export/csv.ts`. It throws `ExportEncodingError`, and `/admin/...` then returns 500 "Report unavailable".
- Fix: remove the ASCII guard and the error class, so names go into the file unchanged. The file is already UTF-8 with a BOM.
- The formula guard (`csvField`), the columns, the BOM and the CRLF line endings stay exactly as they are. New unit and integration tests cover Zoë Brontë.

## Files to change

### 1. `src/server/export/csv.ts`
- Delete the `ExportEncodingError` class (lines 3–9).
- Delete the `assertAscii` function (lines 11–13).
- In `bookingsCsv`, delete the line `for (const row of rows) assertAscii(row.patientName);`.
- Leave everything else as it is: `csvField` (formula neutralisation and quoting), the header array and its order, the record mapping, the `'﻿'` prefix and the `\r\n` joins.

### 2. `src/server/admin/http.ts`
- Line 4: change the import to `import { bookingsCsv } from '@/server/export/csv';`.
- Line 67: delete `if (error instanceof ExportEncodingError) reportError(error, { operation: 'admin.export' });`.
- Keep the `reportError` import, because the `UnknownReportTypeError` line still uses it. Leave the rest of the catch block unchanged.

EN-3 requires deleting what the change replaces. After the change, `rg "ExportEncodingError|assertAscii" src tests` must return nothing.

## Tests (one per approved example, plus the Keep items)

### E1: in a week with a Zoë Brontë booking, the download works
- **Unit**, `tests/unit/admin-csv.test.ts`. Add `it('exports accented patient names without failing', …)`:
  - Call `bookingsCsv` with a row whose `patientName` is `'Zoë Brontë'`. Use the same row shape as the existing first test.
  - Assert the call does not throw and the result contains `'"Zoë Brontë"'`.
  - This test fails today, because `assertAscii` throws.
- **Integration**, `tests/integration/admin-reports.int.test.ts` with `tests/helpers/admin-fixture.ts`:
  - In `ADMIN_PATIENT_NAMES`, change the first entry from `'Zoe Bronte'` to `'Zoë Brontë'`. Keep the same index, so dates, statuses and row counts don't change. The fixture's email addresses stay `…@patients.example.test` (EN-5).
  - Rename the first test from "exports fictional ASCII names, …" to "exports fictional names, including accented ones, …". Its existing assertions then check the accented name end to end: status 200, `text/csv; charset=utf-8`, attachment header, BOM bytes, the name present in the body, and the name absent from the logs. Without the fix this test fails with status 500.
  - Leave every other assertion in that file unchanged.

### E2: names spelled exactly as on screen, so Zoë Brontë stays Zoë Brontë in a spreadsheet
- **Unit**, `tests/unit/admin-csv.test.ts`. Add `it('writes accented names as UTF-8 after a BOM so spreadsheets show them unchanged', …)`:
  - `const bytes = Buffer.from(bookingsCsv([rowWith('Zoë Brontë')]), 'utf8')`.
  - Assert the first three bytes are `[0xef, 0xbb, 0xbf]`.
  - Assert `bytes` contains the UTF-8 encoding of `ë` (`0xc3, 0xab`). For example: `bytes.includes(Buffer.from('Zoë Brontë', 'utf8'))` is true.
  - Assert `bytes.toString('utf8')` contains `Zoë Brontë` exactly, not folded to `Zoe Bronte`. Use `expect(text).not.toContain('Zoe Bronte')`.
  - A small local `rowWith(name)` helper inside the test file is fine. Reuse the existing row literal shape and don't add a shared helper.

### Keep: formula-leading names are still made safe
- **Unit**, `tests/unit/admin-csv.test.ts`. Add `it.each(['=Zoë', '+Zoë', '-Zoë', '@Zoë'])('still neutralises formula-leading accented names: %j', …)`:
  - Assert `bookingsCsv([rowWith(value)])` contains `` `"'${value}"` ``.
  - The existing `csvField` `it.each` cases stay untouched.

### Keep: the download's columns stay the same
- **Unit**, `tests/unit/admin-csv.test.ts`. Add an assertion, either in a new `it` or in the E2 test, that the first line after the BOM is exactly:
  `"Booking ID","Patient","Practitioner","Start (UTC)","End (UTC)","Status","Late cancellation","Phone"`
  This pins the column list and order, which no test pins today.

Do not modify or remove any existing assertion in `tests/unit/admin-csv.test.ts`. Its existing first test keeps its ASCII names.

## Documentation
- `docs/user-guide/acme/07-exporting-bookings-to-csv.md` already says to open the file as UTF-8 so accented patient names display correctly. It never mentions the failure, and the fix makes that sentence true. No change is needed. Leave the file untouched (EN-2 is satisfied).
- No changes to `src/app/messages.ts` or `src/server/bookings/errors.ts`. No new user-facing text.

## Checks the builder must run
`bun install --frozen-lockfile`, `bun run typecheck`, `bun run lint`, `bun run test:unit`, `bun run format`. Also run `bun run test:integration` if Docker or `BOOKIT_TEST_DATABASE_URL` is available. If neither is, say so in the PR.

## Out of scope
- No database, migration, tenant or package changes.
- No change to the JSON report endpoint, filters, auth, headers or the `/admin` page.

## Assumptions
- Remove the ASCII guard rather than transliterate or replace characters. E2 requires exact spelling, and the file is already UTF-8 with a BOM, which Excel and Sheets read as UTF-8.
- Edit the existing fixture name instead of seeding an extra booking. Adding a fifth booking would change `row_count: 4` and the filter results in other tests, while swapping the name keeps them stable and makes the end-to-end test check the reported case.
- Practitioner names and other fields were never ASCII-checked, so they need no change. The guard covered only `patientName`.
- The user guide needs no edit. It already promises the behaviour this fix delivers.
