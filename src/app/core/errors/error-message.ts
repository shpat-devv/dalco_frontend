import { HttpErrorResponse } from '@angular/common/http';

const UNREACHABLE_MESSAGE =
  'The server could not be reached. Check that the backend is running and try again.';

/**
 * Turns any error into a sentence for the user.
 *
 * The backend sends errors as problem details (application/problem+json), for example
 * { title: "...", status: 400, detail: "...", errors: { Name: ["The Name field is ..."] } }.
 * `errors` (validation) is shown first, then `detail`. Older endpoints may still send plain text.
 */
export function getErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  }

  // Status 0 means that there was no answer at all. The others come from a proxy without a backend.
  if ([0, 502, 503, 504].includes(error.status)) {
    return UNREACHABLE_MESSAGE;
  }

  if (error.status >= 500) {
    // The development proxy answers with an empty 500 when the backend is not running.
    return error.error ? 'The server had a problem. Please try again later.' : UNREACHABLE_MESSAGE;
  }

  return (
    getValidationMessages(error.error) ??
    getDetail(error.error) ??
    getPlainText(error.error) ??
    getStatusMessage(error)
  );
}

/** The messages from the `errors` object, if there is one. */
function getValidationMessages(body: unknown): string | null {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return null;
  }

  const messages = Object.values(body.errors as Record<string, string[]>).flat();
  return messages.length > 0 ? messages.join(' ') : null;
}

/** The `detail` of a problem details object, if there is one. */
function getDetail(body: unknown): string | null {
  if (typeof body !== 'object' || body === null || !('detail' in body)) {
    return null;
  }
  return typeof body.detail === 'string' && body.detail.trim() !== '' ? body.detail : null;
}

function getPlainText(body: unknown): string | null {
  const isHtmlPage = typeof body === 'string' && body.trimStart().startsWith('<');
  return typeof body === 'string' && body !== '' && !isHtmlPage ? body : null;
}

function getStatusMessage(error: HttpErrorResponse): string {
  switch (error.status) {
    case 401:
      return 'Please log in again.';
    case 403:
      return 'You are not allowed to do this.';
    case 404:
      return 'This item does not exist, or you do not have access to it.';
    case 429:
      return 'Too many attempts. Please wait a minute and try again.';
    default:
      return `The request failed (status ${error.status}).`;
  }
}
