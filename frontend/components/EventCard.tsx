import Link from 'next/link';
import { EventResource } from '@/lib/types';

export function EventCard({ event }: { event: EventResource }) {
  const isSoldOut = event.seatsLeft <= 0;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {event.eventID}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
        </div>

        <h3 className="mt-2 text-lg font-semibold text-slate-900">{event.title}</h3>
        <p className="mt-1 text-sm text-slate-600">{event.location}</p>
        <p className="mt-1 text-xs text-slate-500">
          {new Date(event.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span
          className={`text-sm font-medium ${
            isSoldOut ? 'text-rose-600' : 'text-slate-700'
          }`}
        >
          {isSoldOut ? 'No seats left' : `${event.seatsLeft} / ${event.seats} seats left`}
        </span>

        <Link
          href={`/resources/${event.eventID}`}
          className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
