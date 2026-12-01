import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Database } from '@/db/client';
import { bookings, practitionerBlocks, practitioners, slots, users } from '@/db/schema';
import type { Clock } from '@/lib/clock';
import { newId } from '@/lib/ids';
import { isLocalDate, zonedTimeToUtc } from '@/lib/time';
import { isUuid } from '../bookings/queries';
import { loadClinicSettings } from '../settings';
import { slotOverlaps } from '../slots/queries';

const localDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/)
  .refine((value) => isLocalDate(value.slice(0, 10)));

export const MAX_BLOCK_REASON_LENGTH = 300;

const blockInput = z.object({
  practitionerId: z.uuid(),
  startsAt: localDateTime,
  endsAt: localDateTime,
  reason: z
    .string()
    .trim()
    .max(MAX_BLOCK_REASON_LENGTH)
    .refine((value) => !value.includes('\0')),
});

export type TimeBlockError = keyof z.infer<typeof blockInput> | 'startClockChange' | 'endClockChange' | 'timeOrder';

export async function createTimeBlock(
  db: Database,
  clock: Clock,
  input: unknown,
): Promise<{ id: string } | { error: TimeBlockError }> {
  const parsed = blockInput.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return { error: field === 'practitionerId' || field === 'startsAt' || field === 'endsAt' ? field : 'reason' };
  }
  const { practitionerId, startsAt, endsAt, reason } = parsed.data;
  return db.transaction(async (tx) => {
    const { timeZone } = await loadClinicSettings(tx);
    const start = zonedTimeToUtc(startsAt.slice(0, 10), startsAt.slice(11), timeZone, 'reject');
    if (!start) return { error: 'startClockChange' };
    const end = zonedTimeToUtc(endsAt.slice(0, 10), endsAt.slice(11), timeZone, 'reject');
    if (!end) return { error: 'endClockChange' };
    if (end <= start) return { error: 'timeOrder' };

    // Booking and rescheduling take a shared lock on this practitioner before
    // checking blocks. A booking either commits first or sees the saved block.
    const [practitioner] = await tx
      .select({ id: practitioners.id })
      .from(practitioners)
      .where(and(eq(practitioners.id, practitionerId), eq(practitioners.active, true)))
      .for('no key update');
    if (!practitioner) return { error: 'practitionerId' };

    const id = newId(clock);
    await tx.insert(practitionerBlocks).values({
      id,
      practitionerId,
      startsAt: start,
      endsAt: end,
      reason: reason || null,
      createdAt: clock.now(),
    });
    return { id };
  });
}

export async function loadTimeBlock(db: Database, id: string | undefined) {
  if (!isUuid(id)) return null;
  const [block] = await db
    .select({
      practitionerName: practitioners.name,
      practitionerId: practitionerBlocks.practitionerId,
      startsAt: practitionerBlocks.startsAt,
      endsAt: practitionerBlocks.endsAt,
      reason: practitionerBlocks.reason,
    })
    .from(practitionerBlocks)
    .innerJoin(practitioners, eq(practitioners.id, practitionerBlocks.practitionerId))
    .where(eq(practitionerBlocks.id, id));
  if (!block) return null;
  const affectedBookings = await db
    .select({
      id: bookings.id,
      patientName: users.name,
      startsAt: slots.startsAt,
      endsAt: slots.endsAt,
    })
    .from(bookings)
    .innerJoin(slots, eq(slots.id, bookings.slotId))
    .innerJoin(users, eq(users.id, bookings.patientId))
    .where(and(eq(bookings.status, 'confirmed'), slotOverlaps(block.practitionerId, block.startsAt, block.endsAt)))
    .orderBy(asc(slots.startsAt), asc(bookings.id));
  return { ...block, affectedBookings };
}
