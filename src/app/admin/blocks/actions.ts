'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getDatabase } from '@/db/client';
import { getClock } from '@/lib/clock';
import type { Logger } from '@/lib/logger';
import {
  createBlock,
  listAffectedBookings,
  parseBlockForm,
  removeBlock,
  type BlockRefusalCode,
} from '@/server/admin/blocks';
import { requireAdmin } from '@/server/admin/context';
import { withoutQueryDetails } from '@/server/errors';
import { requestLogger } from '@/server/request-context';
import { loadClinicSettings } from '@/server/settings';

const BLOCK_FIELDS = ['practitionerId', 'date', 'startTime', 'endTime'] as const;

/** Where a refused block change goes back to, with the entered form values filled in again. */
function refusedDestination(log: Logger, code: BlockRefusalCode, values: Record<string, unknown> = {}): string {
  log.info({ event: 'admin.block_refused', code }, 'Practitioner block refused');
  const query = new URLSearchParams({ error: code });
  for (const [name, value] of Object.entries(values)) {
    if (typeof value === 'string' && value !== '') query.set(name, value);
  }
  return `/admin/blocks?${query.toString()}`;
}

export async function blockTimeAction(form: FormData): Promise<void> {
  await requireAdmin();
  const log = await requestLogger();
  const values = Object.fromEntries(BLOCK_FIELDS.map((name) => [name, form.get(name)]));
  let destination: string;
  try {
    const db = getDatabase();
    const clock = getClock();
    const settings = await loadClinicSettings(db);
    const parsed = parseBlockForm(values, settings.timeZone, clock.now());
    const created = parsed.ok ? await createBlock(db, clock, parsed.value) : parsed;
    if (!created.ok) {
      destination = refusedDestination(log, created.code, values);
    } else {
      const affected = await listAffectedBookings(db, created.value);
      log.info(
        {
          event: 'admin.time_blocked',
          block_id: created.value,
          practitioner_id: values.practitionerId,
          affected_count: affected.length,
        },
        'Practitioner time blocked',
      );
      revalidatePath('/', 'layout');
      destination = `/admin/blocks?notice=time_blocked&block=${created.value}`;
    }
  } catch (error) {
    throw withoutQueryDetails(error);
  }
  redirect(destination);
}

export async function removeBlockAction(form: FormData): Promise<void> {
  await requireAdmin();
  const log = await requestLogger();
  const blockId = form.get('blockId');
  let removed: boolean;
  try {
    removed = typeof blockId === 'string' && (await removeBlock(getDatabase(), blockId));
  } catch (error) {
    throw withoutQueryDetails(error);
  }
  if (!removed) redirect(refusedDestination(log, 'block_not_found'));
  log.info({ event: 'admin.block_removed', block_id: blockId }, 'Practitioner block removed');
  revalidatePath('/', 'layout');
  redirect('/admin/blocks?notice=block_removed');
}
