import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'cui-events-frontend' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function getRequestLogger(correlationId: string) {
  return logger.child({ correlationId });
}
