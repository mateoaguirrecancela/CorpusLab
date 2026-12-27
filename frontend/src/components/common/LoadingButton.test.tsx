import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoadingButton } from '@/components/common/LoadingButton';

describe('LoadingButton', () => {
  it('runs its action when it is not loading', async () => {
    const onClick = vi.fn();
    render(
      <LoadingButton isLoading={false} loadingLabel="Saving..." onClick={onClick}>
        Save
      </LoadingButton>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('shows the loading label and cannot be pressed again while loading', async () => {
    const onClick = vi.fn();
    render(
      <LoadingButton isLoading loadingLabel="Saving..." onClick={onClick}>
        Save
      </LoadingButton>,
    );

    const button = screen.getByRole('button', { name: 'Saving...' });
    await userEvent.click(button);

    expect(button).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });
});
