/**
 * Custom Typed Error System
 * Replaces generic thrown strings or Error objects with typed HTTP domain errors.
 * Formats structured error responses with stage, reason, and record number.
 */

import { ReconciliationApiErrorResponse } from '../contracts/api';

export abstract class AppError extends Error {
  public abstract readonly statusCode: number;
  public abstract readonly code: string;
  public readonly stage?: string;
  public readonly reason?: string;
  public readonly record?: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    details?: Record<string, unknown>,
    stage?: string,
    record?: number
  ) {
    super(message);
    this.name = this.constructor.name;
    this.details = details;
    this.stage = stage || (details?.stage as string | undefined);
    this.reason = message;
    this.record = record || (details?.record as number | undefined);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  public readonly statusCode = 400;
  public readonly code = 'INVALID_REQUEST_PAYLOAD';
}

export class PayloadTooLargeError extends AppError {
  public readonly statusCode = 413;
  public readonly code = 'PAYLOAD_TOO_LARGE';
}

export class UnsupportedMediaTypeError extends AppError {
  public readonly statusCode = 415;
  public readonly code = 'UNSUPPORTED_MEDIA_TYPE';
}

export class ParsingError extends AppError {
  public readonly statusCode = 400;
  public readonly code = 'PARSING_FAILED';
}

export class InternalServerError extends AppError {
  public readonly statusCode = 500;
  public readonly code = 'INTERNAL_SERVER_ERROR';
}

/**
 * Formats any caught error into a safe, sanitized ReconciliationApiErrorResponse.
 * Never exposes internal stack traces in production.
 */
export function handleApiError(
  error: unknown,
  requestId: string
): { statusCode: number; payload: ReconciliationApiErrorResponse } {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      payload: {
        success: false,
        requestId,
        stage: error.stage || 'Ingestion',
        reason: error.reason || error.message,
        record: error.record,
        error: {
          code: error.code,
          message: error.message,
          statusCode: error.statusCode,
          details: error.details,
        },
      },
    };
  }

  const genericMessage =
    error instanceof Error ? error.message : 'An unexpected error occurred during processing';

  return {
    statusCode: 500,
    payload: {
      success: false,
      requestId,
      stage: 'Pipeline',
      reason: genericMessage,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: genericMessage,
        statusCode: 500,
      },
    },
  };
}
