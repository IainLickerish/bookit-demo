ACCEPT

## Summary
- Buildable as written: a new staff-only "time block" (practitioner, date, start/end) that hides/refuses slots in the block, lists affected clients without cancelling, and can be removed.
- Touches the booking rules, a new table and migration, and staff permissions, so risk is high.
- Emailing affected clients is out of scope.

RISK: high
SURFACES: ui, security, data
PAGES: /admin, /book, /slots

## Notes
- Data: add a new table (e.g. `practitioner_block`: id, practitioner_id, starts_at, ends_at, created_at) in `src/db/schema.ts`, with a new migration from `bun run db:generate` (EN-7). It is additive, so the previous app version still works. State in the PR what it changes and how to undo it (drop the table). Check ends_at > starts_at.
- Slots are rows in `slot` (`src/server/slots/queries.ts`, `day-view.ts`). Exclude blocked slots from `listAvailableSlots`. Also refuse them in `src/server/bookings/book.ts` and `reschedule.ts` (server-side check, same transaction as the booking, so a race with a new block cannot slip through). Add a refusal to `src/server/bookings/errors.ts` with wording in the clinic's style.
- Reading of E2: treat any slot that overlaps the block as blocked (a slot only partly inside should not be bookable). Mention this in the PR.
- E3: when a block is created, list the confirmed bookings in the time (client name, time) using the existing staff bookings queries (`src/server/admin/bookings.ts`). Do not cancel them. Staff must also be able to see this for existing blocks. Existing bookings stay as they are.
- Staff UI goes under `src/app/admin/` with form actions, using the shared notice/alert messages in `src/app/messages.ts`. Convert the entered date and times with the clinic time zone helpers (`src/lib/time.ts`), not `new Date()`. Validate with Zod: end after start, valid date, practitioner exists.
- EN-4: every block action must check staff on the server (see `src/server/admin/context.ts`), and clients never see other people's bookings. Tests should cover a client being refused.
- Show client names only to staff and keep test emails ending in `.test` (EN-5).
- Tests (EN-6): unit tests for validation and overlap; database tests for booking into a blocked slot, a block over existing bookings, removal making the slot bookable again, and concurrent block and booking.
- Update the clinic's user guide in `docs/user-guide/acme/` (EN-2). Use "physiotherapist" and "session" in wording.
