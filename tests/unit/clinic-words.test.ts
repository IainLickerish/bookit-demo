import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BOOKING_ERRORS } from '@/server/bookings/errors';

const appointment = /appointment/i;

describe("the clinic's words: session, not appointment (TR-3)", () => {
  it('no page says appointment', () => {
    const files = readdirSync('src/app', { recursive: true, encoding: 'utf8' }).filter((file) => /\.tsx?$/.test(file));
    expect(files.length).toBeGreaterThan(0);
    const offenders = files.filter((file) => appointment.test(readFileSync(path.join('src/app', file), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('no booking refusal says appointment', () => {
    const offenders = Object.entries(BOOKING_ERRORS)
      .filter(([, error]) => appointment.test(error.message))
      .map(([key]) => key);
    expect(offenders).toEqual([]);
  });

  it('the user guide says session, not appointment', () => {
    const directory = 'docs/user-guide/acme';
    const offenders = readdirSync(directory).filter(
      (file) => appointment.test(file) || appointment.test(readFileSync(path.join(directory, file), 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
