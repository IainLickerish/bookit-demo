import { expect, it, vi } from 'vitest';

it('reuses the formatter when displaying different calendar dates', async () => {
  const dateTimeFormat = vi.spyOn(Intl, 'DateTimeFormat');
  try {
    const { formatLocalDate } = await import('@/lib/time');

    expect(formatLocalDate('2027-03-27')).toBe('Saturday, 27 March 2027');
    expect(formatLocalDate('2027-03-29')).toBe('Monday, 29 March 2027');
    expect(dateTimeFormat).toHaveBeenCalledTimes(1);
  } finally {
    dateTimeFormat.mockRestore();
  }
});
