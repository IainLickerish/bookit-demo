VERDICT: PASS

## Summary
- Round 1 adds staff-only `/admin/blocks` (page plus two server actions), a `practitioner_block` table, and server-side refusal of booking or moving into blocked time.
- The page and both actions call `requireAdmin()` before doing anything else, so clients and signed-out visitors cannot read or change blocks (EN-4).
- The block check runs on the server inside the booking/move transaction after a `FOR SHARE` practitioner lock, so a client cannot get around it by posting the form directly.
- Input goes through Zod (uuid, local date, `HH:MM`), all queries are Drizzle-parameterised, and the redirect targets are fixed paths. No secrets, real data or new packages.

## Findings
None.

## Notes
- `src/app/admin/blocks/actions.ts:23-30`: the entered form values are echoed back through the query string and rendered as React `defaultValue`s. React escapes them, and only the four known fields are copied, so this is not an XSS or open-redirect vector. The `error` code is only shown through the fixed `BLOCK_ERRORS` map (`Object.hasOwn` lookup), so it can't inject arbitrary text.
- `src/app/admin/blocks/page.tsx:18-24`: `?block=<id>` lets any staff member list the clients booked inside any block. That fits the single-clinic staff role and the uuid is checked with `isUuid`. Client names stay out of URLs and logs; logs record only ids and counts.
- Lock order: `rescheduleBooking` locks the booking row and then takes the practitioner `FOR SHARE`. `createBlock` takes only the practitioner `FOR UPDATE`. There is no lock cycle, so no new deadlock path. Under READ COMMITTED, the `isSlotBlocked` statement after the lock sees a block that has just been committed.
- CSRF protection for the server actions comes from Next.js's built-in origin check, as with the existing settings action. There is no rate limit, but these endpoints are staff-only.
- The database concurrency test has not been run yet (no Docker on the build PC). It is the only proof that the lock works as intended at runtime.
