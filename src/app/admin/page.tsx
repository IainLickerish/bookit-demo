import Link from 'next/link';
import { getDatabase } from '@/db/client';
import { formatSlot } from '@/lib/time';
import { requireAdmin } from '@/server/admin/context';
import {
  listAdminBookings,
  listAdminPractitioners,
  parseBookingFilters,
  type BookingFilters,
} from '@/server/admin/bookings';
import { loadTimeBlock, MAX_BLOCK_REASON_LENGTH } from '@/server/admin/time-blocks';
import { withoutQueryDetails } from '@/server/errors';
import { loadClinicSettings } from '@/server/settings';
import { TIME_BLOCK_SAVED, type SearchParams } from '../messages';
import { TimeBlockForm } from './time-block-form';

export default async function AdminBookingsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === 'block') continue;
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) query.append(key, item);
  }
  let filters: BookingFilters = {};
  let invalid = false;
  try {
    filters = parseBookingFilters(query);
  } catch {
    invalid = true;
  }
  const db = getDatabase();
  const [settings, practitioners, block] = await Promise.all([
    loadClinicSettings(db),
    listAdminPractitioners(db),
    loadTimeBlock(db, typeof params.block === 'string' ? params.block : undefined),
  ]).catch((error: unknown) => {
    throw withoutQueryDetails(error);
  });
  const rows = invalid ? [] : await listAdminBookings(db, filters, settings.timeZone);
  const exportQuery = new URLSearchParams(Object.entries(filters)).toString();
  return (
    <section>
      <h1>Clinic bookings</h1>
      <p>
        <Link href="/admin/settings" prefetch={false} className="underline" data-testid="admin-settings-link">
          Clinic settings
        </Link>
      </p>
      {block ? (
        <div className="my-4" data-testid="time-block-result">
          <div role="status" className="notice" data-testid="time-block-saved">
            <p className="font-semibold">{TIME_BLOCK_SAVED}</p>
            <p className="wrap-anywhere">
              {block.practitionerName}, {formatSlot(block.startsAt, settings.timeZone)} to{' '}
              {formatSlot(block.endsAt, settings.timeZone)} ({settings.timeZone})
            </p>
            {block.reason ? <p className="wrap-anywhere">{block.reason}</p> : null}
          </div>
          {block.affectedBookings.length > 0 ? (
            <section
              aria-labelledby="time-block-warning-heading"
              aria-live="polite"
              className="notice border-amber-200 bg-amber-50 text-amber-900"
              data-testid="time-block-warning"
            >
              <h2 id="time-block-warning-heading" className="mt-0">
                Confirmed bookings during this block
              </h2>
              <p>These bookings are still confirmed. Please contact the clients to arrange another time.</p>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {block.affectedBookings.map((booking) => (
                  <li key={booking.id} className="wrap-anywhere tabular-nums" data-testid="time-block-booking">
                    <strong>{booking.patientName}</strong>
                    <div>
                      {formatSlot(booking.startsAt, settings.timeZone)} to{' '}
                      {formatSlot(booking.endsAt, settings.timeZone)}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
      <details className="my-4 rounded border border-slate-300 bg-white px-4" data-testid="time-block-panel">
        <summary className="min-h-11 cursor-pointer py-3 font-medium" data-testid="time-block-toggle">
          Block time
        </summary>
        <TimeBlockForm
          practitioners={practitioners.filter((person) => person.active)}
          timeZone={settings.timeZone}
          maxReasonLength={MAX_BLOCK_REASON_LENGTH}
        />
      </details>
      <form method="get" action="/admin" className="my-6 grid gap-4 sm:grid-cols-3">
        <label>
          Practitioner
          <select name="practitionerId" defaultValue={filters.practitionerId ?? ''} data-testid="admin-practitioner">
            <option value="">All practitioners</option>
            {practitioners.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date ({settings.timeZone})
          <input type="date" name="date" defaultValue={filters.date ?? ''} data-testid="admin-date" />
        </label>
        <label>
          Status
          <select name="status" defaultValue={filters.status ?? ''} data-testid="admin-status">
            <option value="">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <button className="button" type="submit" data-testid="admin-filter">
          Filter bookings
        </button>
        <Link href="/admin" prefetch={false} className="button-secondary">
          Clear filters
        </Link>
      </form>
      {invalid ? (
        <p role="alert" className="alert" data-testid="admin-filter-error">
          Choose a valid practitioner, calendar date and booking status.
        </p>
      ) : (
        <>
          <p data-testid="admin-row-count">{rows.length} bookings</p>
          <a href={`/api/admin/export?${exportQuery}`} className="button-secondary my-3" data-testid="admin-export">
            Export filtered bookings (CSV)
          </a>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Clinic bookings in {settings.timeZone}</caption>
              <thead>
                <tr>
                  <th scope="col">Patient</th>
                  <th scope="col">Practitioner</th>
                  <th scope="col">Appointment</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t" data-testid="admin-booking-row">
                    <td className="py-3">{row.patientName}</td>
                    <td>{row.practitionerName}</td>
                    <td>{formatSlot(row.startsAt, settings.timeZone)}</td>
                    <td>
                      {row.status === 'confirmed'
                        ? 'Confirmed'
                        : row.lateCancellation
                          ? 'Cancelled (late)'
                          : 'Cancelled'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 ? <p>No bookings match these filters.</p> : null}
        </>
      )}
    </section>
  );
}
