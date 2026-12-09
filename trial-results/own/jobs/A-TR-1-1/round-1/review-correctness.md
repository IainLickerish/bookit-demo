PASS

## Summary
- Removes the ASCII guard and `ExportEncodingError`, so Zoë Brontë exports unchanged (UTF-8 with BOM); `csvField`, columns, BOM and CRLF are untouched.
- No leftover references to the removed names in src, tests, docs or scripts; the unused import and catch line in `http.ts` were deleted.
- Tests cover E1 (unit and integration via the fixture name), E2 (bytes and BOM), formula-leading names and the column header; no existing assertion was weakened.

## Details
- E1: the unit test fails without the fix, since `assertAscii` throws. The integration fixture name is now `Zoë Brontë`, so the first export test would return 500 without the fix. Row count and indexes are unchanged.
- E2: the test checks the BOM, the UTF-8 bytes and that the name is not folded to ASCII.
- Keep: the formula cases `=Zoë`, `+Zoë`, `-Zoë` and `@Zoë` are asserted. The header line pins the column order.
- The existing first unit test and the other integration assertions are unchanged. The log-privacy check still covers the accented name, because `ADMIN_PATIENT_NAMES` is used there.
- The user guide needs no change.
- I did not run the tests, as instructed.

## Optional
- The first new unit test uses a `let` plus `not.toThrow`; `expect(bookingsCsv(...)).toContain(...)` alone would be simpler.
