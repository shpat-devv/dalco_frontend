import { HttpErrorResponse } from '@angular/common/http';
import { getErrorMessage } from './error-message';

/** What to tell the user when an AI request failed, and whether "Try again" makes sense. */
export interface AiError {
  message: string;
  canRetry: boolean;
}

/**
 * Like getErrorMessage(), with the answers that only AI requests give:
 * - 409: AI is switched off for the project (the backend's `detail` says so)
 * - 429: the user has made 10 AI requests this hour
 * - 502, 503: the AI service failed or is busy. Trying again often works.
 */
export function getAiError(error: unknown): AiError {
  if (!(error instanceof HttpErrorResponse)) {
    return { message: getErrorMessage(error), canRetry: false };
  }

  const detail = readDetail(error.error);
  switch (error.status) {
    case 429:
      return {
        message: 'You have used your 10 AI requests for this hour. Please try again later.',
        canRetry: false,
      };
    case 502:
    case 503:
      return {
        message: detail ?? 'The AI service is not available right now.',
        canRetry: true,
      };
    default:
      return { message: getErrorMessage(error), canRetry: error.status === 0 };
  }
}

function readDetail(body: unknown): string | null {
  const detail = typeof body === 'object' && body !== null && 'detail' in body ? body.detail : null;
  return typeof detail === 'string' && detail.trim() !== '' ? detail : null;
}
