import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { Reservation } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login?callbackUrl=/staff');
  }

  if (session.user.role !== 'staff') {
    redirect('/resources');
  }

  const baseUrl =
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:4000';

  const res = await fetch(`${baseUrl}/api/v1/bookings`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
    cache: 'no-store',
  });

  const json = res.ok ? await res.json() : { data: [] };
  const bookings: Reservation[] = json.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Staff Portal — All Reservations</h1>
        <p className="text-sm text-slate-600">
          Server-verified staff view of all student reservations.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">Event</th>
              <th className="px-6 py-3">Seats</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-6 text-center text-slate-500">
                  No reservations found.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.reservationID}>
                  <td className="px-6 py-3 font-mono text-xs">{b.reservationID}</td>
                  <td className="px-6 py-3">{b.studentUsername}</td>
                  <td className="px-6 py-3">{b.eventTitle}</td>
                  <td className="px-6 py-3">{b.seatsRequested}</td>
                  <td className="px-6 py-3">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
