import { type ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProjectAssignmentMembersList } from '@/modules/project/participants/components/ProjectAssignmentMembersList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: { name: string; state: string }) =>
      params ? `${params.name}: ${params.state}` : key,
  }),
}));

const MEMBERS = [
  { email: 'ana@example.com', firstName: 'Ana', lastName: 'Lopez', userId: 1 },
  { email: 'leo@example.com', firstName: 'Leo', lastName: 'Diaz', userId: 2 },
  { email: 'eva@example.com', firstName: 'Eva', lastName: 'Ruiz', userId: 3 },
] as ComponentProps<typeof ProjectAssignmentMembersList>['members'];

function renderList(props: Partial<ComponentProps<typeof ProjectAssignmentMembersList>> = {}) {
  const onToggleSelection = vi.fn();
  render(
    <ProjectAssignmentMembersList
      assignmentByUserId={{ 2: 'GROUP_B' }}
      creatorUserId={1}
      errorMessage=""
      isLoading={false}
      members={MEMBERS}
      onToggleSelection={onToggleSelection}
      {...props}
    />,
  );
  return { onToggleSelection };
}

describe('ProjectAssignmentMembersList', () => {
  it('names each member with their group, with the creator in group A', () => {
    renderList();

    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label')),
    ).toEqual([
      'Ana Lopez: project.create.assignmentGroups.GROUP_A',
      'Leo Diaz: project.create.assignmentGroups.GROUP_B',
      'Eva Ruiz: project.create.assignmentGroups.unassigned',
    ]);
  });

  it('reports the member that was pressed', async () => {
    const { onToggleSelection } = renderList();

    await userEvent.click(screen.getByRole('button', { name: /Eva Ruiz/ }));

    expect(onToggleSelection).toHaveBeenCalledExactlyOnceWith(3);
  });

  it.each([
    [{ isLoading: true }, 'project.create.loadingMembers'],
    [{ members: [] }, 'project.create.noAssignableMembers'],
  ])('shows a message instead of the members for %o', (props, message) => {
    renderList(props);

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
