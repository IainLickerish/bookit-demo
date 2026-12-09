import { and, asc, eq, gt } from 'drizzle-orm';
import { z } from 'zod';
import type { Database, Executor } from '@/db/client';
import { bookings, practitionerBlocks, practitioners, slots, users } from '@/db/schema';
import type { Clock } from '@/lib/clock';
import { newId } from '@/lib/ids';
import { isLocalDate, isLocalTime, minutesOfLocalTime, zonedTimeToUtc } from '@/lib/time';
import { isUuid } from '../bookings/queries';
import { blockOverlapsSlot } from '../slots/queries';

export const blockFormInput = z.strictObject({
  practitionerId: z.uuid(),
  date: z.string().refine(isLocalDate),
  startTime: z.string().refine(isLocalTime),
  endTime: z.string().refine(isLocalTime),
});
export type BlockForm = z.infer<typeof blockFormInput>;

export type BlockRefusalCode =
  'invalid' | 'end_not_after_start' | 'already_ended' | 'practitioner_not_found' | 'block_not_found';

export interface BlockInput {
  practitionerId: string;
  startsAt: Date;
  endsAt: Date;
}

export type BlockResult<T> = { ok: true; value: T } | { ok: false; code: BlockRefusalCode };

/** The block form's values as UTC instants, read in the clinic's time zone. */
export function parseBlockForm(values: unknown, timeZone: string, now: Date): BlockResult<BlockInput> {
  const parsed = blockFormInput.safeParse(values);
  if (!parsed.success) return { ok: false, code: 'invalid' };
  const { practitionerId, date, startTime, endTime } = parsed.data;
  if (minutesOfLocalTime(endTime) <= minutesOfLocalTime(startTime)) return { ok: false, code: 'end_not_after_start' };
  const startsAt = zonedTimeToUtc(date, startTime, timeZone);
  const endsAt = zonedTimeToUtc(date, endTime, timeZone);
  if (!startsAt || !endsAt) return { ok: false, code: 'invalid' };
  if (endsAt <= now) return { ok: false, code: 'already_ended' };
  return { ok: true, value: { practitionerId, startsAt, endsAt } };
}

/**
 * Saves a block. The practitioner row stays locked until the block commits, so a booking
 * of the same practitioner (which locks it for share) never lands inside it unseen.
 */
export async function createBlock(db: Database, clock: Clock, input: BlockInput): Promise<BlockResult<string>> {
  return db.transaction(async (tx) => {
    const [practitioner] = await tx
      .select({ id: practitioners.id })
      .from(practitioners)
      .where(and(eq(practitioners.id, input.practitionerId), eq(practitioners.active, true)))
      .for('update');
    if (!practitioner) return { ok: false, code: 'practitioner_not_found' } as const;
    const id = newId(clock);
    await tx.insert(practitionerBlocks).values({ id, ...input, createdAt: clock.now() });
    return { ok: true, value: id } as const;
  });
}

/** Whether a block was removed; an unknown id removes nothing. */
export async function removeBlock(db: Executor, blockId: string): Promise<boolean> {
  if (!isUuid(blockId)) return false;
  const removed = await db
    .delete(practitionerBlocks)
    .where(eq(practitionerBlocks.id, blockId))
    .returning({ id: practitionerBlocks.id });
  return removed.length === 1;
}

/** Blocks that have not ended yet, earliest start first. */
export async function listUpcomingBlocks(db: Executor, now: Date) {
  return db
    .select({
      id: practitionerBlocks.id,
      practitionerName: practitioners.name,
      startsAt: practitionerBlocks.startsAt,
      endsAt: practitionerBlocks.endsAt,
    })
    .from(practitionerBlocks)
    .innerJoin(practitioners, eq(practitioners.id, practitionerBlocks.practitionerId))
    .where(gt(practitionerBlocks.endsAt, now))
    .orderBy(asc(practitionerBlocks.startsAt), asc(practitionerBlocks.id));
}

/** Confirmed bookings inside a block; they stay booked so the clinic can contact the clients. */
export async function listAffectedBookings(db: Executor, blockId: string) {
  if (!isUuid(blockId)) return [];
  return db
    .select({ id: bookings.id, patientName: users.name, startsAt: slots.startsAt })
    .from(bookings)
    .innerJoin(users, eq(users.id, bookings.patientId))
    .innerJoin(slots, eq(slots.id, bookings.slotId))
    .innerJoin(practitionerBlocks, blockOverlapsSlot)
    .where(and(eq(practitionerBlocks.id, blockId), eq(bookings.status, 'confirmed')))
    .orderBy(asc(slots.startsAt), asc(bookings.id));
}
