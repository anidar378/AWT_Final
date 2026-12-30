import Link from 'next/link';

export const dynamic = 'force-static';

export default function HomePage() {
  return (
    <section className="mx-auto max-w-3xl py-12 text-center">
      <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
        Campus Resource Booking Service
      </span>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        CUI Events
      </h1>
      <p className="mt-4 text-lg text-slate-600">
        Discover upcoming campus workshops, career fairs, and hackathons. Check live seat
        availability and reserve your spot in seconds.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/resources"
          className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Browse Events
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          My Reservations
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Sign In
        </Link>
      </div>
    </section>
  );
}
