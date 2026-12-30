'use client';

import { useState } from 'react';
import { EventResource } from '@/lib/types';

interface ReservationFormProps {
  events: EventResource[];
  defaultEventID?: string;
  onReserve: (payload: { eventID: string; seatsRequested: number }) => Promise<void>;
  apiError?: string | null;
  isSubmitting?: boolean;
}

export function ReservationForm({
  events,
  defaultEventID = '',
  onReserve,
  apiError,
  isSubmitting = false,
}: ReservationFormProps) {
  const [eventID, setEventID] = useState(defaultEventID || events[0]?.eventID || '');
  const [seatsRequested, setSeatsRequested] = useState('1');
  const [validationError, setValidationError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError('');

    if (!eventID.trim()) {
      setValidationError('Please select an event.');
      return;
    }

    const seats = Number(seatsRequested);
    if (!Number.isInteger(seats) || seats < 1) {
      setValidationError('Please enter a valid number of seats (at least 1).');
      return;
    }

    await onReserve({ eventID, seatsRequested: seats });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-slate-900">Reserve a Seat</h2>
      <p className="mt-1 text-sm text-slate-600">
        Select an event and number of seats to reserve.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="eventID" className="block text-sm font-medium text-slate-700">
            Event
          </label>
          <select
            id="eventID"
            name="eventID"
            value={eventID}
            onChange={(e) => setEventID(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">-- Select an event --</option>
            {events.map((ev) => (
              <option key={ev.eventID} value={ev.eventID}>
                {ev.eventID}: {ev.title} ({ev.seatsLeft} left)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="seatsRequested" className="block text-sm font-medium text-slate-700">
            Seats
          </label>
          <input
            id="seatsRequested"
            name="seatsRequested"
            type="number"
            min={1}
            value={seatsRequested}
            onChange={(e) => setSeatsRequested(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {validationError && (
        <p role="alert" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {validationError}
        </p>
      )}

      {apiError && (
        <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {apiError}
        </p>
      )}

      <div className="mt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Reserving...' : 'Reserve Seat'}
        </button>
      </div>
    </form>
  );
}
