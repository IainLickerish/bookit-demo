import type { TimeBlockRefusalCode } from '@/server/admin/blocks';
import { BOOKING_ERRORS, isBookingErrorCode } from '@/server/bookings/errors';

const NOTICES = {
  booked: 'Booking confirmed.',
  cancelled: 'Booking cancelled.',
  cancelled_late: 'Booking cancelled. This was a late cancellation.',
  rescheduled: 'Booking rescheduled.',
  blocked: 'Time blocked.',
  blocked_with_bookings: 'Time blocked. The sessions listed below are still booked; contact those clients.',
  block_removed: 'Block removed. The time can be booked again.',
} as const;

const BLOCK_ERRORS = {
  invalid: 'Choose a physiotherapist, a date, and an end time after the start time.',
  ended: 'That time has already passed. Choose a time that has not ended yet.',
  not_found: 'We could not find that block. It may already have been removed.',
  not_staff: 'Only clinic staff can block time.',
} as const satisfies Record<TimeBlockRefusalCode, string>;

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

/** Text for a time block error code from the query string; unknown codes show nothing. */
export function blockErrorText(code: string | undefined): string | null {
  return code !== undefined && Object.hasOwn(BLOCK_ERRORS, code) ? BLOCK_ERRORS[code as TimeBlockRefusalCode] : null;
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
