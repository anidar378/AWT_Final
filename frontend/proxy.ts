import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';

export async function proxy(request: NextRequest) {
  const correlationId =
    request.headers.get('x-correlation-id') || crypto.randomUUID();

  const { pathname } = request.nextUrl;
  const session = await auth();

  if (pathname.startsWith('/dashboard') && !session?.user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    const res = NextResponse.redirect(loginUrl);
    res.headers.set('x-correlation-id', correlationId);
    return res;
  }

  if (pathname.startsWith('/staff')) {
    if (!session?.user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      const res = NextResponse.redirect(loginUrl);
      res.headers.set('x-correlation-id', correlationId);
      return res;
    }
    if (session.user.role !== 'staff') {
      const res = NextResponse.redirect(new URL('/resources', request.url));
      res.headers.set('x-correlation-id', correlationId);
      return res;
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-correlation-id', correlationId);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set('x-correlation-id', correlationId);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
