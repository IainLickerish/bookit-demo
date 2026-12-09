DECISION: ACCEPT
RISK: low
SURFACES: security
RESCOPED: no

## Summary
- Bug report: the staff bookings download fails for any week that has a client whose name has an accent, such as Zoë Brontë.
- Found the cause: the CSV export refuses any client name with a non-ASCII character, and the refusal shows up as "Report unavailable".
- The download is already sent as UTF-8 with a byte-order mark, so spreadsheets can show accented names correctly once the refusal is gone.
- Accepted as one small fix. The spreadsheet-safety handling and the columns stay as they are.

## Scope
Build:
- Staff can download the bookings CSV for any range or filter, including weeks with client names that have accents or other non-ASCII letters (for example Zoë Brontë, José, Søren, names in other scripts). The download no longer fails because of a name.
- Names appear in the file exactly as stored. Nothing is stripped, transliterated or replaced. The file stays UTF-8 with its leading byte-order mark and the `text/csv; charset=utf-8` header, so Zoë Brontë opens as "Zoë Brontë" in a spreadsheet.
- Remove the ASCII-only check and its now-unused error type and error-reporting branch, rather than leaving dead code (EN-3).
- Tests: a unit test showing an export with "Zoë Brontë" succeeds and contains the name unchanged, which fails before the fix. Also a test for an accented name that starts with a formula character (for example "=Zoë"), to show it is still neutralised.

Keep unchanged:
- Values starting with =, +, - or @ (including after leading whitespace or control characters) are still made spreadsheet-safe in the same way.
- Column headers and order, quoting, line endings, the BOM, the response headers and the staff-only access check.

Left out: other exports or reports, and any change to how names are entered or stored.

## Why
`src/server/export/csv.ts` has an `assertAscii` check on every `patientName`. It throws `ExportEncodingError`, and `src/server/admin/http.ts` turns that into a 500 "Report unavailable". That explains why only weeks containing Zoë Brontë fail. The same file already writes a UTF-8 BOM and the response declares `charset=utf-8`, so removing the check is a small, contained fix. The existing formula-neutralisation in `csvField` and its tests in `tests/unit/admin-csv.test.ts` cover what must be kept. I've marked it `security` only because the change is in the code that makes untrusted text safe for spreadsheets.

## Questions
