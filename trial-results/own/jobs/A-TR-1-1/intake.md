ACCEPT

## Summary
- Cause is clear: `bookingsCsv` in `src/server/export/csv.ts` throws `ExportEncodingError` for any non-ASCII patient name (`assertAscii`), so the export route returns a 500 "Report unavailable" for names like Zoë Brontë.
- Fix is to drop the ASCII guard so names are written as they are. The file is already UTF-8 with a BOM, and the formula guard in `csvField` stays as is.
- Small and local. Nothing stored changes, and the header and column order stay the same.

RISK: low
SURFACES: none
PAGES: /admin

## Notes
- Remove `assertAscii` and `ExportEncodingError` from `src/server/export/csv.ts`. Also remove the `ExportEncodingError` import and its `reportError` branch in `src/server/admin/http.ts` (line 4 and line 67). EN-3 says to delete what the change replaces.
- Keep `csvField` formula neutralisation for values starting with `=`, `+`, `-` or `@`. Keep the columns, the BOM and the CRLF endings unchanged.
- Existing unit test `tests/unit/admin-csv.test.ts` uses ASCII-folded names ("Zoe Bronte"). Add a test that uses "Zoë Brontë" and checks the output contains the name unchanged and does not throw. Add a check for the byte-level UTF-8 encoding (BOM and the "ë" bytes). Also check a name like "=Zoë" is still prefixed. Do not weaken existing tests.
- An integration test in `tests/integration/admin-reports.int.test.ts` may be worth extending with an accented patient (use a `.test` address, per EN-5). Run it only if the database is available.
- `docs/user-guide/acme/07-exporting-bookings-to-csv.md` already tells staff to open the file as UTF-8. Check whether it mentions the limitation, and update it only if it does (EN-2). No wording change is expected.
- Spreadsheet display: the BOM is already there, so Excel opens it as UTF-8. No other change is needed.
