import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithRouter } from '@/test/testUtils';
import LogInPage from '@/modules/auth/pages/LogInPage';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ i18n: { language: 'en' }, t: (key: string) => key }),
}));

describe('LogInPage', () => {
  it('keeps the button disabled without marking errors until the form is valid', async () => {
    const user = userEvent.setup();
    renderWithRouter(
      <QueryClientProvider client={new QueryClient()}>
        <LogInPage />
      </QueryClientProvider>,
    );
    const email = screen.getByLabelText('auth.login.email *');
    const password = screen.getByLabelText('auth.login.password *');
    const submit = screen.getByRole('button', { name: 'auth.login.submit' });

    await user.type(email, 'a');
    await user.type(password, 'b');

    expect(submit).toBeDisabled();
    expect(email).toHaveAttribute('aria-invalid', 'false');
    expect(password).toHaveAttribute('aria-invalid', 'false');
    expect(screen.queryByText('auth.login.invalidEmail')).not.toBeInTheDocument();

    await user.type(email, '@example.com');
    await user.type(password, '1234567');

    expect(submit).toBeEnabled();
  });
});
