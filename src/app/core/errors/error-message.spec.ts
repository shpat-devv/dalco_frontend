import { HttpErrorResponse } from '@angular/common/http';
import { getErrorMessage } from './error-message';

describe('getErrorMessage', () => {
  const messageFor = (status: number, error: unknown = null) =>
    getErrorMessage(new HttpErrorResponse({ status, error }));

  it('shows the plain text of the backend', () => {
    expect(messageFor(401, 'Invalid credentials.')).toBe('Invalid credentials.');
  });

  it('joins validation errors', () => {
    const body = {
      title: 'Invalid',
      errors: { Name: ['Name is wrong.'], Goal: ['Goal is wrong.'] },
    };
    expect(messageFor(400, body)).toBe('Name is wrong. Goal is wrong.');
  });

  it('explains common statuses', () => {
    expect(messageFor(403)).toContain('not allowed');
    expect(messageFor(404, { title: 'Not Found', status: 404 })).toContain('does not exist');
    expect(messageFor(429)).toContain('Too many attempts');
  });

  it('recognises an unreachable backend', () => {
    expect(messageFor(0)).toContain('could not be reached');
    expect(messageFor(500, '')).toContain('could not be reached');
  });

  it('never shows the details of a server error', () => {
    expect(messageFor(500, 'SqliteException at line 5')).not.toContain('Sqlite');
  });
});
