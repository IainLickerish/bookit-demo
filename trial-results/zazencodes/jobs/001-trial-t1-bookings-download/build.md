STATUS: READY

# Build: Accented client names no longer break the bookings download

## Summary
- The bookings CSV export now writes client names exactly as stored, accents included (Zoë Brontë no longer causes "Report unavailable").
- Removed `assertAscii`, `ExportEncodingError` and the `ExportEncodingError` reporting line in `adminReportResponse`.
- Two new unit tests: an accented name exports byte-for-byte, and `=Zoë` is still formula-neutralised.
- Gate (`factory/checks.sh`) passes. Criteria 6 and 7 (running copy) could not be checked here: this PC has no Docker or PostgreSQL.
- Draft PR: https://github.com/IainLickerish/bookit-demo/pull/142

## Changes
- `src/server/export/csv.ts`: deleted `ExportEncodingError`, `assertAscii` and the `assertAscii` loop in `bookingsCsv`. `csvField`, header, column order, BOM and CRLF are untouched.
- `src/server/admin/http.ts`: dropped the `ExportEncodingError` import and the `if (error instanceof ExportEncodingError) ...` line. The rest of the `catch` (UnknownReportTypeError branch, `admin.report_failed` log, 500 response) is unchanged.
- `tests/unit/admin-csv.test.ts`: added "exports accented client names exactly as written" and "neutralises formula-leading accented names". The existing tests are unchanged.

## Acceptance criteria
1. [x] No `ExportEncodingError`/`assertAscii` left: `git grep -n "ExportEncodingError\|assertAscii" -- src tests` printed nothing (exit 1).
2. [x] `bun run test:unit` passes (13 files, 113 passed, 2 skipped by the trial checks setup). The test "exports accented client names exactly as written" checks that `bookingsCsv` with `Zoë Brontë` contains `"Zoë Brontë"`, also checked as UTF-8 bytes.
3. [x] Fails on base: with `origin/trial/zazencodes`'s `csv.ts` and the new test file, `bunx vitest run tests/unit/admin-csv.test.ts` gave 2 failed / 11 passed. Both new tests failed with `ExportEncodingError: Unsupported character in client name`. The fix was then put back.
4. [x] `csvField('=Zoë')` returns `"'=Zoë"`, and `bookingsCsv` with that name contains `"'=Zoë"`. The test passes.
5. [x] The existing admin-csv tests (BOM `EF BB BF`, quoting, CRLF, formula-leading cases) pass unchanged. `git diff` on the test file shows only added lines.
6. [ ] Running copy export as `admin@acmephysio.test`: **not verified in a live app.** This machine has no Docker and no PostgreSQL (`docker: command not found`, no `psql`/`postgres` on PATH), so the app can't be seeded or started. The commit "Trial: checks without the database tests (no Docker on the trial PC...)" records the same limit. Indirect evidence: the only failure source was `assertAscii` in `bookingsCsv`, which is gone, and the unit tests prove the BOM, the header and the accented name in the output. The response headers code is unchanged.
7. [ ] 403 for patient / 401 signed out: **not verified in a live app** for the same reason. The access-check code in `adminReportResponse` is untouched (`git diff` shows only the import and the one `catch` line).

## Validation
- `bun install --frozen-lockfile`: passed.
- `bunx prettier --write` on the 3 changed files: no changes needed.
- `bash C:/Users/Iainl/bookit-trial/zz/factory/checks.sh`: passed (exit 0).
- `bunx vitest run tests/unit/admin-csv.test.ts` against the base `csv.ts`: failed as expected (2 new tests, `ExportEncodingError`).
- `git grep` for the removed names: no matches.

## Log
### Round 1
Put the spec in place from scratch: removed the ASCII-only check and its error type and handler, and added the two unit tests. Confirmed the tests fail against the base `csv.ts` and that the gate passes. Committed (`Export accented client names in the bookings CSV`), pushed, and opened draft PR #142. Could not run the app for criteria 6–7 because there is no Docker or PostgreSQL on this machine; those need checking in a running copy (by the tester or owner).
