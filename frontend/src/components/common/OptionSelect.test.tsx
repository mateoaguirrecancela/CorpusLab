import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OptionSelect } from '@/components/common/OptionSelect';

const OPTIONS = [
  { label: 'Pick one', value: '' },
  { label: 'Positive', value: 'POS' },
  { label: 'Negative', value: 'NEG' },
];

function renderSelect(initialValue: string, onValueChange = vi.fn()) {
  function Wrapper() {
    const [value, setValue] = useState(initialValue);

    return (
      <>
        <label htmlFor="sentiment">Sentiment</label>
        <OptionSelect
          id="sentiment"
          onValueChange={(nextValue) => {
            onValueChange(nextValue);
            setValue(nextValue);
          }}
          options={OPTIONS}
          value={value}
        />
      </>
    );
  }

  render(<Wrapper />);
  return { onValueChange, trigger: screen.getByRole('combobox', { name: 'Sentiment' }) };
}

describe('OptionSelect', () => {
  it('shows the empty option as the placeholder', () => {
    const { trigger } = renderSelect('');

    expect(trigger).toHaveTextContent('Pick one');
  });

  it('opens, moves and selects with the keyboard', async () => {
    const user = userEvent.setup();
    const { onValueChange, trigger } = renderSelect('POS');
    expect(trigger).toHaveTextContent('Positive');

    trigger.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Positive' })).toHaveFocus());
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onValueChange).toHaveBeenCalledWith('NEG');
    await waitFor(() => expect(trigger).toHaveTextContent('Negative'));
  });

  it('clears the selection with the empty option', async () => {
    const user = userEvent.setup();
    const { onValueChange, trigger } = renderSelect('POS');

    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: 'Pick one' }));

    expect(onValueChange).toHaveBeenCalledWith('');
  });
});
