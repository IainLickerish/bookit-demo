import { and, asc, eq, exists, gt, lt, lte, notExists, sql, type SQL } from 'drizzle-orm';
import type { Executor } from '@/db/client';
import { bookings, practitionerBlocks, practitioners, slots } from '@/db/schema';
import { isUuid } from '../bookings/queries';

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
export async function findBookableSlot(db: Executor, slotId: string): Promise<SlotView | null> {
  if (!isUuid(slotId)) {
    return null;
  }
  const [row] = await db
    .select(slotViewColumns)
    .from(slots)
    .innerJoin(practitioners, eq(practitioners.id, slots.practitionerId))
    .where(and(eq(slots.id, slotId), eq(practitioners.active, true)));
  return row ?? null;
}

const noConfirmedBooking = notExists(
  sql`(select 1 from ${bookings} where ${bookings.slotId} = ${slots.id} and ${bookings.status} = 'confirmed')`,
);

/** A block of the slot's practitioner overlaps the slot; a block that only touches its start or end does not. */
export const blockOverlapsSlot: SQL = sql`${and(
  eq(practitionerBlocks.practitionerId, slots.practitionerId),
  lt(practitionerBlocks.startsAt, slots.endsAt),
  gt(practitionerBlocks.endsAt, slots.startsAt),
)}`;

const overlappingBlock = sql`(select 1 from ${practitionerBlocks} where ${blockOverlapsSlot})`;

export async function isSlotFree(db: Executor, slotId: string): Promise<boolean> {
  if (!isUuid(slotId)) {
    return false;
  }
  const [row] = await db
    .select({ id: slots.id })
    .from(slots)
    .where(and(eq(slots.id, slotId), noConfirmedBooking, notExists(overlappingBlock)));
  return row !== undefined;
}

/** Whether staff have blocked time that overlaps the slot. */
export async function isSlotBlocked(db: Executor, slotId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: slots.id })
    .from(slots)
    .where(and(eq(slots.id, slotId), exists(overlappingBlock)));
  return row !== undefined;
}

export interface AvailableSlotsQuery {
  practitionerId: string;
  /** Slots must start strictly after this instant. */
  after: Date;
  /** Slots must start at or before this instant. */
  until: Date;
}

/** Unbooked, unblocked slots of an active practitioner, earliest first. */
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
        notExists(overlappingBlock),
      ),
    )
    .orderBy(asc(slots.startsAt));
}
