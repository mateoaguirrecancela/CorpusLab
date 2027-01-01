import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import i18n from '@/app/config/i18n';
import { CountryCombobox } from '@/modules/auth/components/CountryCombobox';

const OPTIONS = [
  { label: 'Portugal', value: 'PT' },
  { label: 'Spain', value: 'ES' },
];

describe('CountryCombobox', () => {
  it('searches and selects a country with the keyboard', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CountryCombobox
        id="country"
        onChange={onChange}
        options={OPTIONS}
        placeholder="Search country"
        value=""
      />,
    );

    await user.tab();
    await user.keyboard('{Enter}');
    await user.type(await screen.findByPlaceholderText('Search country'), 'spa');
    expect(screen.queryByRole('option', { name: 'Portugal' })).not.toBeInTheDocument();
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('ES');
  });

  it.each(['españa', 'ESPANA', 'es'])('finds a country when typing %s', async (query) => {
    const user = userEvent.setup();
    const options = [
      { label: 'Portugal', value: 'PT' },
      { label: 'España', value: 'ES' },
    ];
    render(<CountryCombobox id="country" onChange={vi.fn()} options={options} value="" />);

    await user.type(screen.getByRole('combobox'), query);

    expect(await screen.findByRole('option', { name: 'España' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Portugal' })).not.toBeInTheDocument();
  });

  it('leaves the field without a country when it is emptied', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CountryCombobox id="country" onChange={onChange} options={OPTIONS} value="PT" />);

    await user.clear(screen.getByRole('combobox'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith('');
  });

  it('says in the current language that no country matches', async () => {
    await i18n.changeLanguage('es');
    const user = userEvent.setup();
    render(
      <CountryCombobox
        id="country"
        onChange={vi.fn()}
        options={OPTIONS}
        placeholder="Buscar país"
        value=""
      />,
    );

    await user.click(screen.getByRole('combobox'));
    await user.type(await screen.findByPlaceholderText('Buscar país'), 'xyz');

    expect(await screen.findByText('No se ha encontrado ningún país.')).toBeInTheDocument();
    await i18n.changeLanguage('en');
  });

  it('shows the selected country and marks the field when it has an error', () => {
    render(
      <CountryCombobox aria-invalid id="country" onChange={vi.fn()} options={OPTIONS} value="PT" />,
    );

    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveValue('Portugal');
    expect(combobox).toBeInvalid();
  });
});
