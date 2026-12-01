import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { bookings, practitionerBlocks, practitioners } from '@/db/schema';
import { createTimeBlock, loadTimeBlock } from '@/server/admin/time-blocks';
import { bookSlot } from '@/server/bookings/book';
import { cancelBooking } from '@/server/bookings/cancel';
import { rescheduleBooking } from '@/server/bookings/reschedule';
import { loadDayView } from '@/server/slots/day-view';
import { isSlotFree } from '@/server/slots/queries';
import { seedClinic, type SeededClinic } from '../helpers/clinic';
import { manualClock } from '../helpers/clock';
import { emptyDatabase, startTestDatabase, type TestDatabase } from '../helpers/database';
import { captureLogs } from '../helpers/logs';
import { recordingMailer, testMail } from '../helpers/mail';

let database: TestDatabase;
let clinic: SeededClinic;
const clock = manualClock('2026-10-19T07:00:00Z');
const day = '2026-10-20';

beforeAll(async () => {
  database = await startTestDatabase();
});

afterAll(async () => {
  await database?.stop();
});

beforeEach(async () => {
  await emptyDatabase(database.db);
  clinic = await seedClinic(database.db, clock, { settings: { slotHorizonDays: 7 } });
});

function blockInput(overrides: Record<string, string> = {}) {
  return {
    practitionerId: clinic.practitioners.weekdays,
    startsAt: `${day}T09:45`,
    endsAt: `${day}T11:15`,
    reason: '',
    ...overrides,
  };
}

function dayView(practitionerId = clinic.practitioners.weekdays) {
  return loadDayView(database.db, clock, { practitionerId, date: day });
}

function bookingDependencies() {
  return { db: database.db, clock, log: captureLogs(clock).log, mail: testMail() };
}

it('saves a physiotherapist and clinic-local times with or without a reason', async () => {
  const withReason = await createTimeBlock(database.db, clock, blockInput({ reason: '  Training  ' }));
  const withoutReason = await createTimeBlock(
    database.db,
    clock,
    blockInput({ startsAt: '2026-10-24T12:00', endsAt: '2026-10-26T12:00' }),
  );
  expect(withReason).toHaveProperty('id');
  expect(withoutReason).toHaveProperty('id');
  expect(await database.db.select().from(practitionerBlocks).orderBy(practitionerBlocks.startsAt)).toMatchObject([
    {
      ...withReason,
      practitionerId: clinic.practitioners.weekdays,
      startsAt: new Date('2026-10-20T08:45:00Z'),
      endsAt: new Date('2026-10-20T10:15:00Z'),
      reason: 'Training',
    },
    {
      ...withoutReason,
      practitionerId: clinic.practitioners.weekdays,
      startsAt: new Date('2026-10-24T11:00:00Z'),
      endsAt: new Date('2026-10-26T12:00:00Z'),
      reason: null,
    },
  ]);
});

it('refuses invalid dates, reversed or empty ranges, ambiguous times and inactive physiotherapists', async () => {
  await database.db
    .update(practitioners)
    .set({ active: false })
    .where(eq(practitioners.id, clinic.practitioners.saturdays));
  for (const [overrides, error] of [
    [{ practitionerId: clinic.practitioners.saturdays }, 'practitionerId'],
    [{ practitionerId: '00000000-0000-4000-8000-000000000001' }, 'practitionerId'],
    [{ startsAt: '2026-02-30T09:00' }, 'startsAt'],
    [{ endsAt: `${day}T09:45` }, 'timeOrder'],
    [{ endsAt: `${day}T09:00` }, 'timeOrder'],
    [{ startsAt: '2026-10-25T01:30' }, 'startClockChange'],
    [{ endsAt: '2027-03-28T01:30' }, 'endClockChange'],
    [{ reason: 'a'.repeat(301) }, 'reason'],
  ] as const) {
    await expect(createTimeBlock(database.db, clock, blockInput(overrides))).resolves.toEqual({ error });
  }
  expect(await database.db.select().from(practitionerBlocks)).toEqual([]);
});

it('hides partially overlapping slots only for the blocked physiotherapist and keeps adjacent slots', async () => {
  const { slots: before } = await dayView();
  const other = (await dayView(clinic.practitioners.saturdays)).slots;
  expect(other.length).toBeGreaterThan(0);
  expect(await createTimeBlock(database.db, clock, blockInput({ endsAt: `${day}T11:00` }))).toHaveProperty('id');
  // The 09:00 session ends at 09:45. The 09:45 and 10:30 sessions overlap.
  expect((await dayView()).slots.map((slot) => slot.id)).toEqual([before[0], ...before.slice(3)].map((s) => s?.id));
  expect(await isSlotFree(database.db, before[2]!.id)).toBe(false);
  expect((await dayView(clinic.practitioners.saturdays)).slots).toEqual(other);

  // The 11:15 session starts exactly as the block ends.
  expect(await createTimeBlock(database.db, clock, blockInput())).toHaveProperty('id');
  expect(await isSlotFree(database.db, before[3]!.id)).toBe(true);
});

it('refuses stale booking and rescheduling requests and keeps the original booking', async () => {
  const { slots } = await dayView();
  const deps = bookingDependencies();
  const original = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: slots[0]!.id });
  const blockedId = slots[1]!.id;
  expect(await createTimeBlock(database.db, clock, blockInput())).toHaveProperty('id');

  await expect(bookSlot(deps, { patientId: clinic.patient2.id, slotId: blockedId })).rejects.toMatchObject({
    code: 'slot_blocked',
  });
  await expect(
    rescheduleBooking(deps, { patientId: clinic.patient1.id, bookingId: original.id, newSlotId: blockedId }),
  ).rejects.toMatchObject({ code: 'slot_blocked' });
  expect(await database.db.select().from(bookings)).toMatchObject([
    { id: original.id, slotId: original.slotId, status: 'confirmed', rescheduleCount: 0 },
  ]);
});

it('lists overlapping confirmed bookings with client names and session times and leaves bookings unchanged', async () => {
  const deps = bookingDependencies();
  const { slots } = await dayView();
  const other = (await dayView(clinic.practitioners.saturdays)).slots[0]!;
  const confirmed = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: slots[1]!.id });
  const cancelled = await bookSlot(deps, { patientId: clinic.patient2.id, slotId: slots[2]!.id });
  await cancelBooking(deps, { patientId: clinic.patient2.id, bookingId: cancelled.id });
  await bookSlot(deps, { patientId: clinic.patient2.id, slotId: slots[3]!.id });
  await bookSlot(deps, { patientId: clinic.patient2.id, slotId: other.id });
  const before = await database.db.select().from(bookings).orderBy(bookings.id);
  const result = await createTimeBlock(database.db, clock, blockInput({ startsAt: `${day}T10:00` }));
  if (!('id' in result)) throw new Error('Expected the block to be saved.');

  expect((await loadTimeBlock(database.db, result.id))?.affectedBookings).toEqual([
    {
      id: confirmed.id,
      patientName: clinic.patient1.name,
      startsAt: confirmed.startsAt,
      endsAt: confirmed.endsAt,
    },
  ]);
  expect(await database.db.select().from(bookings).orderBy(bookings.id)).toEqual(before);
});

it('waits for a concurrent block to commit before accepting a booking', async () => {
  const { slots } = await dayView();
  const deps = bookingDependencies();
  const mailer = recordingMailer();
  const blocker = await database.handle.pool.connect();
  try {
    await blocker.query('begin');
    const { rows } = await blocker.query<{ pid: number }>(
      'select pg_backend_pid() as pid from practitioner where id = $1 for no key update',
      [clinic.practitioners.weekdays],
    );
    const slot = slots[1]!;
    await blocker.query(
      'insert into practitioner_block (id, practitioner_id, starts_at, ends_at, created_at) values ($1,$2,$3,$4,$5)',
      [slot.id, slot.practitionerId, slot.startsAt, slot.endsAt, clock.now()],
    );
    const booking = bookSlot(
      { ...deps, mail: testMail(mailer) },
      { patientId: clinic.patient1.id, slotId: slot.id },
    ).then(
      () => 'booked',
      (error: unknown) => error,
    );
    await expect
      .poll(
        async () =>
          (
            await database.db.execute<{ waiting: boolean }>(
              sql`select exists (
                select 1 from pg_stat_activity where ${rows[0]!.pid} = any(pg_blocking_pids(pid))
              ) as waiting`,
            )
          ).rows[0]?.waiting,
        { timeout: 5000 },
      )
      .toBe(true);
    await blocker.query('commit');
    expect(await booking).toMatchObject({ code: 'slot_blocked' });
    expect(await database.db.select().from(bookings)).toEqual([]);
    expect(mailer.sent).toHaveLength(0);
  } finally {
    await blocker.query('rollback');
    blocker.release();
  }
});
