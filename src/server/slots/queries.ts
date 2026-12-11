import { and, asc, eq, gt, lt, lte, notExists, sql, type SQLWrapper } from 'drizzle-orm';
import type { Executor, Transaction } from '@/db/client';
import { bookings, practitionerBlocks, practitioners, slots } from '@/db/schema';
import { BookingError } from '../bookings/errors';
import { isUuid } from '../bookings/queries';
import { assertSlotBookable } from '../bookings/rules';
import type { ClinicSettings } from '../settings';

export interface SlotView {
  id: string;
  practitionerId: string;
  practitionerName: string;
  startsAt: Date;
  endsAt: Date;
}

export interface PractitionerSummary {
  id: string;
  name: string;
  bio: string;
}

const slotViewColumns = {
  id: slots.id,
  practitionerId: practitioners.id,
  practitionerName: practitioners.name,
  startsAt: slots.startsAt,
  endsAt: slots.endsAt,
};

export async function listActivePractitioners(db: Executor): Promise<PractitionerSummary[]> {
  return db
    .select({ id: practitioners.id, name: practitioners.name, bio: practitioners.bio })
    .from(practitioners)
    .where(eq(practitioners.active, true))
    .orderBy(asc(practitioners.name), asc(practitioners.id));
}

/** A slot of an active practitioner, whether or not it is booked. */
export async function findBookableSlot(
  db: Executor,
  slotId: string,
  lockPractitioner = false,
): Promise<SlotView | null> {
  if (!isUuid(slotId)) {
    return null;
  }
  const query = db
    .select(slotViewColumns)
    .from(slots)
    .innerJoin(practitioners, eq(practitioners.id, slots.practitionerId))
    .where(and(eq(slots.id, slotId), eq(practitioners.active, true)));
  const [row] = await (lockPractitioner ? query.for('share', { of: practitioners }) : query);
  return row ?? null;
}

/** A slot ending at the start of a block, or starting at its end, is adjacent. */
export function slotOverlaps(
  practitionerId: string | SQLWrapper,
  startsAt: Date | SQLWrapper,
  endsAt: Date | SQLWrapper,
) {
  return and(eq(slots.practitionerId, practitionerId), lt(slots.startsAt, endsAt), gt(slots.endsAt, startsAt));
}

const noTimeBlock = notExists(
  sql`(select 1 from ${practitionerBlocks} where ${slotOverlaps(practitionerBlocks.practitionerId, practitionerBlocks.startsAt, practitionerBlocks.endsAt)})`,
);

export async function requireSlotForBooking(
  tx: Transaction,
  slotId: string,
  now: Date,
  settings: Pick<ClinicSettings, 'slotHorizonDays'>,
): Promise<SlotView> {
  // Block creation takes an exclusive row lock on the same practitioner. Read
  // blocks in a separate statement after acquiring the lock to see any new block.
  const slot = await findBookableSlot(tx, slotId, true);
  if (!slot) throw new BookingError('slot_not_found');
  assertSlotBookable(slot.startsAt, now, settings);
  const [available] = await tx
    .select({ id: slots.id })
    .from(slots)
    .where(and(eq(slots.id, slot.id), noTimeBlock));
  if (!available) throw new BookingError('slot_blocked');
  return slot;
}

const noConfirmedBooking = notExists(
  sql`(select 1 from ${bookings} where ${bookings.slotId} = ${slots.id} and ${bookings.status} = 'confirmed')`,
);

export async function isSlotFree(db: Executor, slotId: string): Promise<boolean> {
  if (!isUuid(slotId)) {
    return false;
  }
  const [row] = await db
    .select({ id: slots.id })
    .from(slots)
    .where(and(eq(slots.id, slotId), noConfirmedBooking, noTimeBlock));
  return row !== undefined;
}

export interface AvailableSlotsQuery {
  practitionerId: string;
  /** Slots must start strictly after this instant. */
  after: Date;
  /** Slots must start at or before this instant. */
  until: Date;
}

/** Available slots of an active practitioner, earliest first. */
export async function listAvailableSlots(db: Executor, query: AvailableSlotsQuery): Promise<SlotView[]> {
  if (!isUuid(query.practitionerId) || query.until <= query.after) {
    return [];
  }
  return db
    .select(slotViewColumns)
    .from(slots)
    .innerJoin(practitioners, eq(practitioners.id, slots.practitionerId))
    .where(
      and(
        eq(slots.practitionerId, query.practitionerId),
        eq(practitioners.active, true),
        gt(slots.startsAt, query.after),
        lte(slots.startsAt, query.until),
        noConfirmedBooking,
        noTimeBlock,
      ),
    )
    .orderBy(asc(slots.startsAt));
}
