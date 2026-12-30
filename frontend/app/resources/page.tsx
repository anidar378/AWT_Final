import Link from 'next/link';
import { EventCard } from '@/components/EventCard';
import { ResourcesResponse } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getEvents(q: string, page: number): Promise<ResourcesResponse> {
  const baseUrl = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const params = new URLSearchParams({
    page: String(page),
    limit: '6',
    ...(q ? { q } : {}),
  });

  const res = await fetch(`${baseUrl}/api/v1/resources?${params.toString()}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to load events');
  }
  return res.json();
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const resolved = await searchParams;
  const q = resolved.q || '';
  const page = Math.max(1, Number(resolved.page) || 1);
  const { data: events, meta } = await getEvents(q, page);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campus Events</h1>
          <p className="text-sm text-slate-600">
            Browse live events and check remaining seat availability.
          </p>
        </div>

        <form action="/resources" method="GET" className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search events or locations..."
            className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </form>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No events found matching &ldquo;{q}&rdquo;.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.eventID} event={event} />
          ))}
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/resources?page=${p}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                p === meta.page
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
