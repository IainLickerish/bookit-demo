VERDICT: PASS

## Summary
- The branch removes the ASCII-only check (`assertAscii` / `ExportEncodingError`) from the bookings CSV export, so names like "Zoë Brontë" export instead of failing.
- Staff-only access (401 signed out, 403 non-admin) in `adminReportResponse` is unchanged.
- CSV formula neutralisation (`csvField`) and RFC 4180 quoting are unchanged and still apply to accented names. A new test covers `=Zoë`.
- No new endpoints, dependencies, secrets or logging of personal data.

## Findings
None.

## Notes
- The ASCII check was not a security control. `practitionerName` and `phone` never went through it, and every field still goes through `csvField`, which quotes it and prefixes values that start with `=`, `+`, `-`, `@`, tab, CR or LF (after optional whitespace or control characters) with `'`. JS `\s` with the `u` flag also covers Unicode spaces such as U+00A0 and U+3000, so a leading non-ASCII space can't hide a formula character.
- Non-ASCII names can now include bidi control or zero-width characters (for example U+202E), which could make a name look different in a spreadsheet. That is display spoofing of a name the client typed in, not code execution, and name input validation is out of scope here. It could be looked at as a separate improvement to name validation.
- The removed `reportError(..., { operation: 'admin.export' })` call sent only a fixed message with no personal data. Removing it changes nothing about data exposure. The catch block still logs only the event name, not the error.
- Criteria 6 and 7 (live 200 / 403 / 401) were not run on this machine. The access-check code is byte-for-byte unchanged, and the existing integration tests in `tests/integration/admin-reports.int.test.ts` cover it.
