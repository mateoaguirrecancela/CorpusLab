import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithRouter } from '@/test/testUtils';
import ForgotPasswordPage from '@/modules/auth/pages/ForgotPasswordPage';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ i18n: { language: 'en' }, t: (key: string) => key }),
}));

describe('ForgotPasswordPage', () => {
  it('keeps the button disabled without marking the email until it is valid', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ForgotPasswordPage />);
    const email = screen.getByLabelText('auth.forgotPassword.email *');
    const submit = screen.getByRole('button', { name: 'auth.forgotPassword.submit' });

    await user.type(email, 'a');

    expect(submit).toBeDisabled();
    expect(email).toHaveAttribute('aria-invalid', 'false');
    expect(screen.queryByText('auth.login.invalidEmail')).not.toBeInTheDocument();

    await user.type(email, '@example.com');

    expect(submit).toBeEnabled();
  });
});
