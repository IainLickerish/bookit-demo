import { eq } from 'drizzle-orm';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import AdminBookingsPage from '@/app/admin/page';
import { saveTimeBlockAction } from '@/app/admin/time-block-action';
import MyBookingsPage from '@/app/bookings/page';
import { practitionerBlocks, practitioners } from '@/db/schema';
import { createSession } from '@/server/auth/session';
import { bookSlot } from '@/server/bookings/book';
import { loadDayView } from '@/server/slots/day-view';
import { seedClinic, type SeededClinic } from '../helpers/clinic';
import { manualClock } from '../helpers/clock';
import { emptyDatabase, startTestDatabase, type TestDatabase } from '../helpers/database';
import { captureLogs } from '../helpers/logs';
import { testMail } from '../helpers/mail';

let database: TestDatabase;
let clinic: SeededClinic;
let token: string;
const clock = manualClock('2026-10-19T07:00:00Z');

vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => ({ value: token }) }),
  headers: async () => new Headers(),
}));
vi.mock('@/db/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/db/client')>()),
  getDatabase: () => database.db,
}));
vi.mock('@/lib/clock', () => ({ getClock: () => clock }));

beforeAll(async () => {
  database = await startTestDatabase();
});

afterAll(async () => {
  await database?.stop();
});

beforeEach(async () => {
  await emptyDatabase(database.db);
  clinic = await seedClinic(database.db, clock, { settings: { slotHorizonDays: 7 } });
  token = (await createSession(database.db, clock, clinic.admin.id)).token;
});

function input() {
  const form = new FormData();
  form.set('practitionerId', clinic.practitioners.weekdays);
  form.set('startsAt', '2026-10-20T09:30');
  form.set('endsAt', '2026-10-20T10:00');
  return form;
}

async function saveBlock() {
  // A successful post redirects to a saved block result on Clinic bookings.
  await expect(saveTimeBlockAction(null, input())).rejects.toMatchObject({
    digest: expect.stringContaining('/admin?block='),
  });
  const blocks = await database.db.select().from(practitionerBlocks);
  expect(blocks).toHaveLength(1);
  return blocks[0]!;
}

async function bookOverlappingSession() {
  const { slots } = await loadDayView(database.db, clock, {
    practitionerId: clinic.practitioners.weekdays,
    date: '2026-10-20',
  });
  return bookSlot(
    { db: database.db, clock, log: captureLogs(clock).log, mail: testMail() },
    { patientId: clinic.patient1.id, slotId: slots[0]!.id },
  );
}

function clinicBookings(block: string) {
  return AdminBookingsPage({ searchParams: Promise.resolve({ block }) });
}

it('lets staff save a block from Clinic bookings and shows the affected client and session in the warning', async () => {
  const booking = await bookOverlappingSession();
  await database.db
    .update(practitioners)
    .set({ active: false })
    .where(eq(practitioners.id, clinic.practitioners.weekdays));
  const initialPage = renderToStaticMarkup(await AdminBookingsPage({ searchParams: Promise.resolve({}) }));
  const choices = /<select[^>]*data-testid="time-block-practitioner"[^>]*>(.*?)<\/select>/.exec(initialPage)?.[1];
  expect(choices).toContain(`<option value="${clinic.practitioners.weekdays}">Pat Physio</option>`);
  expect(initialPage).toContain('Reason (optional)');
  const saved = await saveBlock();
  expect(saved).toMatchObject({
    practitionerId: clinic.practitioners.weekdays,
    startsAt: new Date('2026-10-20T08:30:00Z'),
    endsAt: new Date('2026-10-20T09:00:00Z'),
    reason: null,
  });
  const page = renderToStaticMarkup(await clinicBookings(saved.id));
  const warning = /data-testid="time-block-warning">(.+?)<\/section>/.exec(page)?.[1];
  expect(warning).toContain(clinic.patient1.name);
  expect(warning).toContain('Tue, 20 Oct 2026, 09:00');
  expect(warning).toContain('Tue, 20 Oct 2026, 09:45');
  expect(page).toContain('Time blocked.');

  token = (await createSession(database.db, clock, clinic.patient1.id)).token;
  const myBookings = renderToStaticMarkup(await MyBookingsPage({ searchParams: Promise.resolve({}) }));
  expect(myBookings).toContain(`data-booking-id="${booking.id}" data-status="confirmed"`);
});

it('preserves the staff form values when the time range is refused', async () => {
  const form = input();
  form.set('endsAt', '2026-10-20T09:00');
  form.set('reason', 'Training');
  await expect(saveTimeBlockAction(null, form)).resolves.toEqual({
    values: Object.fromEntries(form),
    error: 'timeOrder',
  });
  expect(await database.db.select().from(practitionerBlocks)).toEqual([]);
});

it('keeps the active booking filters, results and export aligned after a block is saved', async () => {
  await bookOverlappingSession();
  const filters = 'date=2026-10-20&status=cancelled';
  const initialPage = renderToStaticMarkup(
    await AdminBookingsPage({ searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(filters))) }),
  );
  const encodedFilters = filters.replace('&', '&amp;');
  const hiddenFilters = /<input[^>]*name="bookingFilters"[^>]*>/.exec(initialPage)?.[0];
  expect(hiddenFilters).toContain(`value="${encodedFilters}"`);

  const form = input();
  form.set('bookingFilters', filters);
  const destination = await saveTimeBlockAction(null, form).catch((error: unknown) => {
    if (!(error instanceof Error) || !('digest' in error) || typeof error.digest !== 'string') throw error;
    return error.digest.split(';')[2];
  });
  if (typeof destination !== 'string') throw new Error('Expected the block save to redirect.');
  expect(destination).toMatch(/^\/admin\?date=2026-10-20&status=cancelled&block=/);

  const params = new URL(destination, 'https://clinic.test').searchParams;
  const page = renderToStaticMarkup(
    await AdminBookingsPage({ searchParams: Promise.resolve(Object.fromEntries(params)) }),
  );
  expect(page).toContain('data-testid="time-block-warning"');
  expect(page).toContain(clinic.patient1.name);
  expect(/<input[^>]*data-testid="admin-date"[^>]*>/.exec(page)?.[0]).toContain('value="2026-10-20"');
  expect(page).toContain('<option value="cancelled" selected="">Cancelled</option>');
  expect(page).toContain('data-testid="admin-row-count">0 bookings');
  expect(page).not.toContain('data-testid="admin-booking-row"');
  expect(page).toContain(`href="/api/admin/export?${encodedFilters}"`);
});

it('keeps block warnings and writes staff-only and other clients’ bookings private', async () => {
  const booking = await bookOverlappingSession();
  const saved = await saveBlock();

  for (const [signedInToken, destination] of [
    [(await createSession(database.db, clock, clinic.patient2.id)).token, '/bookings'],
    ['', '/auth/sign-in'],
  ] as const) {
    token = signedInToken;
    const redirect = { digest: expect.stringContaining(`;${destination};`) };
    await expect(clinicBookings(saved.id)).rejects.toMatchObject(redirect);
    await expect(saveTimeBlockAction(null, input())).rejects.toMatchObject(redirect);
  }

  token = (await createSession(database.db, clock, clinic.patient2.id)).token;
  const page = renderToStaticMarkup(await MyBookingsPage({ searchParams: Promise.resolve({ block: saved.id }) }));
  expect(page).not.toContain(booking.id);
  expect(page).not.toContain(clinic.patient1.name);
  expect(page).not.toContain('time-block-form');
  expect(await database.db.select().from(practitionerBlocks)).toEqual([saved]);
});
