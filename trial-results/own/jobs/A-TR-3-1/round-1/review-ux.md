PASS

## Summary
- The confirmation email, five pages, three refusals and the Acme guide now say "session". A search of the checkout finds no "appointment" left in `src/`, `tenants/` or `docs/user-guide/`.
- The wording reads naturally, with correct articles ("a session"), UK English and no em dashes. Only the text changed: keys, statuses and `data-testid` values are untouched.
- Tests prove the change (the changed email assertion and the new `clinic-words.test.ts`), and none were weakened.

## Details
- No screenshots were provided, and the change is text only, so I judged it from the diff.
- `slot_not_found` now reads "That slot does not exist." That is plain and allowed by WR-2.
- The admin column header "Session" holds the session's date and time, so it fits.
- Remaining "appointment" in `README.md`, `docs/product.md`, the guides and three test titles is out of scope in the spec. It is not seen by clients or staff.

## Required
None.

## Optional
- The admin table headers read "Patient / Practitioner / Session". AGENTS.md says "physiotherapist", not "practitioner", but this is existing wording outside this request.
