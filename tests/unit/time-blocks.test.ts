import { describe, expect, it } from 'vitest';
import { parseTimeBlockInput } from '@/server/admin/blocks';

const LONDON = 'Europe/London';
const PRACTITIONER = '019a0000-0000-7000-8000-000000000001';

const form = (overrides: Record<string, unknown> = {}) => ({
  practitionerId: PRACTITIONER,
  date: '2026-10-20',
  startTime: '13:00',
  endTime: '17:00',
  ...overrides,
});

describe('time block form (TR-4 E1)', () => {
  it('turns a summer date and times into UTC instants in the clinic zone', () => {
    expect(parseTimeBlockInput(form(), LONDON)).toEqual({
      practitionerId: PRACTITIONER,
      startsAt: new Date('2026-10-20T12:00:00Z'),
      endsAt: new Date('2026-10-20T16:00:00Z'),
    });
  });

  it('turns a winter date and times into UTC instants in the clinic zone', () => {
    expect(parseTimeBlockInput(form({ date: '2026-12-01', startTime: '09:00', endTime: '10:30' }), LONDON)).toEqual({
      practitionerId: PRACTITIONER,
      startsAt: new Date('2026-12-01T09:00:00Z'),
      endsAt: new Date('2026-12-01T10:30:00Z'),
    });
  });

  it.each([
    ['an end equal to the start', { endTime: '13:00' }],
    ['an end before the start', { startTime: '17:00', endTime: '13:00' }],
    ['a date that does not exist', { date: '2026-02-30' }],
    ['a badly formed date', { date: '20/10/2026' }],
    ['a time that does not exist', { startTime: '25:00' }],
    ['a missing time', { endTime: '' }],
    ['a practitioner that is not an id', { practitionerId: 'priya' }],
    ['an extra field', { tenant: 'other' }],
    ['a start skipped by the clocks going forward', { date: '2027-03-28', startTime: '01:30', endTime: '03:00' }],
  ])('refuses %s', (_label, overrides) => {
    expect(parseTimeBlockInput(form(overrides), LONDON)).toBeNull();
  });

  it('refuses something that is not a form', () => {
    expect(parseTimeBlockInput(null, LONDON)).toBeNull();
  });

  it('accepts a block on the day the clocks go back, ending after it starts', () => {
    const block = parseTimeBlockInput(form({ date: '2026-10-25', startTime: '00:30', endTime: '01:30' }), LONDON);
    expect(block).not.toBeNull();
    expect(block!.startsAt).toEqual(new Date('2026-10-24T23:30:00Z'));
    expect(block!.endsAt.getTime()).toBeGreaterThan(block!.startsAt.getTime());
  });
});
