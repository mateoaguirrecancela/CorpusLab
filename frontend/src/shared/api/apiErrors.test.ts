import { describe, expect, it } from 'vitest';
import { extractApiErrorMessage, extractLoadErrorMessage } from '@/shared/api/apiErrors';

describe('extractApiErrorMessage', () => {
  it('prefers the response body message', () => {
    const error = { response: { data: { message: 'Invalid credentials' } } };
    expect(extractApiErrorMessage(error, 'fallback')).toBe('Invalid credentials');
  });

  it('falls back to the response body error field when there is no message', () => {
    const error = { response: { data: { error: 'Bad Request' } } };
    expect(extractApiErrorMessage(error, 'fallback')).toBe('Bad Request');
  });

  it('falls back to the given message when the response has no body fields', () => {
    const error = { response: { data: {} } };
    expect(extractApiErrorMessage(error, 'fallback')).toBe('fallback');
  });

  it('falls back to the given message when the response has no data', () => {
    const error = { response: {} };
    expect(extractApiErrorMessage(error, 'fallback')).toBe('fallback');
  });

  it('falls back to the given message for a non-axios error object', () => {
    expect(extractApiErrorMessage(new Error('network error'), 'fallback')).toBe('fallback');
  });

  it('falls back to the given message for a non-object error', () => {
    expect(extractApiErrorMessage('string error', 'fallback')).toBe('fallback');
    expect(extractApiErrorMessage(null, 'fallback')).toBe('fallback');
    expect(extractApiErrorMessage(undefined, 'fallback')).toBe('fallback');
  });
});

describe('extractLoadErrorMessage', () => {
  it('uses the given text for internal server errors', () => {
    const error = { response: { status: 500, data: { message: 'Unexpected error, ID 1' } } };

    expect(extractLoadErrorMessage(error, 'fallback')).toBe('fallback');
  });

  it('keeps the message of the API for the other errors', () => {
    const error = { response: { status: 403, data: { message: 'No access' } } };

    expect(extractLoadErrorMessage(error, 'fallback')).toBe('No access');
  });

  it('uses the given text when there is no response', () => {
    expect(extractLoadErrorMessage(new Error('Network Error'), 'fallback')).toBe('fallback');
  });
});
