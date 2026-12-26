import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useVerifyResetCodeForm } from '@/modules/auth/hooks/useVerifyResetCodeForm';
import { requestPasswordReset, verifyResetCode } from '@/modules/auth/services/authService';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/modules/auth/services/authService', () => ({
  getForgotPasswordErrorMessage: vi.fn(() => 'forgot-password-error'),
  requestPasswordReset: vi.fn(),
  verifyResetCode: vi.fn(),
}));

function fakeEvent() {
  return { preventDefault: vi.fn() } as unknown as React.FormEvent<HTMLFormElement>;
}

const email = 'a@b.com';
const code = '012345';
const onVerified = vi.fn();

async function renderWithCode() {
  const { result } = renderHook(() =>
    useVerifyResetCodeForm({ email, initialErrorMessage: '', onVerified }),
  );
  act(() => result.current.updateField('code', code));
  await waitFor(() => expect(result.current.canSubmit).toBe(true));
  return result;
}

beforeEach(() => {
  vi.mocked(verifyResetCode).mockReset().mockResolvedValue(undefined);
  vi.mocked(requestPasswordReset).mockReset().mockResolvedValue({ message: 'code sent' });
  onVerified.mockClear();
  usePasswordResetStore.getState().clear();
});

describe('useVerifyResetCodeForm', () => {
  it('hands over the code once the server accepts it', async () => {
    const result = await renderWithCode();

    await act(async () => {
      await result.current.handleSubmit(fakeEvent());
    });

    expect(verifyResetCode).toHaveBeenCalledWith({ email, code });
    expect(onVerified).toHaveBeenCalledWith(code);
  });

  it('stays on the code step when the server rejects it', async () => {
    vi.mocked(verifyResetCode).mockRejectedValue(new Error('invalid code'));
    const result = await renderWithCode();

    await act(async () => {
      await result.current.handleSubmit(fakeEvent());
    });

    expect(onVerified).not.toHaveBeenCalled();
    expect(result.current.errorMessage).toBe('forgot-password-error');
  });

  it('requests another code and clears the previous one', async () => {
    const result = await renderWithCode();

    await act(async () => {
      await result.current.handleResend();
    });

    expect(requestPasswordReset).toHaveBeenCalledWith({ email });
    expect(result.current.form.code).toBe('');
    expect(result.current.canSubmit).toBe(false);
    expect(result.current.fieldErrors.code).toBeUndefined();
    expect(result.current.successMessage).toBe('code sent');
    expect(result.current.resendCooldown).toBe(60);
    expect(result.current.isResending).toBe(false);
  });

  it('keeps the code and shows the error when another one cannot be sent', async () => {
    vi.mocked(requestPasswordReset).mockRejectedValue(new Error('too many requests'));
    const result = await renderWithCode();

    await act(async () => {
      await result.current.handleResend();
    });

    expect(result.current.form.code).toBe(code);
    expect(result.current.errorMessage).toBe('forgot-password-error');
    expect(result.current.isResending).toBe(false);
  });
});
