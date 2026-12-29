import { useState } from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectDetailHeaderActions } from '@/modules/project/core/components/detail/ProjectDetailHeaderActions';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { renderWithRouter } from '@/test/testUtils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@/modules/project/core/components/EditProjectDialog', () => ({
  EditProjectDialog: () => null,
}));
vi.mock('@/modules/project/core/components/DeleteProjectDialog', () => ({
  DeleteProjectDialog: ({ open }: { open: boolean }) => (open ? <p>delete dialog</p> : null),
}));

const PROJECT = {
  id: 1,
  archived: false,
  canManageProject: true,
  participants: [],
  setupCompleted: true,
} as unknown as ProjectDetail;

const handlers = { archive: vi.fn(), edit: vi.fn(), export: vi.fn() };

function HeaderActions({
  isUpdating = false,
  project = PROJECT,
}: Readonly<{ isUpdating?: boolean; project?: ProjectDetail }>) {
  const [open, setOpen] = useState(false);

  return (
    <ProjectDetailHeaderActions
      detailErrorMessage=""
      editProjectOpen={false}
      isArchiveStateUpdating={isUpdating}
      isLoading={false}
      onArchiveAction={handlers.archive}
      onEditProjectOpenChange={vi.fn()}
      onExportAction={handlers.export}
      onOpenEditProject={handlers.edit}
      onProjectActionsOpenChange={setOpen}
      project={project}
      projectActionsOpen={open}
    />
  );
}

describe('ProjectDetailHeaderActions menu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('moves through the actions and activates one with the keyboard', async () => {
    const user = userEvent.setup();
    renderWithRouter(<HeaderActions />);

    screen.getByRole('button', { name: 'project.detail.projectActions' }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'project.detail.archiveProject' })).toHaveFocus(),
    );
    await user.keyboard('{ArrowDown}{Enter}');

    expect(handlers.edit).toHaveBeenCalledTimes(1);
    expect(handlers.archive).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('disables archiving while the state is being updated', async () => {
    const user = userEvent.setup();
    renderWithRouter(<HeaderActions isUpdating />);

    await user.click(screen.getByRole('button', { name: 'project.detail.projectActions' }));

    expect(
      await screen.findByRole('menuitem', { name: 'project.detail.updatingArchiveState' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('opens the delete dialog', async () => {
    const user = userEvent.setup();
    renderWithRouter(<HeaderActions />);

    await user.click(screen.getByRole('button', { name: 'project.detail.projectActions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'project.edit.delete' }));

    expect(screen.getByText('delete dialog')).toBeInTheDocument();
  });

  it('does not offer the actions to who cannot manage the project', () => {
    renderWithRouter(<HeaderActions project={{ ...PROJECT, canManageProject: false }} />);

    expect(
      screen.queryByRole('button', { name: 'project.detail.projectActions' }),
    ).not.toBeInTheDocument();
  });
});
