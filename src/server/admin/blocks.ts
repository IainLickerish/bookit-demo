import { asc, eq, gt } from 'drizzle-orm';
import { z } from 'zod';
import type { Executor } from '@/db/client';
import { practitionerBlocks, practitioners } from '@/db/schema';
import { newId } from '@/lib/ids';
import { isLocalDate, zonedTimeToUtc } from '@/lib/time';
import { isUuid } from '../bookings/queries';
import { loadClinicSettings } from '../settings';
import { findUserById } from '../users';
import { listAdminBookings, type AdminBooking } from './bookings';
import type { AdminReportDependencies } from './http';

export type TimeBlockRefusalCode = 'not_staff' | 'invalid' | 'ended' | 'not_found';

export class TimeBlockError extends Error {
  override readonly name = 'TimeBlockError';
  readonly code: TimeBlockRefusalCode;

  constructor(code: TimeBlockRefusalCode) {
    super(`Time block refused: ${code}`);
    this.code = code;
  }
}

const localTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const timeBlockFormInput = z.strictObject({
  practitionerId: z.uuid(),
  date: z.string().refine(isLocalDate),
  startTime: localTime,
  endTime: localTime,
});

export interface TimeBlockInput {
  practitionerId: string;
  startsAt: Date;
  endsAt: Date;
}

/** Form values to instants in the clinic's time zone; null when they do not make a valid block. */
export function parseTimeBlockInput(raw: unknown, timeZone: string): TimeBlockInput | null {
  const parsed = timeBlockFormInput.safeParse(raw);
  if (!parsed.success) return null;
  const { practitionerId, date, startTime, endTime } = parsed.data;
  const startsAt = zonedTimeToUtc(date, startTime, timeZone);
  const endsAt = zonedTimeToUtc(date, endTime, timeZone);
  if (!startsAt || !endsAt || endsAt <= startsAt) return null;
  return { practitionerId, startsAt, endsAt };
}

export type TimeBlockDependencies = AdminReportDependencies;

async function assertStaff(db: Executor, actorId: string): Promise<void> {
  const actor = isUuid(actorId) ? await findUserById(db, actorId) : null;
  if (!actor || actor.role !== 'admin') {
    throw new TimeBlockError('not_staff');
  }
}

function affectedBookings(db: Executor, block: TimeBlockInput, timeZone: string): Promise<AdminBooking[]> {
  return listAdminBookings(db, { practitionerId: block.practitionerId, status: 'confirmed' }, timeZone, block);
}

/**
 * Blocks a physiotherapist's time. Sessions already booked in it stay booked;
 * they are returned so staff can contact those clients.
 */
export async function createTimeBlock(
  deps: TimeBlockDependencies,
  actorId: string,
  input: TimeBlockInput,
): Promise<{ id: string; affected: AdminBooking[] }> {
  const result = await deps.db.transaction(async (tx) => {
    await assertStaff(tx, actorId);
    if (input.endsAt <= deps.clock.now()) {
      throw new TimeBlockError('ended');
    }
    if (!isUuid(input.practitionerId) || input.endsAt <= input.startsAt) {
      throw new TimeBlockError('invalid');
    }
    // Waits for bookings of this practitioner in progress (they hold a share lock),
    // so the affected list below includes them and later bookings see the block.
    const [practitioner] = await tx
      .select({ id: practitioners.id })
      .from(practitioners)
      .where(eq(practitioners.id, input.practitionerId))
      .for('no key update');
    if (!practitioner) {
      throw new TimeBlockError('invalid');
    }
    const id = newId(deps.clock);
    await tx.insert(practitionerBlocks).values({
      id,
      practitionerId: input.practitionerId,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      createdAt: deps.clock.now(),
    });
    const settings = await loadClinicSettings(tx);
    return { id, affected: await affectedBookings(tx, input, settings.timeZone) };
  });
  deps.log.info(
    {
      event: 'admin.block_created',
      block_id: result.id,
      practitioner_id: input.practitionerId,
      affected_count: result.affected.length,
    },
    'Time blocked',
  );
  return result;
}

/** Removes a block, so its time can be booked again. */
export async function removeTimeBlock(deps: TimeBlockDependencies, actorId: string, blockId: string): Promise<void> {
  await assertStaff(deps.db, actorId);
  if (!isUuid(blockId)) {
    throw new TimeBlockError('not_found');
  }
  const removed = await deps.db
    .delete(practitionerBlocks)
    .where(eq(practitionerBlocks.id, blockId))
    .returning({ id: practitionerBlocks.id });
  if (removed.length === 0) {
    throw new TimeBlockError('not_found');
  }
  deps.log.info({ event: 'admin.block_removed', block_id: blockId }, 'Block removed');
}

export interface UpcomingBlock extends TimeBlockInput {
  id: string;
  practitionerName: string;
  affected: AdminBooking[];
}

/** Blocks that have not ended yet, earliest first, each with the sessions still booked in it. */
export async function listUpcomingBlocks(db: Executor, now: Date, timeZone: string): Promise<UpcomingBlock[]> {
  const blocks = await db
    .select({
      id: practitionerBlocks.id,
      practitionerId: practitionerBlocks.practitionerId,
      practitionerName: practitioners.name,
      startsAt: practitionerBlocks.startsAt,
      endsAt: practitionerBlocks.endsAt,
    })
    .from(practitionerBlocks)
    .innerJoin(practitioners, eq(practitioners.id, practitionerBlocks.practitionerId))
    .where(gt(practitionerBlocks.endsAt, now))
    .orderBy(asc(practitionerBlocks.startsAt), asc(practitionerBlocks.id));
  return Promise.all(
    blocks.map(async (block) => ({ ...block, affected: await affectedBookings(db, block, timeZone) })),
  );
}
