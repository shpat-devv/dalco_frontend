import { HttpErrorResponse } from '@angular/common/http';
import { getAiError } from './ai-error';

describe('getAiError', () => {
  const aiErrorFor = (status: number, error: unknown = null) =>
    getAiError(new HttpErrorResponse({ status, error }));

  it('shows why AI is not available (409), without "Try again"', () => {
    const body = { status: 409, detail: 'AI is switched off for this project.' };
    expect(aiErrorFor(409, body)).toEqual({
      message: 'AI is switched off for this project.',
      canRetry: false,
    });
  });

  it('explains the hourly limit (429), without "Try again"', () => {
    const error = aiErrorFor(429);
    expect(error.message).toContain('10 AI requests');
    expect(error.canRetry).toBe(false);
  });

  it('offers "Try again" when the AI service failed (502, 503)', () => {
    expect(aiErrorFor(502)).toEqual({
      message: 'The AI service is not available right now.',
      canRetry: true,
    });
    expect(aiErrorFor(503, { detail: 'The AI service is busy.' })).toEqual({
      message: 'The AI service is busy.',
      canRetry: true,
    });
  });

  it('never offers "Try again" for a 403', () => {
    expect(aiErrorFor(403).canRetry).toBe(false);
  });
});
