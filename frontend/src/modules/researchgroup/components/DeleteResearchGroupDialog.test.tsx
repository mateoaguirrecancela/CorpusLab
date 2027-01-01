import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DeleteResearchGroupDialog } from '@/modules/researchgroup/components/DeleteResearchGroupDialog';
import { useDeleteResearchGroupMutation } from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import { renderWithRouter } from '@/test/testUtils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/modules/researchgroup/hooks/useResearchGroupQueries', () => ({
  useDeleteResearchGroupMutation: vi.fn(),
}));
vi.mock('@/modules/researchgroup/services/researchGroupService', () => ({
  getDeleteGroupErrorMessage: () => 'delete-error',
}));

const mutateAsync = vi.fn();
const onDeleted = vi.fn();
const onOpenChange = vi.fn();

function mockMutation(isPending = false) {
  vi.mocked(useDeleteResearchGroupMutation).mockReturnValue({ isPending, mutateAsync } as never);
}

function renderDialog(open = true) {
  renderWithRouter(
    <DeleteResearchGroupDialog
      groupId={1}
      groupName="Group"
      onDeleted={onDeleted}
      onOpenChange={onOpenChange}
      open={open}
    />,
  );
}

describe('DeleteResearchGroupDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mutateAsync.mockResolvedValue(undefined);
    mockMutation();
  });

  it('shows nothing until it is opened', () => {
    renderDialog(false);

    expect(screen.queryByText('researchGroup.edit.deleteTitle')).not.toBeInTheDocument();
  });

  it('deletes, closes and notifies after confirming', async () => {
    renderDialog();
    expect(screen.getByText('researchGroup.edit.deleteTitle')).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'researchGroup.edit.delete' }));

    expect(mutateAsync).toHaveBeenCalledExactlyOnceWith();
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(toast.success).toHaveBeenCalledWith('researchGroup.edit.deleteSuccess');
  });

  it('does not delete when cancelled', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'common.actions.cancel' }));

    expect(mutateAsync).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('stays open and shows the error when it fails', async () => {
    mutateAsync.mockRejectedValue(new Error('boom'));
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'researchGroup.edit.delete' }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('delete-error'));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(onDeleted).not.toHaveBeenCalled();
  });

  it('cannot be confirmed again while it is deleting', async () => {
    mockMutation(true);
    renderDialog();

    const button = screen.getByRole('button', { name: 'researchGroup.edit.deleting' });
    expect(button).toBeDisabled();
    await userEvent.click(button);

    expect(mutateAsync).not.toHaveBeenCalled();
  });
});
