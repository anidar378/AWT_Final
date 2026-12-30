'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { ReservationForm } from '@/components/ReservationForm';
import { EventResource, Reservation } from '@/lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function DashboardContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const defaultEventID = searchParams.get('eventID') || '';
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState<string | null>(null);

  const eventsQuery = useQuery<EventResource[]>({
    queryKey: ['resources'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/v1/resources?limit=50`);
      if (!res.ok) throw new Error('Failed to load events');
      const json = await res.json();
      return json.data;
    },
  });

  const bookingsQuery = useQuery<Reservation[]>({
    queryKey: ['my-bookings'],
    enabled: Boolean(session?.accessToken),
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/v1/bookings/mine`, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to load reservations');
      }
      const json = await res.json();
      return json.data;
    },
  });

  const reserveMutation = useMutation({
    mutationFn: async (payload: { eventID: string; seatsRequested: number }) => {
      setApiError(null);
      const res = await fetch(`${API_URL}/api/v1/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Request failed (${res.status})`);
      }
      return data as Reservation;
    },
    onMutate: async (newBooking) => {
      await queryClient.cancelQueries({ queryKey: ['my-bookings'] });
      const previous = queryClient.getQueryData<Reservation[]>(['my-bookings']) || [];

      const matchedEvent = eventsQuery.data?.find((e) => e.eventID === newBooking.eventID);
      const optimistic: Reservation = {
        reservationID: `TEMP-${Date.now()}`,
        eventID: newBooking.eventID,
        eventTitle: matchedEvent?.title || newBooking.eventID,
        studentID: session?.user?.id || 'me',
        studentUsername: session?.user?.username || 'student1',
        seatsRequested: newBooking.seatsRequested,
        status: 'Pending',
        lastUpdate: new Date().toISOString(),
      };

      queryClient.setQueryData<Reservation[]>(['my-bookings'], [optimistic, ...previous]);
      return { previous };
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['my-bookings'], context.previous);
      }
      setApiError(err.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Reservations</h1>
        <p className="text-sm text-slate-600">
          Reserve seats for campus events and track your booking status.
        </p>
      </div>

      {session?.user?.role === 'student' ? (
        <ReservationForm
          events={eventsQuery.data || []}
          defaultEventID={defaultEventID}
          apiError={apiError}
          isSubmitting={reserveMutation.isPending}
          onReserve={async (payload) => {
            try {
              await reserveMutation.mutateAsync(payload);
            } catch {
              // Handled in onError
            }
          }}
        />
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Only student accounts can create reservations.
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Reservation History</h2>
        </div>

        {bookingsQuery.isLoading ? (
          <div className="p-6 text-sm text-slate-500">Loading your reservations...</div>
        ) : bookingsQuery.isError ? (
          <div className="p-6 text-sm text-rose-600">
            Error: {(bookingsQuery.error as Error).message}
          </div>
        ) : !bookingsQuery.data?.length ? (
          <div className="p-6 text-sm text-slate-500">
            You have no reservations yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Seats</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookingsQuery.data.map((b) => (
                  <tr key={b.reservationID}>
                    <td className="px-6 py-3 font-mono text-xs text-slate-600">
                      {b.reservationID}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {b.eventTitle} ({b.eventID})
                    </td>
                    <td className="px-6 py-3">{b.seatsRequested}</td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {new Date(b.lastUpdate).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
