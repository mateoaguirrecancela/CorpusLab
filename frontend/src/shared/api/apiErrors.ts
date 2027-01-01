export function extractApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string; error?: string } } })
      .response;
    return response?.data?.message ?? response?.data?.error ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    return (error as { response?: { status?: number } }).response?.status;
  }

  return undefined;
}

/**
 * Message for something that could not be loaded. The API answers its internal errors with a
 * generic text, so the given one is used instead, which says what is missing.
 */
export function extractLoadErrorMessage(error: unknown, fallbackMessage: string): string {
  const isServerError = (getApiErrorStatus(error) ?? 0) >= 500;

  return isServerError ? fallbackMessage : extractApiErrorMessage(error, fallbackMessage);
}
