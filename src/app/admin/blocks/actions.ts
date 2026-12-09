'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDatabase } from '@/db/client';
import { createTimeBlock, parseTimeBlockInput, removeTimeBlock, TimeBlockError } from '@/server/admin/blocks';
import { adminDependencies, requireAdmin } from '@/server/admin/context';
import { withoutQueryDetails } from '@/server/errors';
import { loadClinicSettings } from '@/server/settings';

function formText(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
}

/** The code of a refused block operation; anything else is rethrown. */
function refusalCode(error: unknown): string {
  if (error instanceof TimeBlockError) return error.code;
  throw withoutQueryDetails(error);
}

export async function blockTimeAction(form: FormData): Promise<void> {
  const user = await requireAdmin();
  const settings = await loadClinicSettings(getDatabase());
  const input = parseTimeBlockInput(
    {
      practitionerId: formText(form, 'practitionerId'),
      date: formText(form, 'date'),
      startTime: formText(form, 'startTime'),
      endTime: formText(form, 'endTime'),
    },
    settings.timeZone,
  );
  if (!input) redirect('/admin/blocks?error=invalid');
  let destination: string;
  try {
    const { affected } = await createTimeBlock(await adminDependencies(), user.id, input);
    destination = affected.length === 0 ? '/admin/blocks?notice=blocked' : '/admin/blocks?notice=blocked_with_bookings';
  } catch (error) {
    destination = `/admin/blocks?error=${refusalCode(error)}`;
  }
  revalidatePath('/admin/blocks');
  redirect(destination);
}

export async function removeBlockAction(form: FormData): Promise<void> {
  const user = await requireAdmin();
  let destination: string;
  try {
    await removeTimeBlock(await adminDependencies(), user.id, formText(form, 'blockId'));
    destination = '/admin/blocks?notice=block_removed';
  } catch (error) {
    destination = `/admin/blocks?error=${refusalCode(error)}`;
  }
  revalidatePath('/admin/blocks');
  redirect(destination);
}
