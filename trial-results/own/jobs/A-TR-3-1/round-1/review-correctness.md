PASS

## Summary
- Every spec change is in the diff: confirmation email, five pages, three refusals, two comments, and the guide (text, titles, three renames). A search of src, docs/user-guide, tenants, scripts and drizzle finds no remaining "appointment".
- Only wording changed: error keys, statuses, routes and testids are untouched.
- Tests: the one assertion change is the one the request changes, plus new not-appointment checks. The new clinic-words.test.ts covers pages, refusals and the guide, and each test fails on the old code. No test was weakened or skipped.

## Details
- Articles are right ("a session"). The guide front matter format is unchanged and the renames keep the numeric prefixes.
- The three remaining test titles that say "appointment" are the ones the spec leaves out of scope.

## Optional
- None.
