import { NextRequest, NextResponse } from 'next/server';
import { getRequestLogger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const correlationId =
    request.headers.get('x-correlation-id') || crypto.randomUUID();
  const log = getRequestLogger(correlationId);

  log.info({ path: '/api/health' }, 'Starting health check');

  const baseUrl =
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:4000';

  let apiStatus: 'up' | 'down' = 'down';
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${baseUrl}/health`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      apiStatus = 'up';
    }
  } catch (err) {
    log.warn({ err: (err as Error).message }, 'Backend API health probe failed');
  }

  const healthy = apiStatus === 'up';
  const payload = {
    status: healthy ? 'ok' : 'degraded',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    dependencies: {
      api: apiStatus,
    },
  };

  log.info({ status: payload.status, apiStatus }, 'Health check completed');

  return NextResponse.json(payload, {
    status: healthy ? 200 : 503,
    headers: {
      'x-correlation-id': correlationId,
    },
  });
}
