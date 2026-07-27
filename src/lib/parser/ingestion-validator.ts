/**
 * Request Ingestion & Payload Validation Module
 * Validates request size (10MB max), Content-Type headers, multipart form data, and raw JSON text payloads.
 */

import {
  PayloadTooLargeError,
  UnsupportedMediaTypeError,
  ValidationError,
} from '../errors';
import { logger } from '../logger';

const MAX_PAYLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit

export interface ExtractedIngestionPayload {
  readonly requestId: string;
  readonly transactionContent: string;
  readonly invoiceContent: string;
}

/**
 * Generates a unique 9-character Request ID (e.g. req_7JH91KA).
 */
export function generateRequestId(): string {
  return `req_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 6)}`;
}

/**
 * Extracts and validates transaction and invoice text contents from a Next.js Request object.
 */
export async function extractAndValidateInput(
  request: Request,
  requestIdOverride?: string
): Promise<ExtractedIngestionPayload> {
  const requestId = requestIdOverride || generateRequestId();
  const contentType = request.headers.get('content-type') || '';

  // 1. Content-Type Header Validation
  if (
    !contentType.includes('multipart/form-data') &&
    !contentType.includes('application/json') &&
    !contentType.includes('text/plain')
  ) {
    logger.warn('Unsupported Content-Type submitted', { requestId, details: { contentType } });
    throw new UnsupportedMediaTypeError(
      `Unsupported Content-Type: "${contentType}". Allowed types are multipart/form-data, application/json, or text/plain.`,
      { contentType }
    );
  }

  // 2. Payload Size Validation via Content-Length header if present
  const contentLengthStr = request.headers.get('content-length');
  if (contentLengthStr) {
    const contentLength = parseInt(contentLengthStr, 10);
    if (!isNaN(contentLength) && contentLength > MAX_PAYLOAD_SIZE_BYTES) {
      logger.warn('Payload exceeds maximum allowed size', {
        requestId,
        details: { contentLengthBytes: contentLength, maxSizeBytes: MAX_PAYLOAD_SIZE_BYTES },
      });
      throw new PayloadTooLargeError(
        `Payload size (${(contentLength / (1024 * 1024)).toFixed(2)} MB) exceeds maximum allowed limit of 10 MB.`,
        { contentLengthBytes: contentLength, maxSizeBytes: MAX_PAYLOAD_SIZE_BYTES }
      );
    }
  }

  let transactionContent = '';
  let invoiceContent = '';

  // 3. Handle multipart/form-data (File Uploads)
  if (contentType.includes('multipart/form-data')) {
    try {
      const formData = await request.formData();

      const statementFile = formData.get('statement') || formData.get('transactions') || formData.get('statementFile');
      const invoiceFile = formData.get('invoices') || formData.get('invoiceFile');

      const rawTxText = formData.get('transactionText') || formData.get('transactionContent');
      const rawInvText = formData.get('invoiceText') || formData.get('invoiceContent');

      if (statementFile && statementFile instanceof File) {
        if (statementFile.size > MAX_PAYLOAD_SIZE_BYTES) {
          throw new PayloadTooLargeError(`Statement file "${statementFile.name}" exceeds 10 MB limit.`);
        }
        transactionContent = await statementFile.text();
      } else if (typeof rawTxText === 'string') {
        transactionContent = rawTxText;
      }

      if (invoiceFile && invoiceFile instanceof File) {
        if (invoiceFile.size > MAX_PAYLOAD_SIZE_BYTES) {
          throw new PayloadTooLargeError(`Invoice file "${invoiceFile.name}" exceeds 10 MB limit.`);
        }
        invoiceContent = await invoiceFile.text();
      } else if (typeof rawInvText === 'string') {
        invoiceContent = rawInvText;
      }
    } catch (err) {
      if (err instanceof PayloadTooLargeError) throw err;
      logger.error('Failed to parse multipart form data', { requestId, details: { error: String(err) } });
      throw new ValidationError('Malformed or unparseable multipart form payload.', { error: String(err) });
    }
  } else {
    // 4. Handle application/json or text/plain
    try {
      const jsonBody = await request.json();

      transactionContent =
        jsonBody.transactionContent ||
        jsonBody.transactionText ||
        jsonBody.transactions ||
        jsonBody.statement ||
        '';

      invoiceContent =
        jsonBody.invoiceContent ||
        jsonBody.invoiceText ||
        jsonBody.invoices ||
        '';
    } catch (err) {
      logger.error('Failed to parse JSON body payload', { requestId, details: { error: String(err) } });
      throw new ValidationError('Invalid JSON body payload format.', { error: String(err) });
    }
  }

  // 5. Empty Upload Validation
  if (!transactionContent || !transactionContent.trim()) {
    logger.warn('Empty transaction content submitted', { requestId });
    throw new ValidationError(
      'Missing transaction input. Please provide a statement file or paste transaction text.',
      { field: 'statement' }
    );
  }

  if (!invoiceContent || !invoiceContent.trim()) {
    logger.warn('Empty invoice content submitted', { requestId });
    throw new ValidationError(
      'Missing invoice input. Please provide an invoice file or paste invoice text.',
      { field: 'invoices' }
    );
  }

  logger.info('Ingestion payload extracted successfully', {
    requestId,
    details: {
      transactionLength: transactionContent.length,
      invoiceLength: invoiceContent.length,
    },
  });

  return {
    requestId,
    transactionContent,
    invoiceContent,
  };
}
