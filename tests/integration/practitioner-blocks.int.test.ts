import { and, eq } from 'drizzle-orm';
import { Client } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bookings, practitionerBlocks, practitioners } from '@/db/schema';
import { formatLocalTime, localDateOf, zonedTimeToUtc } from '@/lib/time';
import { createBlock, listAffectedBookings, removeBlock } from '@/server/admin/blocks';
import { bookSlot, type BookingDependencies } from '@/server/bookings/book';
import { cancelBooking } from '@/server/bookings/cancel';
import { BookingError } from '@/server/bookings/errors';
import { findBookingForPatient } from '@/server/bookings/queries';
import { rescheduleBooking } from '@/server/bookings/reschedule';
import { isSlotFree, listAvailableSlots, type SlotView } from '@/server/slots/queries';
import { seedClinic, type SeededClinic } from '../helpers/clinic';
import { manualClock } from '../helpers/clock';
import { emptyDatabase, startTestDatabase, type TestDatabase } from '../helpers/database';
import { captureLogs } from '../helpers/logs';
import { recordingMailer, testMail, type RecordingMailer } from '../helpers/mail';

const LONDON = 'Europe/London';
const DAY = '2026-10-22';

let database: TestDatabase;
let clinic: SeededClinic;
let deps: BookingDependencies;
let mailer: RecordingMailer;
const clock = manualClock('2026-10-20T07:00:00Z');

async function freeTimesOn(localDate: string, practitionerId = clinic.practitioners.weekdays): Promise<SlotView[]> {
  const slots = await listAvailableSlots(database.db, {
    practitionerId,
    after: clock.now(),
    until: new Date('2026-12-31T00:00:00Z'),
  });
  return slots.filter((s) => localDateOf(s.startsAt, LONDON) === localDate);
}

async function slotAt(localTime: string, practitionerId = clinic.practitioners.weekdays): Promise<SlotView> {
  const slot = (await freeTimesOn(DAY, practitionerId)).find((s) => formatLocalTime(s.startsAt, LONDON) === localTime);
  if (!slot) throw new Error(`No free slot at ${DAY} ${localTime}`);
  return slot;
}

async function block(startTime: string, endTime: string, practitionerId = clinic.practitioners.weekdays) {
  const result = await createBlock(database.db, clock, {
    practitionerId,
    startsAt: zonedTimeToUtc(DAY, startTime, LONDON)!,
    endsAt: zonedTimeToUtc(DAY, endTime, LONDON)!,
  });
  if (!result.ok) throw new Error(`Block refused: ${result.code}`);
  return result.value;
}

async function refusalOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return 'none';
  } catch (error) {
    if (error instanceof BookingError) return error.code;
    throw error;
  }
}

async function confirmedCount(slotId: string): Promise<number> {
  const rows = await database.db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.slotId, slotId), eq(bookings.status, 'confirmed')));
  return rows.length;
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
  mailer = recordingMailer();
  deps = { db: database.db, clock, log: captureLogs(clock).log, mail: testMail(mailer) };
});

describe('blocked time is not offered', () => {
  it('leaves out slots fully or partly inside a block and keeps slots that only touch it', async () => {
    const before = (await freeTimesOn(DAY)).map((s) => formatLocalTime(s.startsAt, LONDON));
    expect(before).toEqual(['09:00', '09:45', '10:30', '11:15', '12:00', '12:45', '13:30', '14:15', '15:00', '15:45']);
    await block('12:45', '14:15');
    await block('15:30', '15:35');
    const after = (await freeTimesOn(DAY)).map((s) => formatLocalTime(s.startsAt, LONDON));
    expect(after).toEqual(['09:00', '09:45', '10:30', '11:15', '12:00', '14:15', '15:45']);
    // The other physiotherapist's times are not affected.
    expect(await freeTimesOn(DAY, clinic.practitioners.saturdays)).toHaveLength(8);
  });

  it('marks a blocked slot as not free, and frees it again once the block is removed', async () => {
    const slot = await slotAt('13:30');
    const blockId = await block('13:00', '14:00');
    expect(await isSlotFree(database.db, slot.id)).toBe(false);
    expect(await removeBlock(database.db, blockId)).toBe(true);
    expect(await removeBlock(database.db, blockId)).toBe(false);
    expect(await isSlotFree(database.db, slot.id)).toBe(true);
    expect((await freeTimesOn(DAY)).map((s) => s.id)).toContain(slot.id);
    const booking = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id });
    expect(booking.status).toBe('confirmed');
  });
});

describe('booking and moving into blocked time', () => {
  it('refuses to book a blocked slot and saves nothing', async () => {
    const slot = await slotAt('13:30');
    await block('13:00', '14:00');
    expect(await refusalOf(bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id }))).toBe('slot_blocked');
    expect(await database.db.select().from(bookings)).toHaveLength(0);
    expect(mailer.sent).toHaveLength(0);
  });

  it('refuses to move a booking into a blocked slot and keeps its old slot', async () => {
    const original = await slotAt('10:30');
    const target = await slotAt('13:30');
    const booking = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: original.id });
    await block('13:00', '14:00');
    expect(
      await refusalOf(
        rescheduleBooking(deps, { patientId: clinic.patient1.id, bookingId: booking.id, newSlotId: target.id }),
      ),
    ).toBe('slot_blocked');
    const after = await findBookingForPatient(database.db, clinic.patient1.id, booking.id);
    expect(after).toMatchObject({ slotId: original.id, status: 'confirmed', rescheduleCount: 0 });
  });

  it('a booking started while a block is being saved waits for it and is then refused', async () => {
    const slot = await slotAt('13:30');
    const staff = new Client(database.url);
    await staff.connect();
    try {
      await staff.query('begin');
      await staff.query('select id from "practitioner" where id = $1 for update', [clinic.practitioners.weekdays]);
      await staff.query(
        `insert into "practitioner_block" (id, practitioner_id, starts_at, ends_at, created_at) values ($1, $2, $3, $4, $5)`,
        [
          '019a0000-0000-7000-8000-0000000000b1',
          clinic.practitioners.weekdays,
          zonedTimeToUtc(DAY, '13:00', LONDON),
          zonedTimeToUtc(DAY, '14:00', LONDON),
          clock.now(),
        ],
      );
      let settled = false;
      const booking = refusalOf(bookSlot(deps, { patientId: clinic.patient1.id, slotId: slot.id })).finally(() => {
        settled = true;
      });
      await new Promise((resolve) => setTimeout(resolve, 500));
      expect(settled).toBe(false);
      await staff.query('commit');
      expect(await booking).toBe('slot_blocked');
      expect(await confirmedCount(slot.id)).toBe(0);
    } finally {
      await staff.end();
    }
  });
});

describe('staff blocks', () => {
  it('lists confirmed bookings inside a block and leaves them booked', async () => {
    const inside = await bookSlot(deps, { patientId: clinic.patient1.id, slotId: (await slotAt('13:30')).id });
    const cancelled = await bookSlot(deps, { patientId: clinic.patient2.id, slotId: (await slotAt('12:45')).id });
    await cancelBooking(deps, { patientId: clinic.patient2.id, bookingId: cancelled.id });
    const otherPhysio = await slotAt('13:00', clinic.practitioners.saturdays);
    await bookSlot(deps, { patientId: clinic.patient2.id, slotId: otherPhysio.id });
    const sentBefore = mailer.sent.length;

    const blockId = await block('12:45', '14:15');

    const affected = await listAffectedBookings(database.db, blockId);
    expect(affected).toEqual([{ id: inside.id, patientName: 'Patient One', startsAt: inside.startsAt }]);
    expect(await findBookingForPatient(database.db, clinic.patient1.id, inside.id)).toMatchObject({
      status: 'confirmed',
    });
    expect(mailer.sent).toHaveLength(sentBefore);
    expect(await listAffectedBookings(database.db, '019a0000-0000-7000-8000-0000000000ff')).toEqual([]);
  });

  it('refuses a block for an inactive or unknown physiotherapist', async () => {
    await database.db
      .update(practitioners)
      .set({ active: false })
      .where(eq(practitioners.id, clinic.practitioners.saturdays));
    const input = {
      startsAt: zonedTimeToUtc(DAY, '13:00', LONDON)!,
      endsAt: zonedTimeToUtc(DAY, '14:00', LONDON)!,
    };
    expect(await createBlock(database.db, clock, { ...input, practitionerId: clinic.practitioners.saturdays })).toEqual(
      { ok: false, code: 'practitioner_not_found' },
    );
    expect(
      await createBlock(database.db, clock, { ...input, practitionerId: '019a0000-0000-7000-8000-0000000000ff' }),
    ).toEqual({ ok: false, code: 'practitioner_not_found' });
    expect(await database.db.select().from(practitionerBlocks)).toHaveLength(0);
  });
});
