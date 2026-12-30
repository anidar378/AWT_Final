import { NextResponse } from 'next/server';
import { auth } from '@/auth';

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  if (session.user.role !== 'staff') {
    return NextResponse.json({ message: 'Forbidden: staff only' }, { status: 403 });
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

  if (!res.ok) {
    return NextResponse.json({ message: 'Failed to fetch bookings' }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json(data);
}
