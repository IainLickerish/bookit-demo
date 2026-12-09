import { describe, expect, it } from 'vitest';
import { parseBookingFilters } from '@/server/admin/bookings';
import { adminSettingsInput } from '@/server/admin/settings';
import { bookingsCsv, csvField } from '@/server/export/csv';

describe('M0-24b REQ-18.1-01 REQ-18.1-03 admin CSV and validation', () => {
  it('writes a BOM, RFC 4180 quotes and CRLF records with embedded newlines', () => {
    const csv = bookingsCsv([
      {
        id: 'booking-1',
        patientName: 'Zoe Bronte, "Lukasz"\nSiobhan O Briain',
        practitionerId: 'p1',
        practitionerName: 'Pat',
        startsAt: new Date('2026-10-25T09:00:00Z'),
        endsAt: new Date('2026-10-25T09:45:00Z'),
        status: 'confirmed',
        lateCancellation: false,
        phone: null,
      },
    ]);
    const bytes = Buffer.from(csv, 'utf8');
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.toString('utf8')).toBe(csv);
    expect(csv).toContain('"Zoe Bronte, ""Lukasz""\nSiobhan O Briain"');
    expect(csv).toContain('"2026-10-25T09:00:00.000Z"');
    expect(csv.endsWith('\r\n')).toBe(true);
    expect(bookingsCsv([]).split('\r\n')).toHaveLength(2);
  });
  it.each(['=1+1', '+SUM(1,2)', '-1+2', '@SUM(1,2)', '  =HYPERLINK("x")', '\t=1+1', '\r=1+1'])(
    'exports formula-leading text as inert quoted text: %j',
    (value) => {
      expect(csvField(value)).toBe(`"'${value.replaceAll('"', '""')}"`);
    },
  );
  it('exports accented client names exactly as written', () => {
    const csv = bookingsCsv([
      {
        id: 'booking-1',
        patientName: 'Zoë Brontë',
        practitionerId: 'p1',
        practitionerName: 'Pat',
        startsAt: new Date('2026-10-25T09:00:00Z'),
        endsAt: new Date('2026-10-25T09:45:00Z'),
        status: 'confirmed',
        lateCancellation: false,
        phone: null,
      },
    ]);
    expect(csv).toContain('"Zoë Brontë"');
    expect(Buffer.from(csv, 'utf8').includes(Buffer.from('"Zoë Brontë"', 'utf8'))).toBe(true);
  });
  it('neutralises formula-leading accented names', () => {
    expect(csvField('=Zoë')).toBe(`"'=Zoë"`);
    const csv = bookingsCsv([
      {
        id: 'booking-1',
        patientName: '=Zoë',
        practitionerId: 'p1',
        practitionerName: 'Pat',
        startsAt: new Date('2026-10-25T09:00:00Z'),
        endsAt: new Date('2026-10-25T09:45:00Z'),
        status: 'confirmed',
        lateCancellation: false,
        phone: null,
      },
    ]);
    expect(csv).toContain(`"'=Zoë"`);
  });
  it('keeps normal commas, quotes and newlines inside one field', () => {
    expect(csvField('Ada, "Clinic"\nTest')).toBe('"Ada, ""Clinic""\nTest"');
  });
  it('accepts optional filters and rejects invalid, repeated and tenant selectors', () => {
    expect(parseBookingFilters(new URLSearchParams('date=2026-10-25&status=cancelled&practitionerId='))).toEqual({
      date: '2026-10-25',
      status: 'cancelled',
    });
    for (const query of [
      'date=2026-02-30',
      'status=unknown',
      'status=confirmed&status=cancelled',
      'practitionerId=invalid',
      'tenant=beacon',
      'product=BEACON',
      'databaseUrl=foreign',
      '__proto__=foreign',
    ]) {
      expect(() => parseBookingFilters(new URLSearchParams(query)), query).toThrow('Invalid booking filters');
    }
  });
  it('validates settings without permitting changes to other booking rules', () => {
    const valid = {
      clinicName: 'Demo Clinic',
      timeZone: 'Europe/London',
      lateCancellationHours: 48,
      includeContactInConfirmation: false,
    };
    expect(adminSettingsInput.parse(valid)).toEqual(valid);
    for (const change of [
      { clinicName: '' },
      { timeZone: 'invalid' },
      { lateCancellationHours: -1 },
      { lateCancellationHours: 1.5 },
      { lateCancellationHours: 337 },
      { slotHorizonDays: 1 },
    ]) {
      expect(adminSettingsInput.safeParse({ ...valid, ...change }).success).toBe(false);
    }
  });
});
