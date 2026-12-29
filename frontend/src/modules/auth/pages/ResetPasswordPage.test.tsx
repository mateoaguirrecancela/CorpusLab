import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ResetPasswordPage from '@/modules/auth/pages/ResetPasswordPage';
import {
  requestPasswordReset,
  resetPassword,
  verifyResetCode,
} from '@/modules/auth/services/authService';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock('@/modules/auth/services/authService', () => ({
  getForgotPasswordErrorMessage: () => 'code-error',
  getResetPasswordErrorMessage: () => 'reset-password-error',
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  verifyResetCode: vi.fn(),
}));

function renderPage() {
  render(
    <MemoryRouter initialEntries={['/auth/reset-password']}>
      <Routes>
        <Route element={<ResetPasswordPage />} path="/auth/reset-password" />
        <Route element={<p>request step</p>} path="/auth/forgot-password" />
        <Route element={<p>login</p>} path="/auth/login" />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const codeInput = () => screen.getByLabelText('auth.resetPassword.code *');
const passwordInput = () => screen.getByLabelText('auth.resetPassword.newPassword *');
const button = (name: string) => screen.getByRole('button', { name });

async function goToPasswordStep(user: ReturnType<typeof userEvent.setup>) {
  await user.type(codeInput(), '012345');
  await user.click(button('auth.resetPassword.verify'));
  await screen.findByLabelText('auth.resetPassword.newPassword *');
}

async function submitPassword(user: ReturnType<typeof userEvent.setup>) {
  await user.type(passwordInput(), 'password1');
  await user.type(screen.getByLabelText('auth.resetPassword.confirmPassword *'), 'password1');
  await user.click(button('auth.resetPassword.submit'));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(verifyResetCode).mockResolvedValue(undefined);
  vi.mocked(resetPassword).mockResolvedValue({ message: 'ok' });
  vi.mocked(requestPasswordReset).mockResolvedValue({ message: 'code sent' });
  usePasswordResetStore.setState({ email: 'a@b.com', codeSentAt: 0 });

  // input-otp relies on browser APIs that jsdom does not implement.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  document.elementFromPoint = () => null;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ResetPasswordPage', () => {
  it('goes back to the request step when the email is not known', () => {
    usePasswordResetStore.setState({ email: '' });

    renderPage();

    expect(screen.getByText('request step')).toBeInTheDocument();
  });

  it('asks only for the code first, accepting only digits', async () => {
    const user = renderPage();

    expect(screen.queryByLabelText('auth.resetPassword.newPassword')).not.toBeInTheDocument();
    expect(codeInput()).toHaveAttribute('autocomplete', 'one-time-code');
    await user.type(codeInput(), '01a234');

    expect(codeInput()).toHaveValue('01234');
    expect(button('auth.resetPassword.verify')).toBeDisabled();
  });

  it('accepts the whole code pasted, even with separators', async () => {
    const user = renderPage();

    await user.click(codeInput());
    await user.paste('012 345');

    expect(codeInput()).toHaveValue('012345');
  });

  it('does not ask for the password when the code is rejected', async () => {
    vi.mocked(verifyResetCode).mockRejectedValue(new Error('invalid'));
    const user = renderPage();

    await user.type(codeInput(), '012345');
    await user.click(button('auth.resetPassword.verify'));

    expect(toast.error).toHaveBeenCalledWith('code-error', { id: 'reset-code-error' });
    expect(codeInput()).toBeInTheDocument();
  });

  it('does not allow another request right after sending a code', () => {
    usePasswordResetStore.getState().registerCodeSent('a@b.com');

    renderPage();

    expect(button('auth.resetPassword.resendIn')).toBeDisabled();
  });

  it('requests another code without verifying the current one', async () => {
    const user = renderPage();

    await user.click(button('auth.resetPassword.resend'));

    expect(requestPasswordReset).toHaveBeenCalledWith({ email: 'a@b.com' });
    expect(verifyResetCode).not.toHaveBeenCalled();
  });

  it('changes the password with the verified code and goes to the login', async () => {
    const user = renderPage();

    await goToPasswordStep(user);
    await submitPassword(user);

    expect(await screen.findByText('login')).toBeInTheDocument();
    expect(resetPassword).toHaveBeenCalledWith({
      email: 'a@b.com',
      code: '012345',
      newPassword: 'password1',
    });
    expect(toast.success).toHaveBeenCalledWith('ok');
    expect(usePasswordResetStore.getState().email).toBe('');
  });

  it('keeps the button disabled without marking an error while the code is incomplete', async () => {
    const user = renderPage();

    await user.type(codeInput(), '012');

    expect(button('auth.resetPassword.verify')).toBeDisabled();
    expect(codeInput()).toHaveAttribute('aria-invalid', 'false');
    expect(screen.queryByText('auth.resetPassword.invalidCode')).not.toBeInTheDocument();
  });

  it('returns to an empty code step with the error when the code expires meanwhile', async () => {
    vi.mocked(resetPassword).mockRejectedValue({ response: { status: 400 } });
    const user = renderPage();

    await goToPasswordStep(user);
    await submitPassword(user);

    expect(await screen.findByLabelText('auth.resetPassword.code *')).toHaveValue('');
    expect(toast.error).toHaveBeenCalledWith('reset-password-error', { id: 'reset-code-error' });
  });

  it('shows a mismatch error under the confirm password field', async () => {
    const user = renderPage();

    await goToPasswordStep(user);
    await user.type(passwordInput(), 'password1');
    await user.type(screen.getByLabelText('auth.resetPassword.confirmPassword *'), 'password2');

    expect(await screen.findByText('auth.resetPassword.passwordMismatch')).toBeInTheDocument();
    expect(button('auth.resetPassword.submit')).toBeDisabled();
  });

  it('toggles password visibility independently for each field', async () => {
    const user = renderPage();

    await goToPasswordStep(user);
    await user.click(screen.getAllByRole('button', { name: 'common.aria.showPassword' })[0]);

    expect(passwordInput()).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('auth.resetPassword.confirmPassword *')).toHaveAttribute(
      'type',
      'password',
    );
  });
});
