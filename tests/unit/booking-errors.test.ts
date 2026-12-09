import { describe, expect, it } from 'vitest';
import { BOOKING_ERRORS } from '@/server/bookings/errors';

describe('booking refusal wording (issue #138)', () => {
  it.each(Object.entries(BOOKING_ERRORS))('says "session", not "appointment", in %s', (_code, { message }) => {
    expect(message).not.toMatch(/appointment/i);
  });
});
