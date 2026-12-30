import { useEffect } from 'react';
import { type UseQueryResult } from '@tanstack/react-query';
import { toast } from 'sonner';

type LoadedQuery = Pick<UseQueryResult, 'data' | 'error' | 'errorUpdatedAt' | 'isError'>;

/**
 * Message to show in place of what could not be loaded, or empty if there is nothing to report.
 * When an update fails but earlier data is still on screen, it is only notified with a toast.
 */
export function useLoadErrorMessage(
  { data, error, errorUpdatedAt, isError }: LoadedQuery,
  getErrorMessage: (error: unknown) => string,
  toastId: string,
): string {
  const errorMessage = isError ? getErrorMessage(error) : '';
  const hasData = data !== undefined;

  // `errorUpdatedAt` notifies again when another try fails with the same message.
  useEffect(() => {
    if (hasData && errorMessage.length > 0) {
      toast.error(errorMessage, { id: toastId });
    }
  }, [errorMessage, errorUpdatedAt, hasData, toastId]);

  return hasData ? '' : errorMessage;
}
