import { renderHook } from '@testing-library/react';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';

vi.mock('sonner', () => ({
  toast: { error: vi.fn() },
}));

type Query = Parameters<typeof useLoadErrorMessage>[0];

function renderLoadError(initialQuery: Query) {
  return renderHook((query: Query) => useLoadErrorMessage(query, () => 'load-error', 'toast-id'), {
    initialProps: initialQuery,
  });
}

const FAILURE = { error: new Error('boom'), errorUpdatedAt: 1, isError: true };

describe('useLoadErrorMessage', () => {
  beforeEach(() => {
    vi.mocked(toast.error).mockClear();
  });

  it('reports nothing when the load works', () => {
    const { result } = renderLoadError({
      data: [],
      error: null,
      errorUpdatedAt: 0,
      isError: false,
    });

    expect(result.current).toBe('');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('returns the message, without a toast, when there is nothing to show', () => {
    const { result } = renderLoadError({ ...FAILURE, data: undefined });

    expect(result.current).toBe('load-error');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('only notifies with a toast when there is earlier data', () => {
    const { result } = renderLoadError({ ...FAILURE, data: [] });

    expect(result.current).toBe('');
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('load-error', { id: 'toast-id' });
  });

  it('notifies again when another try fails', () => {
    const { rerender } = renderLoadError({ ...FAILURE, data: [] });

    rerender({ ...FAILURE, data: [], errorUpdatedAt: 2 });

    expect(toast.error).toHaveBeenCalledTimes(2);
  });
});
