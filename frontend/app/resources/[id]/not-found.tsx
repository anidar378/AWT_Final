import Link from 'next/link';

export default function EventNotFound() {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-rose-600">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Event Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The event you are looking for does not exist or has been removed.
      </p>
      <Link
        href="/resources"
        className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Browse All Events
      </Link>
    </div>
  );
}
