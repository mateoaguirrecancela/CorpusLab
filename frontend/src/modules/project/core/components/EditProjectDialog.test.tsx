import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditProjectDialog } from '@/modules/project/core/components/EditProjectDialog';
import { useEditProjectDialog } from '@/modules/project/core/hooks/useEditProjectDialog';
import { renderWithRouter } from '@/test/testUtils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) =>
      opts ? `${key}:${JSON.stringify(opts)}` : key,
  }),
}));

vi.mock('@/modules/project/core/hooks/useEditProjectDialog', () => ({
  useEditProjectDialog: vi.fn(),
}));

const handleUpdateProject = vi.fn();
const handleOpenChange = vi.fn();
const setName = vi.fn();
const setDescription = vi.fn();
const toggleSelection = vi.fn();

function baseHookState(overrides: Partial<ReturnType<typeof useEditProjectDialog>> = {}) {
  return {
    assignmentByUserId: {},
    canSave: true,
    creatorUserId: 9,
    description: 'Some description',
    errors: {},
    handleOpenChange,
    handleUpdateProject,
    isLoadingMembers: false,
    isUpdating: false,
    members: [{ userId: 9, firstName: 'Jane', lastName: 'Doe', email: 'a@b.com' }],
    membersErrorMessage: '',
    name: 'My project',
    open: true,
    setDescription,
    setName,
    toggleSelection,
    ...overrides,
  } as ReturnType<typeof useEditProjectDialog>;
}

function baseProps(overrides: Partial<Parameters<typeof EditProjectDialog>[0]> = {}) {
  return {
    groupId: 1,
    projectId: 10,
    initialName: 'My project',
    initialDescription: 'Some description',
    initialParticipantAssignments: [],
    ...overrides,
  };
}

beforeEach(() => {
  vi.mocked(useEditProjectDialog).mockReturnValue(baseHookState());
});

describe('EditProjectDialog', () => {
  it('renders the current name and description', () => {
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    expect(screen.getByDisplayValue('My project')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Some description')).toBeInTheDocument();
  });

  it('reports name and description edits to the hook', async () => {
    const user = userEvent.setup();
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    await user.type(screen.getByLabelText('project.edit.nameLabel *', { exact: false }), 'X');

    expect(setName).toHaveBeenCalled();
  });

  it('disables the save button when the hook reports it cannot save', () => {
    vi.mocked(useEditProjectDialog).mockReturnValue(baseHookState({ canSave: false }));
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    expect(screen.getByRole('button', { name: 'project.edit.submit' })).toBeDisabled();
  });

  it('calls handleUpdateProject when save is clicked', async () => {
    const user = userEvent.setup();
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    await user.click(screen.getByRole('button', { name: 'project.edit.submit' }));

    expect(handleUpdateProject).toHaveBeenCalled();
  });

  it('shows a saving indicator while the update is pending', () => {
    vi.mocked(useEditProjectDialog).mockReturnValue(baseHookState({ isUpdating: true }));
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    expect(screen.getByText('common.actions.saving')).toBeInTheDocument();
  });

  it('surfaces a name validation error from the hook', () => {
    vi.mocked(useEditProjectDialog).mockReturnValue(
      baseHookState({ errors: { name: { type: 'too_small', message: 'Name is required' } } }),
    );
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    expect(screen.getByText('Name is required')).toBeInTheDocument();
  });

  it('shows the loading state for the assignable members list', () => {
    vi.mocked(useEditProjectDialog).mockReturnValue(baseHookState({ isLoadingMembers: true }));
    renderWithRouter(<EditProjectDialog {...baseProps()} />);

    expect(screen.getByText('project.create.loadingMembers')).toBeInTheDocument();
  });
});
