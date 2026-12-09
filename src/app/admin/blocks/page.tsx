import Link from 'next/link';
import { getDatabase } from '@/db/client';
import { getClock } from '@/lib/clock';
import { formatLocalTime, formatSlot } from '@/lib/time';
import { listAffectedBookings, listUpcomingBlocks } from '@/server/admin/blocks';
import { requireAdmin } from '@/server/admin/context';
import { loadClinicSettings } from '@/server/settings';
import { listActivePractitioners } from '@/server/slots/queries';
import { blockErrorText, noticeText, single, type SearchParams } from '../../messages';
import { blockTimeAction, removeBlockAction } from './actions';

export default async function AdminBlocksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const noticeCode = single(params.notice);
  const notice = noticeText(noticeCode);
  const error = blockErrorText(single(params.error));
  const blockId = noticeCode === 'time_blocked' ? single(params.block) : undefined;
  const db = getDatabase();
  const [settings, practitioners, blocks, affected] = await Promise.all([
    loadClinicSettings(db),
    listActivePractitioners(db),
    listUpcomingBlocks(db, getClock().now()),
    blockId ? listAffectedBookings(db, blockId) : [],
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
      {affected.length > 0 ? (
        <div className="my-6">
          <h2>Already booked in this time</h2>
          <p>These sessions are still booked. Please contact these clients about their sessions.</p>
          <ul data-testid="block-affected">
            {affected.map((booking) => (
              <li key={booking.id} data-testid="block-affected-row">
                {booking.patientName}, {formatSlot(booking.startsAt, settings.timeZone)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <form action={blockTimeAction} className="my-6 grid gap-4 sm:grid-cols-2">
        <label>
          Physiotherapist
          <select
            name="practitionerId"
            defaultValue={single(params.practitionerId) ?? ''}
            required
            data-testid="block-practitioner"
          >
            <option value="">Choose a physiotherapist</option>
            {practitioners.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date ({settings.timeZone})
          <input type="date" name="date" defaultValue={single(params.date) ?? ''} required data-testid="block-date" />
        </label>
        <label>
          Start time
          <input
            type="time"
            name="startTime"
            defaultValue={single(params.startTime) ?? ''}
            required
            data-testid="block-start"
          />
        </label>
        <label>
          End time
          <input
            type="time"
            name="endTime"
            defaultValue={single(params.endTime) ?? ''}
            required
            data-testid="block-end"
          />
        </label>
        <button type="submit" className="button" data-testid="block-save">
          Block time
        </button>
      </form>
      <h2>Upcoming blocks</h2>
      {blocks.length === 0 ? (
        <p data-testid="blocks-empty">No time is blocked. Use the form above to block a physiotherapist&apos;s time.</p>
      ) : (
        <ul className="space-y-3">
          {blocks.map((block) => (
            <li key={block.id} className="flex flex-wrap items-center gap-4 border-t pt-3" data-testid="block-row">
              <span>
                {block.practitionerName}: {formatSlot(block.startsAt, settings.timeZone)} to{' '}
                {formatLocalTime(block.endsAt, settings.timeZone)}
              </span>
              <form action={removeBlockAction}>
                <input type="hidden" name="blockId" value={block.id} />
                <button type="submit" className="button-secondary" data-testid="block-remove">
                  Remove block
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
