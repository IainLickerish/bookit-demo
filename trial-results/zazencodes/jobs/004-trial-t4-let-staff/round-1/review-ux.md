VERDICT: PASS

## Summary
- Reviewed the change by reading the diff, spec and build notes. I could not run the app: this PC has no PostgreSQL or Docker, so the pages were not opened in a browser.
- `/admin/blocks` follows the existing staff page pattern: `requireAdmin()` on the page and both actions, a notice and an error area, a back link, and an empty state.
- Refused saves keep the entered values (UX-5), and the messages say what happened and what to do next (WR-6) in UK English with no em dashes.
- The affected-sessions list uses the `formatSlot` date format and says the sessions stay booked and the clinic should contact the clients.
- The client path is simple: blocked times are not offered, `/book/<id>` shows the existing "no longer available" message, and a posted booking gets the new `slot_blocked` refusal.

## Findings
None.

## Notes
- Running-copy checks (criteria 6 to 12) are still unverified visually. They are worth a quick look once a database is available. Check the form at phone width: the grid is `sm:grid-cols-2`, so it is one column on a phone.
- "Remove block" acts at once with no confirmation. The spec accepts this because it only frees time.
- Link text "Back to bookings" differs slightly from the "Clinic bookings" page title. It is clear enough.
- The error, notice and list have `role` attributes, and every input is inside a `<label>`. Accessibility looks fine from the markup.
