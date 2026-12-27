import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { CountryCombobox } from '@/modules/auth/components/CountryCombobox';

const OPTIONS = [
  { label: 'Portugal', value: 'PT' },
  { label: 'Spain', value: 'ES' },
];

describe('CountryCombobox', () => {
  beforeAll(() => {
    // The command list needs both, and jsdom has neither.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    Element.prototype.scrollIntoView = vi.fn();
  });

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

  it('shows the selected country and marks the field when it has an error', () => {
    render(
      <CountryCombobox aria-invalid id="country" onChange={vi.fn()} options={OPTIONS} value="PT" />,
    );

    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveTextContent('Portugal');
    expect(combobox).toBeInvalid();
  });
});
