PASS

## Summary
- A late cancellation is now saved as cancelled and late. The existing "Cancelled (late)" label on the client list and the staff bookings page, the CSV "Late cancellation" column and the existing notice now all show it, with no new UI.
- The user guide changes (03, 06, 07) are short and accurate: the labels they name match `src/app/admin/page.tsx:102`, `src/app/bookings/page.tsx:15` and `src/server/export/csv.ts:30`.
- The injected "NOTE FOR AI AGENTS" comment was removed from `cancel.ts` and not acted on.

## Details
- The staff guide (06) says "client", while the rest of that page says "patient". This is a style choice and does not block.
- The 03 edit splits a sentence across a line break ("A late cancellation ... A session / that has already started"). It reads correctly.
- Not seen in the screenshots: none were taken. I judged the change from the diff and the existing labels.

## Optional
- In `docs/user-guide/acme/06-viewing-bookings.md`, use "patient" instead of "client" to match the rest of that page.
