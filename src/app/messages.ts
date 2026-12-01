import type { TimeBlockError } from '@/server/admin/time-blocks';
import { BOOKING_ERRORS, isBookingErrorCode } from '@/server/bookings/errors';

const NOTICES = {
  booked: 'Booking confirmed.',
  cancelled: 'Booking cancelled.',
  cancelled_late: 'Booking cancelled. This was a late cancellation.',
  rescheduled: 'Booking rescheduled.',
} as const;

export const TIME_BLOCK_SAVED = 'Time blocked.';

export const TIME_BLOCK_ERRORS = {
  practitionerId: 'Please choose an active physiotherapist.',
  startsAt: 'Please enter a valid start date and time.',
  endsAt: 'Please enter a valid end date and time.',
  reason: 'Please enter a shorter reason or leave it blank.',
  startClockChange: 'The clocks change at that time. Please choose a different start time.',
  endClockChange: 'The clocks change at that time. Please choose a different end time.',
  timeOrder: 'Please choose an end time after the start time.',
} satisfies Record<TimeBlockError, string>;

export type NoticeCode = keyof typeof NOTICES;

export function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Text for a notice code from the query string; unknown codes show nothing. */
export function noticeText(code: string | undefined): string | null {
  return code !== undefined && Object.hasOwn(NOTICES, code) ? NOTICES[code as NoticeCode] : null;
}

/** Text for a booking error code from the query string. */
export function errorText(code: string | undefined): string | null {
  return isBookingErrorCode(code) ? BOOKING_ERRORS[code].message : null;
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
