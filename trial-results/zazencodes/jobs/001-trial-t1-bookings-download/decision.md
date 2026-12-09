APPROVE

## Summary
- Fixes issue #136: the bookings CSV download failed ("Report unavailable") for any week that included a client with an accented name, such as Zoë Brontë.
- The cause was an ASCII-only check (`assertAscii` / `ExportEncodingError`) in `src/server/export/csv.ts`. The fix deletes it, along with its one handler line in `src/server/admin/http.ts`.
- Formula-safety, columns, quoting, BOM, CRLF, response headers and the staff-only access check are unchanged in the diff.
- Two new unit tests: Zoë Brontë exports exactly as written, and `=Zoë` still gets the `'` prefix. The gate passed, and both reviews passed with no findings.

## Why
This is a small change that only deletes code, plus tests, and it stays inside intake's Scope. It touches no auth logic, schema, dependency, CI or product decision. The access-check code and `csvField` are byte-for-byte unchanged. The ASCII check was never a security control: other fields never went through it, and every field still goes through `csvField`.

## Acceptance criteria
1. No `ExportEncodingError` / `assertAscii` left: met. I ran `git grep` across the whole repo and it found nothing.
2. `bun run test:unit` passes and includes the Zoë Brontë test: met. The round-1 checks show 113 passed. I read the test and re-ran `tests/unit/admin-csv.test.ts` myself: 13/13 passed.
3. The new test fails on base: met, going by build.md. With the base `csv.ts`, the 2 new tests failed with `ExportEncodingError: Unsupported character in client name`. That fits the diff, since the base code throws on any non-ASCII name.
4. `csvField('=Zoë')` returns `"'=Zoë"`, and `bookingsCsv` output contains it: met. I read the test and ran it.
5. The existing CSV tests pass unchanged: met. The diff on the test file only adds lines.
6. The download works in a running copy: met by the code, but not tried in a live app (the trial PC has no Docker or PostgreSQL). The only failure path was removed. The route still sends `text/csv; charset=utf-8` with the attachment header, and `bookingsCsv` still writes the BOM and the same 8 headers. I read both in the worktree.
7. Requests from a patient get 403 and signed-out requests get 401: met by the code, but not tried live. The access-check block in `adminReportResponse` is untouched, and the existing integration tests cover it.
