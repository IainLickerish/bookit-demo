APPROVE

## Summary
- Fixes the error page: the bookings download no longer refuses patient names with accents (such as Zoë Brontë). The file is still UTF-8 with a BOM, and the columns and formula protection are unchanged.
- Round 1 checks pass (typecheck, lint and unit tests), and the correctness review passes. The change stays inside the work order: 2 source files and 3 test files under `src/**` and `tests/**`.
- The database (integration) tests were updated but not run, because this machine has no Docker or test database. Run them during the independent check.

## What I checked
- I read AGENTS.md and the job folder: work-order, intake, spec, flags, and round-1 build, checks, review and diff. There are no feedback files.
- The diff deletes `ExportEncodingError` and `assertAscii` and the one branch in `src/server/admin/http.ts` that handled the error (EN-3). `csvField`, the header array, the BOM and the CRLF joins are unchanged. No references to the removed code are left in `src` or `tests`.
- I spot-checked E1 and E2 myself. `tests/unit/admin-csv.test.ts` passes (18/18) with the fix. With the original `csv.ts` restored, the 7 new cases fail: E1, E2, the header line and the four formula-leading names. So the tests prove the change (EN-6). I put the fixed file back afterwards, and the worktree is clean.
- The route sends the string with `text/csv; charset=utf-8`, so the accented name reaches the download as UTF-8 bytes after the BOM.
- Example coverage:
  - **E1:** covered by a unit test, plus the integration test through the fixture name `Zoë Brontë`.
  - **E2:** covered by a unit test of the BOM, the UTF-8 bytes for "ë" and no ASCII folding.
  - **Keep (formula guard):** `=Zoë`, `+Zoë`, `-Zoë` and `@Zoë` are still prefixed with `'`.
  - **Keep (columns):** a test now pins the exact header line.
- No existing assertion was weakened. Only the integration test's title changed, from "ASCII names" to "names, including accented ones". It now checks the case that was reported.
- The user guide (`07-exporting-bookings-to-csv.md`) already tells staff to open the file as UTF-8 so accented names show correctly, so no edit is needed (EN-2).
- There are no database, package, tenant or `.github/` changes.

## For the person checking
- **Try first:** as staff, on `/admin`, download the bookings for a week that has a booking for a patient named Zoë Brontë, then open the file in a spreadsheet. The download should work, not show "Report unavailable", and the name should read exactly "Zoë Brontë".
- **Also try:** a patient whose name starts with `=`, `+`, `-` or `@`. That name should appear with a leading `'` in the spreadsheet and should not run as a formula.
- **Run the database tests:** `bun run test:integration`, with Docker or `BOOKIT_TEST_DATABASE_URL`. They were not run in this round. The first test in `tests/integration/admin-reports.int.test.ts` now does the full download with Zoë Brontë and checks that the name stays out of the logs.
- **Flags:** flags.md lists none.
- **Not covered by the examples:**
  - The fix allows every non-ASCII character in patient names, not only accented Latin letters: for example, other scripts and emoji. This matches E2, which asks for names spelled exactly as on screen.
  - Older Excel versions opened by double-click rely on the BOM, which was already there.
  - The two POSIX-only unit tests are still excluded on this Windows machine (commit 6e2bc6e), as before. This change does not affect them.
