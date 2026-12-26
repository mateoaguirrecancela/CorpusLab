import { act, renderHook, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useResetPasswordForm } from '@/modules/auth/hooks/useResetPasswordForm';
import { getResetPasswordErrorMessage, resetPassword } from '@/modules/auth/services/authService';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';

vi.mock('sonner', () => ({
  toast: { success: vi.fn() },
}));

const navigateMock = vi.fn();

vi.mock('react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/modules/auth/services/authService', () => ({
  getResetPasswordErrorMessage: vi.fn(() => 'reset-password-error'),
  resetPassword: vi.fn(),
}));

function fakeEvent() {
  return { preventDefault: vi.fn() } as unknown as React.FormEvent<HTMLFormElement>;
}

const email = 'a@b.com';
const code = '012345';
const onCodeRejected = vi.fn();

beforeEach(() => {
  vi.mocked(resetPassword).mockReset().mockResolvedValue({ message: 'ok' });
  onCodeRejected.mockClear();
  navigateMock.mockClear();
  usePasswordResetStore.setState({ email });
});

describe('useResetPasswordForm', () => {
  it('resets the password and navigates to login on success', async () => {
    const { result } = renderHook(() => useResetPasswordForm({ email, code, onCodeRejected }));
    act(() => {
      result.current.updateField('newPassword', 'password1');
      result.current.updateField('confirmPassword', 'password1');
    });
    await waitFor(() => expect(result.current.canSubmit).toBe(true));

    await act(async () => {
      await result.current.handleSubmit(fakeEvent());
    });

    expect(resetPassword).toHaveBeenCalledWith({ email, code, newPassword: 'password1' });
    expect(navigateMock).toHaveBeenCalledWith('/auth/login', { replace: true });
    expect(usePasswordResetStore.getState().email).toBe('');
    expect(toast.success).toHaveBeenCalledWith('ok');
  });

  it('rejects submission when the passwords do not match', async () => {
    const { result } = renderHook(() => useResetPasswordForm({ email, code, onCodeRejected }));
    act(() => {
      result.current.updateField('newPassword', 'password1');
      result.current.updateField('confirmPassword', 'password2');
    });

    await waitFor(() => expect(result.current.fieldErrors.confirmPassword).toBeDefined());
    expect(result.current.canSubmit).toBe(false);
  });

  it('shows the mapped error message and does not navigate when the request fails', async () => {
    vi.mocked(resetPassword).mockRejectedValue(new Error('down'));
    const { result } = renderHook(() => useResetPasswordForm({ email, code, onCodeRejected }));
    act(() => {
      result.current.updateField('newPassword', 'password1');
      result.current.updateField('confirmPassword', 'password1');
    });
    await waitFor(() => expect(result.current.canSubmit).toBe(true));

    await act(async () => {
      await result.current.handleSubmit(fakeEvent());
    });

    expect(getResetPasswordErrorMessage).toHaveBeenCalled();
    expect(result.current.errorMessage).toBe('reset-password-error');
    expect(onCodeRejected).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('goes back to the code step when the code is no longer valid', async () => {
    vi.mocked(resetPassword).mockRejectedValue({ response: { status: 400 } });
    const { result } = renderHook(() => useResetPasswordForm({ email, code, onCodeRejected }));
    act(() => {
      result.current.updateField('newPassword', 'password1');
      result.current.updateField('confirmPassword', 'password1');
    });

    await act(async () => {
      await result.current.handleSubmit(fakeEvent());
    });

    expect(onCodeRejected).toHaveBeenCalledWith('reset-password-error');
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
