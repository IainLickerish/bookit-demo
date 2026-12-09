PASS

## Summary
- Staff page `/admin/blocks` is clear: physiotherapist, date, From, Until, "Block time", and a list of blocks with "Remove block". It is linked from `/admin`, and the wording is session/physiotherapist, UK English and sentence case.
- Affected clients are shown under each block as "Still booked in this time (not cancelled)", and the notice after blocking tells staff to contact them. Clients are refused with a plain "Sorry" message that says what to do.
- Messages live in `messages.ts` and `errors.ts` and the user guide is updated, as the project rules ask. No screenshots were available, so this is judged from the code.

## Required
None.

## Optional
- `src/app/messages.ts` `blocked_with_bookings` is two sentences with a semicolon; WR-5 prefers one short sentence. Consider "Time blocked. Some sessions are still booked." and let the list below carry the instruction.
- The affected list shows only the client's name and session time. Adding a phone number, if the bookings table already holds it, would save staff a lookup when they phone people.
- "Remove block" acts at once with no confirmation. It is easily reversed, so this is acceptable.
