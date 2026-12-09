import { describe, expect, it } from 'vitest';
import { parseBlockForm } from '@/server/admin/blocks';

const LONDON = 'Europe/London';
const PRACTITIONER = '019a0000-0000-7000-8000-0000000000aa';
const now = new Date('2026-10-20T07:00:00Z');

const form = (values: Partial<Record<'practitionerId' | 'date' | 'startTime' | 'endTime', unknown>> = {}) => ({
  practitionerId: PRACTITIONER,
  date: '2026-11-03',
  startTime: '13:00',
  endTime: '17:00',
  ...values,
});

describe('staff block form', () => {
  it('converts clinic times to UTC instants in winter and in summer time', () => {
    expect(parseBlockForm(form(), LONDON, now)).toEqual({
      ok: true,
      value: {
        practitionerId: PRACTITIONER,
        startsAt: new Date('2026-11-03T13:00:00Z'),
        endsAt: new Date('2026-11-03T17:00:00Z'),
      },
    });
    expect(parseBlockForm(form({ date: '2026-10-22' }), LONDON, now)).toMatchObject({
      ok: true,
      value: { startsAt: new Date('2026-10-22T12:00:00Z'), endsAt: new Date('2026-10-22T16:00:00Z') },
    });
  });

  it('refuses an end time equal to or before the start time', () => {
    expect(parseBlockForm(form({ endTime: '13:00' }), LONDON, now)).toEqual({ ok: false, code: 'end_not_after_start' });
    expect(parseBlockForm(form({ endTime: '12:30' }), LONDON, now)).toEqual({ ok: false, code: 'end_not_after_start' });
  });

  it('refuses a block that has already ended, and accepts one that has started', () => {
    const today = { date: '2026-10-20', startTime: '07:00' };
    expect(parseBlockForm(form({ ...today, endTime: '08:00' }), LONDON, now)).toEqual({
      ok: false,
      code: 'already_ended',
    });
    expect(parseBlockForm(form({ ...today, endTime: '07:30' }), LONDON, now)).toEqual({
      ok: false,
      code: 'already_ended',
    });
    expect(parseBlockForm(form({ ...today, endTime: '08:01' }), LONDON, now)).toMatchObject({ ok: true });
  });

  it('refuses a malformed date, time or physiotherapist', () => {
    for (const values of [
      { date: '2026-02-30' },
      { date: '' },
      { startTime: '9:00' },
      { endTime: '24:00' },
      { practitionerId: 'not-a-uuid' },
      { practitionerId: undefined },
    ]) {
      expect(parseBlockForm(form(values), LONDON, now)).toEqual({ ok: false, code: 'invalid' });
    }
  });

  it('refuses a start time skipped by the spring clock change', () => {
    expect(parseBlockForm(form({ date: '2027-03-28', startTime: '01:30', endTime: '03:00' }), LONDON, now)).toEqual({
      ok: false,
      code: 'invalid',
    });
  });
});
