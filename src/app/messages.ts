import type { BlockRefusalCode } from '@/server/admin/blocks';
import { BOOKING_ERRORS, isBookingErrorCode } from '@/server/bookings/errors';

const NOTICES = {
  booked: 'Booking confirmed.',
  cancelled: 'Booking cancelled.',
  cancelled_late: 'Booking cancelled. This was a late cancellation.',
  rescheduled: 'Booking rescheduled.',
  time_blocked: 'Time blocked.',
  block_removed: 'Block removed.',
} as const;

const BLOCK_ERRORS: Record<BlockRefusalCode, string> = {
  invalid:
    'That time could not be blocked. Choose a physiotherapist, a date and start and end times that exist on that date.',
  end_not_after_start: 'The end time is not after the start time. Please choose a later end time.',
  already_ended: 'That time has already passed. Please choose a time that has not ended yet.',
  practitioner_not_found: 'That physiotherapist is not taking sessions. Please choose another physiotherapist.',
  block_not_found: 'That block has already been removed. Check the list of upcoming blocks below.',
};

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

/** Text for a staff block-form error code from the query string. */
export function blockErrorText(code: string | undefined): string | null {
  return code !== undefined && Object.hasOwn(BLOCK_ERRORS, code) ? BLOCK_ERRORS[code as BlockRefusalCode] : null;
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
