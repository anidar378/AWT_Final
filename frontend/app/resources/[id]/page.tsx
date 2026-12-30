import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EventResource } from '@/lib/types';

export const revalidate = 60;

async function getEvent(id: string): Promise<EventResource | null> {
  const baseUrl = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const res = await fetch(`${baseUrl}/api/v1/resources/${encodeURIComponent(id)}`, {
    next: { revalidate: 60 },
  });

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error('Failed to load event');
  }
  return res.json();
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          {event.eventID}
        </span>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          {event.status}
        </span>
      </div>

      <h1 className="mt-3 text-3xl font-bold text-slate-900">{event.title}</h1>
      <p className="mt-2 text-slate-600">{event.description}</p>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-sm">
        <div>
          <dt className="text-slate-500">Location</dt>
          <dd className="font-medium text-slate-900">{event.location}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Date</dt>
          <dd className="font-medium text-slate-900">
            {new Date(event.date).toLocaleString('en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Total Seats</dt>
          <dd className="font-medium text-slate-900">{event.seats}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Seats Left</dt>
          <dd className="font-semibold text-indigo-600">{event.seatsLeft}</dd>
        </div>
      </dl>

      <div className="mt-8 flex gap-3">
        <Link
          href={`/dashboard?eventID=${encodeURIComponent(event.eventID)}`}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Reserve Seat
        </Link>
        <Link
          href="/resources"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Events
        </Link>
      </div>
    </div>
  );
}
