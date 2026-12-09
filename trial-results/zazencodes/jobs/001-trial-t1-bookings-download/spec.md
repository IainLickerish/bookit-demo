# Accented client names no longer break the bookings download

> Issue #136: [trial T1] Bookings download fails when a client name has an accent

## Summary
- Staff get "Report unavailable" when they download bookings for a week that includes Zoë Brontë, because the CSV export refuses any client name that isn't plain ASCII.
- The fix removes that ASCII-only check, its error type and the error-reporting branch that handles it. Nothing else changes.
- The file already starts with a UTF-8 byte-order mark and is sent as `text/csv; charset=utf-8`, so accented names open correctly in a spreadsheet once the check is gone.
- Formula-safety (`=`, `+`, `-`, `@`), the columns, the quoting and the staff-only access check stay exactly as they are. New unit tests prove the fix and show that the formula-safety still works for accented names.

## Context
- `src/server/export/csv.ts` builds the CSV.
  - `bookingsCsv(rows)` first runs `assertAscii(row.patientName)` on every row. That check throws `ExportEncodingError` ("Unsupported character in client name") when a name contains any non-ASCII character.
  - `bookingsCsv` then writes a `﻿` BOM, a fixed 8-column header (`Booking ID, Patient, Practitioner, Start (UTC), End (UTC), Status, Late cancellation, Phone`) and the rows. Each field goes through `csvField`, records are joined with `\r\n`, and the file ends with a trailing `\r\n`.
  - `csvField(value)` quotes fields as RFC 4180 requires. It also puts a leading `'` before values that start (after optional whitespace or control characters) with `=`, `+`, `-` or `@`, or that start with a tab, CR or LF.
- `src/server/admin/http.ts`: `adminReportResponse` handles both `/api/admin/export` (`src/app/api/admin/export/route.ts`, the "Export CSV" link `data-testid="admin-export"` in `src/app/admin/page.tsx`) and `/api/admin/reports`.
  - It imports `ExportEncodingError`. In its `catch`, it calls `reportError(error, { operation: 'admin.export' })` for that error and then returns a 500 "Report unavailable". This is the error page the front desk saw.
  - The `UnknownReportTypeError` branch, which also uses `reportError`, stays.
- The seeded Acme accounts in `tenants/acme.json` include "Zoë Brontë", "Łukasz Wiśniewski" and "Siobhán Ó Briain". Any CSV export that includes their bookings fails today.
- Tests:
  - `tests/unit/admin-csv.test.ts` covers the BOM, quoting, CRLF and formula neutralisation, using ASCII-only names.
  - `tests/integration/admin-reports.int.test.ts` covers the export route, with the ASCII fixture names from `tests/helpers/admin-fixture.ts`.
- Docs:
  - `docs/user-guide/acme/07-exporting-bookings-to-csv.md` already tells staff that accented names display correctly when the file is opened as UTF-8. The fix makes that statement true, so the guide needs no change.
  - `docs/product.md` PR-3 requires exports that keep "names exactly as written, accents included".

## Requirements
1. `bookingsCsv` in `src/server/export/csv.ts` no longer rejects non-ASCII client names. It writes every name through `csvField` exactly as stored: no stripping, transliteration, normalisation or replacement.
2. Delete `assertAscii` and `ExportEncodingError` from `src/server/export/csv.ts`.
3. In `src/server/admin/http.ts`, remove the `ExportEncodingError` import and the `if (error instanceof ExportEncodingError) ...` line. Leave the rest of the `catch` block unchanged, including the `UnknownReportTypeError` branch, the `admin.report_failed` log and the 500 response.
4. Leave `csvField`, the header row, the column order, the BOM, the CRLF line endings, the trailing CRLF, the response headers and the admin-only access check in `adminReportResponse` unchanged.
5. Add unit tests to `tests/unit/admin-csv.test.ts`:
   - A test where `bookingsCsv` gets a row whose `patientName` is `Zoë Brontë`. It must return without throwing and contain the field `"Zoë Brontë"` byte-for-byte when encoded as UTF-8. This test must fail before the fix.
   - A test showing that an accented name starting with a formula character (for example `=Zoë`) still gets the `'` prefix, through both `csvField` and `bookingsCsv`.
6. Do not change existing tests, except to add the new cases.

## Acceptance criteria
1. `src/server/export/csv.ts` and `src/server/admin/http.ts` no longer contain `ExportEncodingError` or `assertAscii`. Verify with `git grep -n "ExportEncodingError\|assertAscii" -- src tests`, which should return nothing.
2. `bun run test:unit` passes and includes a test where `bookingsCsv` with patient name `Zoë Brontë` returns a string containing `"Zoë Brontë"`. Check this by reading `tests/unit/admin-csv.test.ts`.
3. That test fails on the base branch. Verify by checking out `origin/trial/zazencodes`'s `src/server/export/csv.ts` with the new test file in place: `bun run test:unit` should fail with `ExportEncodingError` / "Unsupported character in client name".
4. `tests/unit/admin-csv.test.ts` has a passing test where `csvField('=Zoë')` returns `"'=Zoë"`, and where `bookingsCsv` given a row with that name contains `"'=Zoë"`.
5. The existing unit tests in `tests/unit/admin-csv.test.ts` still pass unchanged. That covers the BOM bytes `EF BB BF`, the quoting, CRLF and the formula-leading cases.
6. In a running copy seeded from `tenants/acme.json`:
   - Sign in as `admin@acmephysio.test`. On the admin page, with a range that includes a Zoë Brontë booking, click "Export CSV" (`data-testid="admin-export"`). The browser downloads `bookings.csv` with status 200 instead of showing "Report unavailable".
   - The file starts with a UTF-8 BOM, has the same 8 column headers in the same order, and shows `Zoë Brontë` spelled exactly that way.
   - When the file is opened in a spreadsheet as UTF-8, the name reads "Zoë Brontë".
7. In the same running copy, requesting `/api/admin/export` while signed in as a patient (for example `patient1@patients.acmephysio.test`) still returns 403. Requesting it while signed out still returns 401.

## Out of scope
- Any other export or report: the JSON `/api/admin/reports` output, the summary report, and other files.
- Any change to how names are entered, validated or stored, including Unicode normalisation (NFC/NFD).
- Changing `csvField`'s formula-neutralisation rules, the columns, the column headers (including the "Patient" and "Practitioner" header wording), the quoting, the line endings or the response headers.
- Renaming the download file, adding encoding options, or adding an Excel-specific format.
- Changing the integration fixture names in `tests/helpers/admin-fixture.ts` or the existing integration tests.
- Editing the user guide or `docs/product.md`: both already describe the fixed behaviour.
- Anything under `.github/` or in `factory/checks.sh` / `factory/config.json`.

## Assumptions
- Proving the fix with unit tests on `bookingsCsv` is enough, as intake specified; no new integration test is needed. Reason: the failure comes entirely from `bookingsCsv`, and the factory's checks don't run the database tests on this machine.
- No user-guide update. Reason: `docs/user-guide/acme/07-exporting-bookings-to-csv.md` already says accented names display correctly, and nothing else about what staff see or do changes.
- `=Zoë` is a suitable accented formula-leading example. Reason: intake gave it as the example, and it exercises both behaviours in one value.
