DECISION: ACCEPT
RISK: high
SURFACES: ui, security
RESCOPED: no

## Summary
- Accepted: staff can block a physiotherapist's time on one day, and clients cannot book or move into it.
- BookIt has nothing like this today. Slots come only from each physiotherapist's working hours, and booking only checks that the slot exists and is free.
- Rated high risk because it needs a new database table and migration, and it changes how booking and moving a booking decide whether a time is free, including when two requests arrive at once.
- Emailing affected clients is left out, as the issue asks. Blocks that run across several days or repeat are also left out.

## Scope
Build, for clinic staff only:

- **Block time.** A staff page, reached from the clinic bookings page, where staff choose an active physiotherapist, a date in the clinic's time zone, and a start and end time, then save the block. Refuse an end time that is not after the start time, and a block that has already ended. Use the clinic's own wording, for example "physiotherapist".
- **List and remove blocks.** The same page lists upcoming blocks (physiotherapist, date, times) with a Remove button for each. Once a block is removed, its time can be booked again. Messages shown after an action go in the shared messages file.
- **Clients cannot book blocked time.** A slot is blocked when any part of it overlaps a block for that physiotherapist. Blocked slots do not appear in the free times clients see, and booking one or moving a booking into one is refused on the server with a new refusal in the shared booking-errors list, even if the client goes to the slot's address directly. Checking for blocks must be part of the same database transaction as booking or moving, so that a block saved at the same moment as a booking cannot leave a new booking inside it. The spec writer should choose a locking approach, for example locking the physiotherapist's row in both places.
- **Show affected clients.** After a block is saved, if confirmed bookings already sit inside it, show staff a list of them (client name and session time, shown with the shared time formatting). They stay booked. Nothing is cancelled or emailed.
- **Who may do this.** The block and remove actions check on the server that the person is staff. Clients get no access, as the existing staff pages already require.
- Update the Acme user guide with a short staff section on blocking time, and note for clients that some times may be unavailable.

Left out: emailing or cancelling affected clients; blocks that cover several days, repeat, or cover the whole clinic; editing a block (staff remove it and add a new one); listing past blocks.

## Why
Free times today depend only on whether a slot has a confirmed booking (the `noConfirmedBooking` check in `src/server/slots/queries.ts`, used by `bookSlot` and `rescheduleBooking`). Blocking therefore needs a new stored record and a check in those same paths, and it fits PR-1, which is about keeping the clinic's diary accurate. The four "fixed" points in the issue all depend on the same block record and are each small, so they make one coherent pull request. Risk is high because of the migration (EN-7) and the race between saving a block and saving a booking (PR-6, PR-8).

## Questions
