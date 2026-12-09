SPEC

## Summary
- Wording only: replace "appointment" with "session" in the confirmation email, five pages, three booking refusals, two code comments and the Acme user guide (text, titles and the names of three files).
- One existing assertion changes, because the request changes what it checks. One new unit test file shows that no page, refusal or guide article uses "appointment".
- No logic, data, status codes, error keys, routes or `data-testid` values change, so booking, moving and cancelling work exactly as they do today.

## Rules followed
- AGENTS.md: "session and physiotherapist, not appointment or doctor"; EN-2 (update `docs/user-guide/acme/` with the change); EN-3 (no new layers); EN-6 (tests that fail without the change).
- `docs/guides/writing.md`: WR-1 (UK English), WR-2 ("slot" is fine in the app), WR-3 (sentence case), WR-8 (no em dashes), WR-9 (use the clinic's words and keep the guide in step).
- Path limits: every file below is under `src/**`, `tests/**` or `docs/**`.

## Changes

Change only the text listed. Fix the article as well: "an appointment" becomes "a session", never "an session".

### E1: confirmation email
- `src/server/notifications/confirmation.ts:35`
  - `Your appointment at ${settings.clinicName} is confirmed.` becomes `Your session at ${settings.clinicName} is confirmed.`
  - The subject (`Booking confirmed: …`) and all other lines stay as they are.

### E2: pages and the refusals shown on them
| File | Now | Becomes |
|---|---|---|
| `src/app/slots/page.tsx:19` | `<h1>Book an appointment</h1>` | `<h1>Book a session</h1>` |
| `src/app/bookings/page.tsx:82` | `You have no upcoming appointments.` | `You have no upcoming sessions.` |
| `src/app/bookings/[bookingId]/reschedule/page.tsx:44` | `<h1>Reschedule your appointment</h1>` | `<h1>Reschedule your session</h1>` |
| `src/app/admin/page.tsx:88` | `<th scope="col">Appointment</th>` | `<th scope="col">Session</th>` |
| `src/app/admin/settings/page.tsx:47` | `Existing appointment times stay fixed;` | `Existing session times stay fixed;` |
| `src/server/bookings/errors.ts:4` (`not_a_patient`) | `Only patients can book appointments.` | `Only patients can book sessions.` |
| `src/server/bookings/errors.ts:8` (`slot_not_found`) | `That appointment slot does not exist.` | `That slot does not exist.` |
| `src/server/bookings/errors.ts:36` (`booking_already_started`) | `That appointment has already started, so it cannot be changed online.` | `That session has already started, so it cannot be changed online.` |

In `errors.ts`, change only the `message` strings. Keys and `status` values stay the same.

Code comments, so that a search of `src/` finds no "appointment" (they are not visible to anyone, but EN-3 favours one vocabulary):
- `src/server/bookings/rules.ts:47-48`: "the appointment starts in" becomes "the session starts in"; "An appointment that has" becomes "A session that has".
- `src/server/slots/generate.ts:27`: "Appointment slots of one practitioner" becomes "Session slots of one practitioner".

### E3: the Acme user guide (`docs/user-guide/acme/`)
Rename with `git mv` so the history follows the files. Nothing in the repository links to the old names: `tests/unit/tenants.test.ts` only counts the files, sorts them and checks the `id:` in each, and the numeric prefixes keep both the sort order and the ids.
- `02-booking-an-appointment.md` becomes `02-booking-a-session.md`. Front matter `title: Booking a session`. Body line 11: "Check the appointment details" becomes "Check the session details".
- `03-cancelling-an-appointment.md` becomes `03-cancelling-a-session.md`. Front matter `title: Cancelling a session`. The body already says "session".
- `04-rescheduling-an-appointment.md` becomes `04-rescheduling-a-session.md`. Front matter `title: Rescheduling a session`. The body already says "session".
- `01-getting-started.md:12`: "review your appointments" becomes "review your sessions". Line 9, "arrange sessions with your physiotherapist", stays exactly as it is, because a test checks it.
- `05-confirmation-emails.md:11`: "appointment date and local time" becomes "session date and local time". Line 16: "your current appointment status" becomes "your current session status".
- `06-viewing-bookings.md:13`: "no appointments match" becomes "no sessions match". Line 16: "Patients see their own appointments" becomes "Patients see their own sessions".

Keep the front matter format exactly as it is (`id`, `tenant`, `title`, `audience`, in that order), because the tenants test matches it with a regex.

## Tests
Run `bun run typecheck`, `bun run lint`, `bun run test:unit` and `bun run format`.

1. **E1** in `tests/unit/confirmation.test.ts`, test "confirms the slot in the clinic time zone…":
   - Change line 54 to `expect(email.text).toContain('Your session at Test Physio Clinic is confirmed.');`. EN-6 allows this because the request changes what the line checks.
   - Add `expect(email.text).not.toMatch(/appointment/i);` and `expect(email.subject).not.toMatch(/appointment/i);`.
   - Without the change, both the `toContain` and the new `not.toMatch` fail.
2. **E2** in a new file, `tests/unit/clinic-words.test.ts` (`describe('the clinic\'s words: session, not appointment (TR-3)')`):
   - Test "no page says appointment": read every `.ts`/`.tsx` file under `src/app` (`readdirSync('src/app', { recursive: true })`, as `tests/unit/tenants.test.ts` reads relative to the repository root) and assert that none matches `/appointment/i`. Give the failing file name in the assertion message, for example `expect(offenders).toEqual([])`.
   - Test "no booking refusal says appointment": `Object.values(BOOKING_ERRORS)` from `@/server/bookings/errors`, and assert that no `message` matches `/appointment/i`. The `src/app` scan already covers `src/app/messages.ts`, which is clean today.
3. **E3** in the same new file, test "the user guide says session, not appointment": for every file in `docs/user-guide/acme`, assert that neither the file name nor the content matches `/appointment/i`.
- Each new test fails on the current code and passes after the change.
- **Keep**: leave every other test as it is. The existing tests already cover booking, moving and cancelling; `booking-rules.test.ts` checks error codes and statuses, not wording, so it passes without change.

## Keep (unchanged)
- Booking, rescheduling and cancelling logic; routes; HTTP status codes; `BOOKING_ERRORS` keys; `data-testid` values; email subject and sender; CSV export columns (they contain no "appointment"); database schema (no migration).

## Out of scope
- `README.md`, `AGENTS.md`, `docs/product.md`, `docs/guides/*.md` and `starterpack-trial/`. These are engineering and product documents, not pages or the clinic's user guide, and the guides use the word only to say "not an appointment". Changing `AGENTS.md` would also change the project's rules.
- Test titles that use the word (`booking-rules.test.ts:38`, `slot-generation.test.ts:75`, `time.test.ts:25`). They are optional and not visible to anyone. Leave them so the diff stays focused. If the builder does rename them, change only the title and never an assertion.

## Assumptions
- `slot_not_found` becomes "That slot does not exist." rather than "That session slot does not exist.", because WR-2 allows "slot" and the shorter wording reads more plainly. (product)
- The admin table column header becomes "Session", the nearest equivalent of "Appointment". It holds the session's date and time. (product)
- The three guide files are renamed as well as retitled, because E3 says "never appointment", and nothing links to the old file names.
- The two code comments are changed for consistency. This is harmless and stays inside `src/**`.
- E2 is proved by scanning the source files, not by rendering pages, because the project has no browser tests (AGENTS.md: "There are no browser tests").
- No change to `docs/product.md` or the README, because they are not what clients or staff see in BookIt. (product)
