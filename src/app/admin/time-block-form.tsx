'use client';

import { useActionState } from 'react';
import { TIME_BLOCK_ERRORS } from '../messages';
import { saveTimeBlockAction, type TimeBlockFormState } from './time-block-action';

const errorFields = {
  practitionerId: 'practitionerId',
  startsAt: 'startsAt',
  endsAt: 'endsAt',
  reason: 'reason',
  startClockChange: 'startsAt',
  endClockChange: 'endsAt',
  timeOrder: 'endsAt',
} as const;

export function TimeBlockForm({
  practitioners,
  timeZone,
  maxReasonLength,
}: {
  practitioners: { id: string; name: string }[];
  timeZone: string;
  maxReasonLength: number;
}) {
  const [state, action, pending] = useActionState(saveTimeBlockAction, null);
  const errorField = state ? errorFields[state.error] : undefined;
  const errorFor = (field: keyof TimeBlockFormState['values']) =>
    state && errorField === field ? (
      <p id="time-block-error" className="alert mt-2" role="alert" data-testid="time-block-error">
        {TIME_BLOCK_ERRORS[state.error]}
      </p>
    ) : null;
  const errorProps = (field: keyof TimeBlockFormState['values']) => ({
    'aria-invalid': errorField === field || undefined,
    'aria-describedby': errorField === field ? 'time-block-error' : undefined,
  });

  if (practitioners.length === 0) return <p>There are no active physiotherapists to block time for.</p>;

  return (
    <form action={action} aria-busy={pending} className="space-y-4 pb-4" data-testid="time-block-form">
      <p id="time-block-time-zone">Enter start and end times in the clinic’s time zone ({timeZone}).</p>
      <div>
        <label>
          Physiotherapist
          <select
            name="practitionerId"
            defaultValue={state?.values.practitionerId ?? ''}
            required
            className="min-h-11"
            data-testid="time-block-practitioner"
            {...errorProps('practitionerId')}
          >
            <option value="" disabled>
              Choose a physiotherapist
            </option>
            {practitioners.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {errorFor('practitionerId')}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label>
            Start date and time
            <input
              type="datetime-local"
              name="startsAt"
              defaultValue={state?.values.startsAt}
              required
              className="min-h-11 min-w-0"
              data-testid="time-block-start"
              {...errorProps('startsAt')}
              aria-describedby={
                errorField === 'startsAt' ? 'time-block-time-zone time-block-error' : 'time-block-time-zone'
              }
            />
          </label>
          {errorFor('startsAt')}
        </div>
        <div className="min-w-0">
          <label>
            End date and time
            <input
              type="datetime-local"
              name="endsAt"
              defaultValue={state?.values.endsAt}
              required
              className="min-h-11 min-w-0"
              data-testid="time-block-end"
              {...errorProps('endsAt')}
              aria-describedby={
                errorField === 'endsAt' ? 'time-block-time-zone time-block-error' : 'time-block-time-zone'
              }
            />
          </label>
          {errorFor('endsAt')}
        </div>
      </div>
      <div>
        <label>
          Reason (optional)
          <input
            name="reason"
            defaultValue={state?.values.reason}
            maxLength={maxReasonLength}
            className="min-h-11"
            data-testid="time-block-reason"
            {...errorProps('reason')}
          />
        </label>
        {errorFor('reason')}
      </div>
      <button
        type="submit"
        className="button min-h-11 disabled:opacity-70"
        disabled={pending}
        data-testid="save-time-block"
      >
        {pending ? 'Blocking time…' : 'Block time'}
      </button>
    </form>
  );
}
