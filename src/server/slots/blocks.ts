import { and, eq, exists, gt, lt, sql } from 'drizzle-orm';
import type { Executor } from '@/db/client';
import { practitionerBlocks, practitioners, slots } from '@/db/schema';
import { BookingError } from '../bookings/errors';

/**
 * True when a block of the slot's practitioner overlaps the slot. A slot only
 * partly inside a block counts as blocked, so no session runs into an absence.
 */
export const slotIsBlocked = exists(
  sql`(select 1 from ${practitionerBlocks} where ${practitionerBlocks.practitionerId} = ${slots.practitionerId} and ${practitionerBlocks.startsAt} < ${slots.endsAt} and ${practitionerBlocks.endsAt} > ${slots.startsAt})`,
);

/**
 * Refuses a slot inside a block. Call it in the booking's transaction: the
 * share lock on the practitioner waits for a block being created at the same
 * time (which holds a stronger lock), so the two cannot both slip through.
 */
export async function assertSlotNotBlocked(
  tx: Executor,
  slot: { practitionerId: string; startsAt: Date; endsAt: Date },
): Promise<void> {
  await tx
    .select({ id: practitioners.id })
    .from(practitioners)
    .where(eq(practitioners.id, slot.practitionerId))
    .for('share');
  const [block] = await tx
    .select({ id: practitionerBlocks.id })
    .from(practitionerBlocks)
    .where(
      and(
        eq(practitionerBlocks.practitionerId, slot.practitionerId),
        lt(practitionerBlocks.startsAt, slot.endsAt),
        gt(practitionerBlocks.endsAt, slot.startsAt),
      ),
    )
    .limit(1);
  if (block) {
    throw new BookingError('slot_blocked');
  }
}
