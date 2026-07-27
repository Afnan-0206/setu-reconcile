/**
 * Lightweight Structured Logger
 * Provides formatted console logging with ISO timestamps and request IDs.
 */

export interface LogContext {
  readonly requestId?: string;
  readonly stage?: string;
  readonly details?: Record<string, unknown>;
}

function formatLogMessage(level: 'INFO' | 'WARN' | 'ERROR', message: string, context?: LogContext): string {
  const timestamp = new Date().toISOString();
  const reqStr = context?.requestId ? `[${context.requestId}]` : '';
  const stageStr = context?.stage ? `[${context.stage}]` : '';
  return `[${timestamp}] [${level}] ${reqStr} ${stageStr} ${message}`;
}

export const logger = {
  info(message: string, context?: LogContext): void {
    console.log(formatLogMessage('INFO', message, context));
    if (context?.details) {
      console.log(JSON.stringify(context.details, null, 2));
    }
  },

  warn(message: string, context?: LogContext): void {
    console.warn(formatLogMessage('WARN', message, context));
    if (context?.details) {
      console.warn(JSON.stringify(context.details, null, 2));
    }
  },

  error(message: string, context?: LogContext): void {
    console.error(formatLogMessage('ERROR', message, context));
    if (context?.details) {
      console.error(JSON.stringify(context.details, null, 2));
    }
  },
};
