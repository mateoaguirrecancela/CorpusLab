import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useResendCooldown } from '@/modules/auth/hooks/useResendCooldown';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';

const registerCodeSent = () => usePasswordResetStore.getState().registerCodeSent('a@b.com');

beforeEach(() => {
  vi.useFakeTimers();
  usePasswordResetStore.getState().clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useResendCooldown', () => {
  it('counts down from the moment the code was sent', () => {
    registerCodeSent();
    const { result } = renderHook(() => useResendCooldown());
    expect(result.current).toBe(60);

    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current).toBe(50);

    act(() => vi.advanceTimersByTime(50_000));
    expect(result.current).toBe(0);
  });

  it('does not start again when the code step is shown again', () => {
    registerCodeSent();
    vi.advanceTimersByTime(20_000);

    const { result } = renderHook(() => useResendCooldown());

    expect(result.current).toBe(40);
  });

  it('starts again when another code is sent', () => {
    const { result } = renderHook(() => useResendCooldown());
    expect(result.current).toBe(0);
    vi.advanceTimersByTime(5_000);

    act(registerCodeSent);
    expect(result.current).toBe(60);

    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current).toBe(59);
  });
});
