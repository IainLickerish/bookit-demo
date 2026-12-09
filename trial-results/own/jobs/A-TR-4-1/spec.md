SPEC

## Summary
- Add a `practitioner_block` table (new migration 0002) and a staff-only page at `/admin/blocks` where staff block a physiotherapist's time (physiotherapist, date, from, until), see the confirmed sessions already booked inside each block (they are not cancelled), and remove a block.
- Booking and rescheduling skip and refuse any slot that overlaps a block. The check runs inside the booking transaction, under a lock on the practitioner row, so a booking and a new block that happen at the same time cannot both slip through.
- Tests: unit tests for block input validation, and a new database test file covering E1 to E4, a client being refused, and concurrency. Two user guide articles get updated (06 and 02).

## Scope and limits
Allowed paths: `src/**`, `tests/**`, `docs/**`, `drizzle/**`. `tenants/**` and `scripts/**` are not needed. Do not touch `.github/`. No new packages. Emailing affected clients is out of scope: send no email.

## 1. Data (`src/db/schema.ts`, `drizzle/`)
Add after `slots`:

```ts
export const practitionerBlocks = pgTable(
  'practitioner_block',
  {
    id: uuid('id').primaryKey(),
    practitionerId: uuid('practitioner_id').notNull().references(() => practitioners.id),
    startsAt: instant('starts_at').notNull(),
    endsAt: instant('ends_at').notNull(),
    createdAt: instant('created_at').notNull(),
  },
  (t) => [
    index('practitioner_block_practitioner_ends_idx').on(t.practitionerId, t.endsAt),
    check('practitioner_block_ends_after_start', sql`"ends_at" > "starts_at"`),
  ],
);
export type PractitionerBlockRow = typeof practitionerBlocks.$inferSelect;
```

Run `bun run db:generate`. It should produce `drizzle/0002_<name>.sql` along with its snapshot and journal entry. Read the SQL: it should contain only `CREATE TABLE`, the FK, the check and the index. Do not edit migrations 0000 and 0001. The change only adds a table, so the previous app version keeps working. The PR must say: "Adds an empty table `practitioner_block`; existing bookings, slots and users are untouched. Undo: `DROP TABLE practitioner_block;` and remove the 0002 journal entry." (EN-7)

## 2. Slot-side blocking (`src/server/slots/`)
New file `src/server/slots/blocks.ts`:

- `slotIsBlocked`: an SQL `exists` fragment, written the same way as `noConfirmedBooking` in `queries.ts`. It is true when some row has `practitioner_block.practitioner_id = slot.practitioner_id and practitioner_block.starts_at < slot.ends_at and practitioner_block.ends_at > slot.starts_at`. That is an overlap test, not containment (see Assumptions).
- `assertSlotNotBlocked(tx: Executor, slot: { practitionerId: string; startsAt: Date; endsAt: Date }): Promise<void>`:
  1. Lock the practitioner row with `select id from practitioner where id = $1` and `.for('share')`. Concurrent bookings share this lock. Block creation takes `no key update`, which conflicts with it (see §3).
  2. Query `practitioner_block` for an overlapping row for that practitioner. If one exists, `throw new BookingError('slot_blocked')`.

Edit `src/server/slots/queries.ts`:
- `listAvailableSlots`: add `not(slotIsBlocked)` (or `notExists(...)`) to the `where`. This also covers `/slots` and the reschedule page through `loadDayView`. `day-view.ts` needs no change.
- `isSlotFree`: also require the slot not to be blocked, so `/book/[slotId]` shows the existing "This time is no longer available." for a blocked slot.
- Leave `findBookableSlot` unchanged. A blocked slot still exists, so it must not produce `slot_not_found`.

## 3. Booking refusal (`src/server/bookings/`)
- `errors.ts`: add `slot_blocked: { status: 409, message: 'Sorry, that time is no longer available. Please choose another.' }`. This follows WR-6 and gives clients no reason, which keeps staff matters private.
- `book.ts`: after `assertSlotBookable(...)`, call `await assertSlotNotBlocked(tx, slot)` (same transaction, before the insert).
- `reschedule.ts`: after `assertSlotBookable(target.startsAt, ...)`, call `await assertSlotNotBlocked(tx, target)`.
- `SlotView` already carries `practitionerId`, `startsAt` and `endsAt`, so no query change is needed.
- `src/app/bookings/actions.ts` needs no change. `refusalCode` and `errorText` already handle any `BookingErrorCode`.

## 4. Staff blocks (`src/server/admin/`)
Extend `listAdminBookings` in `src/server/admin/bookings.ts` with an optional 4th parameter `during?: { startsAt: Date; endsAt: Date }`. When it is set, add `lt(slots.startsAt, during.endsAt)` and `gt(slots.endsAt, during.startsAt)`, which means the slot overlaps the window. Existing callers are unchanged. Affected bookings are then `listAdminBookings(db, { practitionerId, status: 'confirmed' }, timeZone, block)`, so this reuses the staff query (EN-3) rather than adding a second one.

New file `src/server/admin/blocks.ts`:

```ts
export type TimeBlockRefusalCode = 'not_staff' | 'invalid' | 'ended' | 'not_found';
export class TimeBlockError extends Error { readonly code: TimeBlockRefusalCode; ... } // name 'TimeBlockError'

export const timeBlockFormInput = z.strictObject({
  practitionerId: z.uuid(),
  date: z.string().refine(isLocalDate),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});

/** Form values to instants in the clinic zone; null when invalid. */
export function parseTimeBlockInput(raw: unknown, timeZone: string):
  { practitionerId: string; startsAt: Date; endsAt: Date } | null
```

`parseTimeBlockInput` uses `zonedTimeToUtc(date, time, timeZone)` from `src/lib/time.ts`. It returns null when the schema fails, when either time does not exist (a clock-change gap) or when `endsAt <= startsAt`. Compare instants, not minutes. Never use `new Date()` here.

```ts
export interface TimeBlockDependencies { db: Database; clock: Clock; log: Logger }  // = AdminReportDependencies shape

export async function createTimeBlock(deps, actorId: string, input: { practitionerId; startsAt; endsAt }):
  Promise<{ id: string; affected: AdminBooking[] }>
export async function removeTimeBlock(deps, actorId: string, blockId: string): Promise<void>
export async function listUpcomingBlocks(db: Executor, now: Date, timeZone: string):
  Promise<Array<{ id; practitionerId; practitionerName; startsAt; endsAt; affected: AdminBooking[] }>>
```

`createTimeBlock` runs in one `deps.db.transaction`:
1. `findUserById(tx, actorId)`. If the user is missing or `role !== 'admin'`, throw `TimeBlockError('not_staff')`. This is the server-side check (EN-4), done in addition to `requireAdmin()` in the action.
2. If `input.endsAt <= deps.clock.now()`, throw `TimeBlockError('ended')`.
3. Lock the practitioner with `select id from practitioner where id = ? for no key update`. If there is no row, throw `TimeBlockError('invalid')`. Inactive practitioners are allowed.
4. Insert the block with `id: newId(deps.clock)` and `createdAt: deps.clock.now()`.
5. `affected = await listAdminBookings(tx, { practitionerId, status: 'confirmed' }, settings.timeZone, input)`. Get `settings` from `loadClinicSettings(tx)`.
6. After the commit, log `deps.log.info({ event: 'admin.block_created', block_id, practitioner_id, affected_count }, 'Time blocked')`. Never put names or emails in the log.

Bookings are never changed.

`removeTimeBlock` does the same staff check, validates `blockId` with `isUuid` (failure means `not_found`), and runs `delete ... returning id`. Zero rows means `TimeBlockError('not_found')`. It logs `admin.block_removed` with `block_id`. No lock is needed, because removing a block only makes more slots bookable.

`listUpcomingBlocks` returns blocks with `endsAt > now`, joined to the practitioner name and ordered by `startsAt, id`, each with `affected` from `listAdminBookings` as above.

Let unexpected errors reach the error handling with `withoutQueryDetails` (as `bookings/actions.ts` does).

## 5. Staff page (`src/app/admin/blocks/`)
`src/app/admin/blocks/actions.ts` (`'use server'`), following `admin/settings/actions.ts`:
- `blockTimeAction(form)`:
  1. `const user = await requireAdmin()`.
  2. Run `parseTimeBlockInput` on the four form fields, using `loadClinicSettings(db).timeZone`. If it returns null, redirect to `/admin/blocks?error=invalid`.
  3. Call `createTimeBlock(adminDependencies(), user.id, ...)`.
  4. On success, redirect to `/admin/blocks?notice=blocked` when `affected.length === 0`, otherwise to `/admin/blocks?notice=blocked_with_bookings`.
  5. On a `TimeBlockError`, redirect to `?error=<code>`. Rethrow anything else through `withoutQueryDetails`.
  6. Call `revalidatePath('/admin/blocks')` before redirecting.
- `removeBlockAction(form)`: `requireAdmin()`, then `removeTimeBlock` with `blockId`. Redirect to `?notice=block_removed` or `?error=<code>`.

`src/app/admin/blocks/page.tsx`:
- Starts with `await requireAdmin()`.
- Loads settings, `listAdminPractitioners(db)` and `listUpcomingBlocks(db, getClock().now(), tz)`.
- Heading "Blocked time", with a link back "Back to bookings" (`/admin`).
- Notice: `<p role="status" className="notice" data-testid="block-notice">`. Error: `<p role="alert" className="alert" data-testid="block-error">`.
- Form fields:
  - "Physiotherapist", a select with `data-testid="block-practitioner"`.
  - "Date (Europe/London)", showing `settings.timeZone`: `type="date"`, `name="date"`, `data-testid="block-date"`.
  - "From": `type="time"`, `name="startTime"`, `data-testid="block-start"`.
  - "Until": `type="time"`, `name="endTime"`, `data-testid="block-end"`.
  - Button "Block time", class `button`, `data-testid="block-submit"`.
- List: each block is `data-testid="block-row"`. It shows the physiotherapist and `formatSlot(startsAt) + ' to ' + formatLocalTime(endsAt)`.
- Each block's affected sessions:
  - If there are any, show a list `data-testid="block-affected"` of `patientName` and `formatSlot(startsAt)`, under the text "Still booked in this time (not cancelled):".
  - Otherwise show "No sessions are booked in this time."
- Each block has a remove form: hidden `blockId`, button "Remove block", class `button-secondary`, `data-testid="block-remove"`.
- When there are no blocks, show "No time is blocked."

`src/app/admin/page.tsx`: next to the "Clinic settings" link, add a link to `/admin/blocks` with the text "Blocked time" and `data-testid="admin-blocks-link"`.

`src/app/messages.ts`:
- Add to `NOTICES`:
  - `blocked: 'Time blocked.'`
  - `blocked_with_bookings: 'Time blocked. The sessions listed below are still booked; contact those clients.'`
  - `block_removed: 'Block removed. The time can be booked again.'`
- Add a `BLOCK_ERRORS` map and `blockErrorText(code)` in the same style as `errorText`:
  - `invalid: 'Choose a physiotherapist, a date, and an end time after the start time.'`
  - `ended: 'That time has already passed. Choose a time that has not ended yet.'`
  - `not_found: 'We could not find that block. It may already have been removed.'`
  - `not_staff: 'Only clinic staff can block time.'`
- The page uses `noticeText` and `blockErrorText`. Unknown codes show nothing.

Follow WR-1 to WR-8 (UK English, sentence case, no em dashes) and use "physiotherapist" and "session" in every new string.

## 6. Tests (EN-6), one per approved example
Unit: `tests/unit/time-blocks.test.ts` (validation, no database):
- A valid form becomes the right UTC instants in Europe/London, in both summer and winter. For example, `2026-10-20 13:00–17:00` becomes `12:00Z–16:00Z`.
- These all return null: end equal to start, end before start, an invalid date (`2026-02-30`), a bad time (`25:00`), a non-uuid practitioner, extra fields, and a start time inside the clock-change gap (`2027-03-28 01:30`).
- On the 25-hour day (`2026-10-25`), `00:30–01:30` is accepted with `endsAt > startsAt`.

Database: `tests/integration/time-blocks.int.test.ts`. Use `seedClinic`, `manualClock('2026-10-20T07:00:00Z')`, `captureLogs`, `recordingMailer`/`testMail` and `emptyDatabase` in `beforeEach`. Do not reuse `test-results/` evidence.
- **E1**: an admin calls `createTimeBlock` for `practitioners.weekdays` on a future weekday from 13:00 to 17:00 local time. The row is saved with the right instants, `listUpcomingBlocks` returns it with the practitioner name, and the log has `admin.block_created` with no patient names.
- **E2**:
  - After the block, `listAvailableSlots` for that day has no slot overlapping 13:00 to 17:00, and still has the slots before and after it.
  - A block of 13:20 to 13:30 (which only partly overlaps one 45-minute slot) removes that slot.
  - `bookSlot` on a blocked slot rejects with `BookingError` code `slot_blocked`, and no booking row is created.
  - `rescheduleBooking` of an existing booking onto a blocked slot rejects with `slot_blocked`, and the booking stays on its old slot.
  - `isSlotFree` is false for the blocked slot.
- **E3**: `patient1` and `patient2` book two slots inside the future window, and a third booking is cancelled. `createTimeBlock` returns `affected` with exactly the two confirmed bookings (patient names and start times). Both bookings are still `confirmed`. No email is sent (`mailer.sent` has nothing beyond the booking confirmations). `listUpcomingBlocks` shows the same affected list.
- **E4**: after `removeTimeBlock`, the slots appear again in `listAvailableSlots` and `bookSlot` succeeds. Removing again throws `TimeBlockError('not_found')`.
- **Keep (staff only)**: `createTimeBlock` and `removeTimeBlock` with `patient1.id` as the actor throw `TimeBlockError('not_staff')`. No block is saved, and an existing block is not removed. `createTimeBlock` with an end in the past throws `ended`.
- **Keep (clients see only their own)**: after a block over `patient1`'s booking, `listBookingsForPatient(patient2)` is unchanged and contains nothing of `patient1`'s.
- **Concurrency**: follow `booking-concurrency.int.test.ts`.
  1. Open a raw `pg` `Client`, `begin`, then `select id from practitioner where id = $1 for no key update` and insert a block row over a free slot.
  2. Start `bookSlot` for that slot. It must still be pending, so assert that it has not settled after a short `Promise.race` with a resolved marker.
  3. `commit`. The booking must then reject with `slot_blocked`, with zero confirmed bookings for that slot.
  4. A second case runs `createTimeBlock` and `bookSlot` together with `Promise.allSettled` over the same slot, and asserts that either the booking was refused with `slot_blocked`, or it is confirmed and appears in the block's `affected`.

Existing tests stay unchanged and must still pass. `tests/unit/tenants.test.ts` counts exactly eight user guide articles, so do not add a ninth (see Assumptions).

Run `bun run typecheck`, `bun run lint`, `bun run test:unit`, `bun run test:integration` and `bun run format`.

## 7. Documentation (EN-2, WR-9)
- `docs/user-guide/acme/06-viewing-bookings.md` (admin): add a section "Blocking a physiotherapist's time". It should say:
  - open **Blocked time** from `/admin` (`/admin/blocks`), choose the physiotherapist, date, **From** and **Until** (Europe/London), then choose **Block time**;
  - clients can no longer book or move into any slot that overlaps the block;
  - sessions already booked in that time are listed under the block and are **not** cancelled, and BookIt does not email those clients, so staff contact them;
  - **Remove block** makes the time bookable again.
- `docs/user-guide/acme/02-booking-an-appointment.md` (patient): add one sentence: "If your physiotherapist is away, those times are not offered."
- Keep the front matter exactly as it is.

## 8. Pull request
Use branch case TR-4 with the trailers from AGENTS.md. In the PR, state the data change and how to undo it (§1). Also state that "inside a blocked time" means any slot that overlaps the block, and that affected clients are not emailed.

## Assumptions
- A slot counts as "inside" a block when it overlaps the block at all. Otherwise a client could book a session that runs into the physiotherapist's absence. (product)
- Existing sessions inside a new block stay confirmed and are shown to staff only. Clients get no message and no email, as in E3 and "Not included". (product)
- A block covers one date, from a start time to an end time in the clinic's time zone. To block a whole day, staff enter 00:00 to 23:59. A multi-day absence needs one block per day, because E1 names a single date. (product)
- Staff cannot create a block that has already ended. Blocks that have ended drop off the list but stay in the table, because nothing asks for history. (product)
- Blocks may overlap each other, and inactive physiotherapists may be blocked. Refusing either would add rules nobody asked for.
- The refusal tells clients only "that time is no longer available", without saying the physiotherapist is away, because a staff absence is clinic-internal. (product)
- Removal deletes the row instead of marking it removed, because the request asks for no audit trail (EN-3).
- Concurrency uses a row lock on `practitioner`: `for share` in booking and rescheduling, and `for no key update` in block creation. This follows the existing in-transaction pattern without adding a database exclusion constraint, and it does not block concurrent bookings of the same physiotherapist against each other.
- Overlap is tested through database tests (partial-overlap case), not a separate pure function. The overlap rule lives only in SQL, so a unit-only helper would duplicate it (EN-3).
- The staff guide text goes into existing article 06, not a new article 09. `tests/unit/tenants.test.ts` asserts exactly eight articles, and the request does not change that check (EN-6).
- The page lives at `/admin/blocks` and is linked from `/admin`, like `/admin/settings`, rather than growing the bookings page.
- The server functions take the acting user's id and check the role themselves, in addition to `requireAdmin()`. This makes the staff-only rule testable at the server layer (EN-4).
