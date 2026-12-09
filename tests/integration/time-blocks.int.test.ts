import { and, eq } from 'drizzle-orm';
import { Client } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bookings, practitionerBlocks } from '@/db/schema';
import { formatLocalTime, localDateOf } from '@/lib/time';
import {
  createTimeBlock,
  listUpcomingBlocks,
  parseTimeBlockInput,
  removeTimeBlock,
  TimeBlockError,
  type TimeBlockDependencies,
  type TimeBlockInput,
} from '@/server/admin/blocks';
import { bookSlot, type BookingDependencies } from '@/server/bookings/book';
import { cancelBooking } from '@/server/bookings/cancel';
import { BookingError } from '@/server/bookings/errors';
import { listBookingsForPatient } from '@/server/bookings/queries';
import { rescheduleBooking } from '@/server/bookings/reschedule';
import { isSlotFree, listAvailableSlots, type SlotView } from '@/server/slots/queries';
import { seedClinic, type SeededClinic } from '../helpers/clinic';
import { manualClock } from '../helpers/clock';
import { emptyDatabase, startTestDatabase, type TestDatabase } from '../helpers/database';
import { captureLogs, type CapturedLogs } from '../helpers/logs';
import { recordingMailer, testMail, type RecordingMailer } from '../helpers/mail';

const LONDON = 'Europe/London';
// A Tuesday after the clocks go back, so London time is UTC. Slots run 09:00 to 16:30, 45 minutes each.
const DAY = '2026-10-27';

let database: TestDatabase;
let clinic: SeededClinic;
let logs: CapturedLogs;
let mailer: RecordingMailer;
let deps: BookingDependencies;
let staff: TimeBlockDependencies;
const clock = manualClock('2026-10-20T07:00:00Z');

function blockInput(
  startTime: string,
  endTime: string,
  practitionerId = clinic.practitioners.weekdays,
): TimeBlockInput {
  const input = parseTimeBlockInput({ practitionerId, date: DAY, startTime, endTime }, LONDON);
  if (!input) throw new Error(`Not a valid block: ${startTime} to ${endTime}`);
  return input;
}

async function freeTimesOn(localDate = DAY): Promise<string[]> {
  const slots = await listAvailableSlots(database.db, {
    practitionerId: clinic.practitioners.weekdays,
    after: clock.now(),
    until: new Date('2027-01-31T00:00:00Z'),
  });
  return slots
    .filter((s) => localDateOf(s.startsAt, LONDON) === localDate)
    .map((s) => formatLocalTime(s.startsAt, LONDON));
}

async function slotAt(localTime: string): Promise<SlotView> {
  const slots = await listAvailableSlots(database.db, {
    practitionerId: clinic.practitioners.weekdays,
    after: clock.now(),
    until: new Date('2027-01-31T00:00:00Z'),
  });
  const slot = slots.find(
    (s) => localDateOf(s.startsAt, LONDON) === DAY && formatLocalTime(s.startsAt, LONDON) === localTime,
  );
  if (!slot) throw new Error(`No free slot at ${DAY} ${localTime}`);
  return slot;
}

async function refusalOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return 'none';
  } catch (error) {
    if (error instanceof BookingError || error instanceof TimeBlockError) return error.code;
    throw error;
  }
}

async function confirmedFor(slotId: string): Promise<number> {
  const rows = await database.db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.slotId, slotId), eq(bookings.status, 'confirmed')));
  return rows.length;
}

async function blockCount(): Promise<number> {
  return (await database.db.select({ id: practitionerBlocks.id }).from(practitionerBlocks)).length;
}

beforeAll(async () => {
  database = await startTestDatabase();
});

afterAll(async () => {
  await database?.stop();
});

beforeEach(async () => {
  clock.set('2026-10-20T07:00:00Z');
  await emptyDatabase(database.db);
  clinic = await seedClinic(database.db, clock);
  logs = captureLogs(clock);
  mailer = recordingMailer();
  deps = { db: database.db, clock, log: logs.log, mail: testMail(mailer) };
  staff = { db: database.db, clock, log: logs.log };
});

describe('staff block a physiotherapist’s time (TR-4 E1)', () => {
  it('saves the block with the chosen times and lists it with the physiotherapist', async () => {
    await bookSlot(deps, { patientId: clinic.patient1.id, slotId: (await slotAt('13:30')).id });
    const { id } = await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));

    const [saved] = await database.db.select().from(practitionerBlocks).where(eq(practitionerBlocks.id, id));
    expect(saved).toMatchObject({
      practitionerId: clinic.practitioners.weekdays,
      startsAt: new Date('2026-10-27T13:00:00Z'),
      endsAt: new Date('2026-10-27T17:00:00Z'),
      createdAt: clock.now(),
    });
    const blocks = await listUpcomingBlocks(database.db, clock.now(), LONDON);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({ id, practitionerName: 'Pat Physio' });

    const created = logs.lines.filter((line) => line.event === 'admin.block_created');
    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({ block_id: id, affected_count: 1 });
    expect(JSON.stringify(created)).not.toContain(clinic.patient1.name);
    expect(JSON.stringify(created)).not.toContain(clinic.patient1.email);
  });
});

describe('clients cannot book blocked time (TR-4 E2)', () => {
  it('hides slots inside the block and keeps the ones before and after it', async () => {
    expect(await freeTimesOn()).toEqual(expect.arrayContaining(['09:00', '09:45', '10:30', '11:15', '12:00', '12:45']));
    await createTimeBlock(staff, clinic.admin.id, blockInput('10:30', '12:00'));
    const free = await freeTimesOn();
    expect(free).not.toContain('10:30');
    expect(free).not.toContain('11:15');
    expect(free).toEqual(expect.arrayContaining(['09:00', '09:45', '12:00', '12:45']));
    // Another day of the same physiotherapist is unaffected.
    expect(await freeTimesOn('2026-10-28')).toContain('10:30');
  });

  it('hides a slot that only partly overlaps the block', async () => {
    await createTimeBlock(staff, clinic.admin.id, blockInput('13:20', '13:30'));
    const free = await freeTimesOn();
    expect(free).not.toContain('12:45');
    expect(free).toEqual(expect.arrayContaining(['12:00', '13:30']));
  });

  it('refuses booking a blocked slot and saves no booking', async () => {
    const slot = await slotAt('14:15');
    await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));
    expect(await isSlotFree(database.db, slot.id)).toBe(false);
    expect(await refusalOf(bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id }))).toBe('slot_blocked');
    expect(await confirmedFor(slot.id)).toBe(0);
    expect(mailer.sent).toHaveLength(0);
  });

  it('refuses moving a booking into a blocked slot and leaves it where it was', async () => {
    const original = await slotAt('09:00');
    const target = await slotAt('15:00');
    const booking = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: original.id });
    await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));
    expect(
      await refusalOf(
        rescheduleBooking(deps, { patientId: clinic.patient1.id, bookingId: booking.id, newSlotId: target.id }),
      ),
    ).toBe('slot_blocked');
    const [after] = await listBookingsForPatient(database.db, clinic.patient1.id);
    expect(after).toMatchObject({ id: booking.id, slotId: original.id, status: 'confirmed', rescheduleCount: 0 });
  });

  it('a block of another physiotherapist leaves the slot bookable', async () => {
    const slot = await slotAt('14:15');
    const other = parseTimeBlockInput(
      { practitionerId: clinic.practitioners.saturdays, date: DAY, startTime: '13:00', endTime: '17:00' },
      LONDON,
    )!;
    await createTimeBlock(staff, clinic.admin.id, other);
    expect(await isSlotFree(database.db, slot.id)).toBe(true);
    expect((await bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id })).status).toBe('confirmed');
  });
});

describe('staff see the clients already booked in blocked time (TR-4 E3)', () => {
  it('lists the confirmed sessions inside the block and cancels none of them', async () => {
    const first = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: (await slotAt('13:30')).id });
    const second = await bookSlot(deps, { patientId: clinic.patient2.id, slotId: (await slotAt('15:00')).id });
    const cancelled = await bookSlot(deps, { patientId: clinic.patient2.id, slotId: (await slotAt('14:15')).id });
    await cancelBooking(deps, { patientId: clinic.patient2.id, bookingId: cancelled.id });
    const outside = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: (await slotAt('09:00')).id });
    const sentBefore = mailer.sent.length;

    const { affected } = await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));

    const expected = [
      { id: first.id, patientName: 'Patient One', startsAt: new Date('2026-10-27T13:30:00Z') },
      { id: second.id, patientName: 'Patient Two', startsAt: new Date('2026-10-27T15:00:00Z') },
    ];
    expect(affected.map(({ id, patientName, startsAt }) => ({ id, patientName, startsAt }))).toEqual(expected);
    expect(affected.map((b) => b.id)).not.toContain(outside.id);
    const statuses = await database.db.select({ id: bookings.id, status: bookings.status }).from(bookings);
    expect(statuses.filter((b) => b.status === 'confirmed').map((b) => b.id)).toEqual(
      expect.arrayContaining([first.id, second.id, outside.id]),
    );
    expect(mailer.sent).toHaveLength(sentBefore);

    const [listed] = await listUpcomingBlocks(database.db, clock.now(), LONDON);
    expect(listed!.affected.map(({ id, patientName, startsAt }) => ({ id, patientName, startsAt }))).toEqual(expected);
  });
});

describe('staff remove a block (TR-4 E4)', () => {
  it('makes the time bookable again', async () => {
    const slot = await slotAt('14:15');
    const { id } = await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));
    expect(await freeTimesOn()).not.toContain('14:15');

    await removeTimeBlock(staff, clinic.admin.id, id);

    expect(await freeTimesOn()).toEqual(expect.arrayContaining(['12:45', '13:30', '14:15', '15:00', '15:45']));
    expect((await bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id })).status).toBe('confirmed');
    expect(await listUpcomingBlocks(database.db, clock.now(), LONDON)).toEqual([]);
    expect(logs.events()).toContain('admin.block_removed');
    expect(await refusalOf(removeTimeBlock(staff, clinic.admin.id, id))).toBe('not_found');
    expect(await refusalOf(removeTimeBlock(staff, clinic.admin.id, 'not-an-id'))).toBe('not_found');
  });
});

describe('only staff can block time (TR-4 keep)', () => {
  it('refuses a client creating a block', async () => {
    expect(await refusalOf(createTimeBlock(staff, clinic.patient1.id, blockInput('13:00', '17:00')))).toBe('not_staff');
    expect(await blockCount()).toBe(0);
  });

  it('refuses a client removing a block', async () => {
    const { id } = await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));
    expect(await refusalOf(removeTimeBlock(staff, clinic.patient1.id, id))).toBe('not_staff');
    expect(await blockCount()).toBe(1);
  });

  it('refuses an unknown actor and a block that has already ended', async () => {
    expect(
      await refusalOf(createTimeBlock(staff, '019a0000-0000-7000-8000-00000000dead', blockInput('13:00', '17:00'))),
    ).toBe('not_staff');
    clock.set('2026-10-27T17:00:00Z');
    expect(await refusalOf(createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00')))).toBe('ended');
    expect(await blockCount()).toBe(0);
  });

  it('refuses a physiotherapist that does not exist', async () => {
    const input = { ...blockInput('13:00', '17:00'), practitionerId: '019a0000-0000-7000-8000-000000000404' };
    expect(await refusalOf(createTimeBlock(staff, clinic.admin.id, input))).toBe('invalid');
    expect(await blockCount()).toBe(0);
  });
});

describe('clients only see their own bookings (TR-4 keep)', () => {
  it('a block over one client’s session shows nothing of it to another client', async () => {
    const theirs = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: (await slotAt('13:30')).id });
    await bookSlot(deps, { patientId: clinic.patient2.id, slotId: (await slotAt('09:00')).id });
    const before = await listBookingsForPatient(database.db, clinic.patient2.id);

    await createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00'));

    const after = await listBookingsForPatient(database.db, clinic.patient2.id);
    expect(after).toEqual(before);
    expect(after.map((b) => b.id)).not.toContain(theirs.id);
  });
});

describe('a block and a booking at the same time (TR-4 E2)', () => {
  it('a booking waits for a block being saved, then is refused', async () => {
    const slot = await slotAt('14:15');
    const blocker = new Client(database.url);
    await blocker.connect();
    try {
      await blocker.query('begin');
      await blocker.query('select id from "practitioner" where id = $1 for no key update', [
        clinic.practitioners.weekdays,
      ]);
      await blocker.query(
        `insert into "practitioner_block" (id, practitioner_id, starts_at, ends_at, created_at)
         values ($1, $2, $3, $4, $5)`,
        [
          '019a0000-0000-7000-8000-0000000b10c1',
          clinic.practitioners.weekdays,
          slot.startsAt,
          slot.endsAt,
          clock.now(),
        ],
      );
      const booking = bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id }).then(
        () => 'booked',
        (error: unknown) => (error instanceof BookingError ? error.code : String(error)),
      );
      const early = await Promise.race([
        booking,
        new Promise<string>((resolve) => setTimeout(() => resolve('waiting'), 300)),
      ]);
      expect(early).toBe('waiting');
      await blocker.query('commit');
      expect(await booking).toBe('slot_blocked');
      expect(await confirmedFor(slot.id)).toBe(0);
    } finally {
      await blocker.end();
    }
  });

  it('a block and a booking made together: the booking is refused or listed as affected', async () => {
    const slot = await slotAt('14:15');
    const [blocked, booked] = await Promise.allSettled([
      createTimeBlock(staff, clinic.admin.id, blockInput('13:00', '17:00')),
      bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id }),
    ]);
    expect(blocked.status).toBe('fulfilled');
    const affected = blocked.status === 'fulfilled' ? blocked.value.affected.map((b) => b.id) : [];
    if (booked.status === 'fulfilled') {
      expect(affected).toEqual([booked.value.id]);
    } else {
      expect(booked.reason).toBeInstanceOf(BookingError);
      expect((booked.reason as BookingError).code).toBe('slot_blocked');
      expect(affected).toEqual([]);
      expect(await confirmedFor(slot.id)).toBe(0);
    }
  });
});
