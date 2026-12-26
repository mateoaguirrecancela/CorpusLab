import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ManageResearchGroupMemberDialog } from '@/modules/researchgroup/components/ManageResearchGroupMemberDialog';
import { type ResearchGroupMember } from '@/modules/researchgroup/types/researchGroup';

const updateRole = vi.hoisted(() => vi.fn());
const removeMember = vi.hoisted(() => vi.fn());

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@/modules/researchgroup/hooks/useResearchGroupQueries', () => ({
  useRemoveResearchGroupMemberMutation: () => ({ isPending: false, mutateAsync: removeMember }),
  useUpdateResearchGroupMemberRoleMutation: () => ({ isPending: false, mutateAsync: updateRole }),
}));

const MEMBER = {
  userId: 7,
  firstName: 'Jane',
  lastName: 'Doe',
  role: 'ANNOTATOR',
} as ResearchGroupMember;

const SET_ROLE = 'researchGroup.detail.manage.setRole';
const REMOVE = 'researchGroup.detail.manage.remove';

async function openMenuWithKeyboard(user: ReturnType<typeof userEvent.setup>) {
  render(
    <ManageResearchGroupMemberDialog
      groupId={1}
      member={MEMBER}
      trigger={<button type="button">Actions</button>}
    />,
  );
  screen.getByRole('button', { name: 'Actions' }).focus();
  await user.keyboard('{Enter}');
  await waitFor(() => expect(screen.getByRole('menuitem', { name: SET_ROLE })).toHaveFocus());
}

describe('ManageResearchGroupMemberDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('changes the role with the keyboard and closes the menu', async () => {
    const user = userEvent.setup();
    updateRole.mockResolvedValue(undefined);
    await openMenuWithKeyboard(user);

    await user.keyboard('{Enter}');

    expect(updateRole).toHaveBeenCalledWith({ memberUserId: 7, role: 'ADMIN' });
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('keeps the menu open when changing the role fails', async () => {
    const user = userEvent.setup();
    updateRole.mockRejectedValue(new Error('failed'));
    await openMenuWithKeyboard(user);

    await user.keyboard('{Enter}');

    await waitFor(() => expect(updateRole).toHaveBeenCalled());
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('asks for confirmation before removing the member', async () => {
    const user = userEvent.setup();
    removeMember.mockResolvedValue(undefined);
    await openMenuWithKeyboard(user);

    await user.keyboard('{ArrowDown}{Enter}');

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(removeMember).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: REMOVE }));
    expect(removeMember).toHaveBeenCalledWith(7);
  });
});
