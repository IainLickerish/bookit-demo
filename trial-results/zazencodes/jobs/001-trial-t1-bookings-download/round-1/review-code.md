VERDICT: PASS

## Summary
- The bookings CSV no longer rejects non-ASCII client names. `assertAscii`, `ExportEncodingError` and its reporting line in `adminReportResponse` are removed, so Zoë Brontë no longer gives "Report unavailable".
- The rest of the export is unchanged: `csvField` formula neutralisation, quoting, header, column order, BOM, CRLF, response headers and the admin-only access check.
- Two unit tests were added to `tests/unit/admin-csv.test.ts`: accented names export exactly as written, and `=Zoë` still gets the `'` prefix. The existing tests are untouched.
- `git grep` finds no remaining `ExportEncodingError` or `assertAscii` in `src` or `tests`. The worktree is clean.
- The running-copy checks (spec criteria 6 and 7) were not run by the builder because the trial PC has no Docker or PostgreSQL. They remain for the tester or owner.

## Findings
None.

## Notes
- `tests/unit/admin-csv.test.ts` (the accented-name test): the `Buffer.from(csv, 'utf8').includes(...)` assertion adds a byte-level check next to `toContain`. Both check the same string, so it is harmless, but either would do.
- `tests/integration/admin-reports.int.test.ts:39` is titled "exports fictional ASCII names". The title is still accurate for the fixture, and the spec puts that file out of scope, so leave it.
- Criteria 6 and 7 of the spec (download in a running copy, and 403/401 for patient and signed-out requests) are unverified. The code paths for both are untouched in the diff, so the risk is low.
- The commit trailer names a different Claude model from the builder's log. That is the builder's attribution and is not a review finding.
