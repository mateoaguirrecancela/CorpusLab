import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from '@/components/common/DatePicker';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: {}, t: (key: string) => key }),
}));

vi.mock('@/app/config/i18n', () => ({
  getResolvedLanguage: () => 'es',
}));

describe('DatePicker', () => {
  it('shows a placeholder until there is a date', () => {
    render(<DatePicker id="birth" onValueChange={vi.fn()} value="" />);

    expect(screen.getByRole('button')).toHaveTextContent('common.actions.selectDate');
  });

  it('shows the date in the current language', () => {
    render(<DatePicker id="birth" onValueChange={vi.fn()} value="2000-01-31" />);

    expect(screen.getByRole('button')).toHaveTextContent('31/1/2000');
  });

  it('reports the chosen day as an ISO date and closes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker id="birth" onValueChange={onValueChange} value="2000-01-31" />);

    await user.click(screen.getByRole('button'));
    await user.click(await screen.findByRole('button', { name: /\b5 de enero de 2000/ }));

    expect(onValueChange).toHaveBeenCalledWith('2000-01-05');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('disables the days after the maximum date', async () => {
    const user = userEvent.setup();
    render(
      <DatePicker
        id="birth"
        maxDate={new Date(2000, 0, 15)}
        onValueChange={vi.fn()}
        value="2000-01-10"
      />,
    );

    await user.click(screen.getByRole('button'));

    expect(await screen.findByRole('button', { name: /15 de enero de 2000/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /16 de enero de 2000/ })).toBeDisabled();
  });
});
