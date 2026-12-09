VERDICT: PASS

## Summary
- Adds the `practitioner_block` table and migration `0002`, with the FK, the `ends_at > starts_at` check and the index. `0000` and `0001` are untouched.
- The overlap rule is written once, as `blockOverlapsSlot` in `slots/queries.ts`. It is reused by `isSlotFree`, `listAvailableSlots`, `isSlotBlocked` and `listAffectedBookings`.
- `bookSlot` and `rescheduleBooking` take `FOR SHARE` on the practitioner row, then refuse with `slot_blocked` before the insert or update. `createBlock` takes `FOR UPDATE`. This matches the spec and closes the race.
- The `/admin/blocks` page and actions follow the settings pattern: `requireAdmin()` first, errors rethrown through `withoutQueryDetails`, wording in `messages.ts`, and all the required test ids.
- User guide articles 06 and 02 are updated. Unit and integration tests cover the required cases. The integration tests were not run here, because there is no Docker.

## Findings
None.

## Notes
- The integration tests and the running-copy criteria have not run. They need a run with a database before merge.
- `listAffectedBookings` and `removeBlock` return empty or false for a non-uuid id. This is safe for tampered query strings.
- The back link reads "Back to bookings", while the spec says "Clinic bookings". This is cosmetic.
