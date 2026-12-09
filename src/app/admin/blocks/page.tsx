import Link from 'next/link';
import { getDatabase } from '@/db/client';
import { getClock } from '@/lib/clock';
import { formatLocalTime, formatSlot } from '@/lib/time';
import { listUpcomingBlocks } from '@/server/admin/blocks';
import { listAdminPractitioners } from '@/server/admin/bookings';
import { requireAdmin } from '@/server/admin/context';
import { loadClinicSettings } from '@/server/settings';
import { blockErrorText, noticeText, single, type SearchParams } from '../../messages';
import { blockTimeAction, removeBlockAction } from './actions';

export default async function AdminBlocksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const notice = noticeText(single(params.notice));
  const error = blockErrorText(single(params.error));
  const db = getDatabase();
  const settings = await loadClinicSettings(db);
  const [practitioners, blocks] = await Promise.all([
    listAdminPractitioners(db),
    listUpcomingBlocks(db, getClock().now(), settings.timeZone),
  ]);
  return (
    <section>
      <h1>Blocked time</h1>
      <p>
        <Link href="/admin" prefetch={false} className="underline">
          Back to bookings
        </Link>
      </p>
      {notice ? (
        <p role="status" className="notice" data-testid="block-notice">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="alert" data-testid="block-error">
          {error}
        </p>
      ) : null}
      <form action={blockTimeAction} className="my-6 grid gap-4 sm:grid-cols-2">
        <label>
          Physiotherapist
          <select name="practitionerId" required defaultValue="" data-testid="block-practitioner">
            <option value="" disabled>
              Choose a physiotherapist
            </option>
            {practitioners.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date ({settings.timeZone})
          <input type="date" name="date" required data-testid="block-date" />
        </label>
        <label>
          From
          <input type="time" name="startTime" required data-testid="block-start" />
        </label>
        <label>
          Until
          <input type="time" name="endTime" required data-testid="block-end" />
        </label>
        <div>
          <button type="submit" className="button" data-testid="block-submit">
            Block time
          </button>
        </div>
      </form>
      {blocks.length === 0 ? (
        <p data-testid="no-blocks">No time is blocked.</p>
      ) : (
        <ul className="space-y-2" data-testid="blocks">
          {blocks.map((block) => (
            <li
              key={block.id}
              className="rounded border border-slate-200 bg-white p-4"
              data-testid="block-row"
              data-block-id={block.id}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium" data-testid="block-when">
                    {formatSlot(block.startsAt, settings.timeZone)} to{' '}
                    {formatLocalTime(block.endsAt, settings.timeZone)}
                  </p>
                  <p className="text-sm text-slate-600">{block.practitionerName}</p>
                </div>
                <form action={removeBlockAction}>
                  <input type="hidden" name="blockId" value={block.id} />
                  <button type="submit" className="button-secondary" data-testid="block-remove">
                    Remove block
                  </button>
                </form>
              </div>
              {block.affected.length === 0 ? (
                <p className="mt-2 text-sm" data-testid="block-no-affected">
                  No sessions are booked in this time.
                </p>
              ) : (
                <>
                  <p className="mt-2 text-sm">Still booked in this time (not cancelled):</p>
                  <ul className="text-sm" data-testid="block-affected">
                    {block.affected.map((booking) => (
                      <li key={booking.id} data-testid="block-affected-booking">
                        {booking.patientName}, {formatSlot(booking.startsAt, settings.timeZone)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
