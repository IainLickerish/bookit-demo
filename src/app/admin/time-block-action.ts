'use server';

import { redirect } from 'next/navigation';
import { getDatabase } from '@/db/client';
import { getClock } from '@/lib/clock';
import { requireAdmin } from '@/server/admin/context';
import { createTimeBlock, type TimeBlockError } from '@/server/admin/time-blocks';
import { withoutQueryDetails } from '@/server/errors';
import { requestLogger } from '@/server/request-context';

export interface TimeBlockFormState {
  values: Record<'practitionerId' | 'startsAt' | 'endsAt' | 'reason', string>;
  error: TimeBlockError;
}

export async function saveTimeBlockAction(
  _previous: TimeBlockFormState | null,
  form: FormData,
): Promise<TimeBlockFormState | null> {
  await requireAdmin();
  const text = (field: string) => {
    const value = form.get(field);
    return typeof value === 'string' ? value : '';
  };
  const values = {
    practitionerId: text('practitionerId'),
    startsAt: text('startsAt'),
    endsAt: text('endsAt'),
    reason: text('reason'),
  };
  const log = await requestLogger();
  const result = await createTimeBlock(getDatabase(), getClock(), values).catch((error: unknown) => {
    throw withoutQueryDetails(error);
  });
  if ('error' in result) return { values, error: result.error };
  log.info({ event: 'admin.time_block_created', block_id: result.id }, 'Time blocked');
  redirect(`/admin?block=${result.id}`);
}
