import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditResearchGroupDialog } from '@/modules/researchgroup/components/EditResearchGroupDialog';

const { mutateAsync } = vi.hoisted(() => ({ mutateAsync: vi.fn() }));

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/modules/researchgroup/services/researchGroupService', () => ({
  getUpdateGroupErrorMessage: () => 'update-error',
}));
vi.mock('@/modules/researchgroup/hooks/useResearchGroupQueries', () => ({
  useUpdateResearchGroupMutation: () => ({ isPending: false, mutateAsync }),
}));

function dialog(open: boolean, initialName: string, onOpenChange = vi.fn()) {
  return (
    <EditResearchGroupDialog
      groupId={1}
      initialDescription={null}
      initialName={initialName}
      onOpenChange={onOpenChange}
      open={open}
    />
  );
}

const nameInput = () => screen.getByRole('textbox', { name: /nameLabel/ });

describe('EditResearchGroupDialog', () => {
  beforeEach(() => {
    mutateAsync.mockReset().mockResolvedValue(undefined);
  });

  it('shows the saved name when it is opened again', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(dialog(true, 'Old name', onOpenChange));

    fireEvent.change(nameInput(), { target: { value: 'New name' } });
    const submit = screen.getByRole('button', { name: 'researchGroup.edit.submit' });
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));

    rerender(dialog(false, 'Old name', onOpenChange));
    rerender(dialog(false, 'New name', onOpenChange));
    rerender(dialog(true, 'New name', onOpenChange));

    expect(nameInput()).toHaveValue('New name');
  });

  it('discards the changes that were not saved', () => {
    const { rerender } = render(dialog(true, 'Old name'));
    fireEvent.change(nameInput(), { target: { value: 'Draft' } });

    rerender(dialog(false, 'Old name'));
    rerender(dialog(true, 'Old name'));

    expect(nameInput()).toHaveValue('Old name');
  });
});
