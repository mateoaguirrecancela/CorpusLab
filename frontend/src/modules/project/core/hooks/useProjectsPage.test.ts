import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { useProjectsPage } from '@/modules/project/core/hooks/useProjectsPage';
import { useMyAssignedProjectsQuery } from '@/modules/project/shared/hooks/useProjectQueries';
import { getProjectsLoadErrorMessage } from '@/modules/project/shared/services/projectService';

const navigateMock = vi.fn();
const fetchNextPage = vi.fn();
const toggleArchived = vi.fn();

vi.mock('react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('@/modules/project/shared/hooks/useArchivedFilter', () => ({
  useArchivedFilter: () => ({ showArchived: true, toggleArchived }),
}));

vi.mock('sonner', () => ({
  toast: { error: vi.fn() },
}));

vi.mock('@/modules/project/shared/hooks/useProjectQueries', () => ({
  useMyAssignedProjectsQuery: vi.fn(),
}));

vi.mock('@/modules/project/shared/services/projectService', () => ({
  getProjectsLoadErrorMessage: vi.fn(() => 'projects-load-error'),
}));

function mockQuery(overrides: Record<string, unknown> = {}) {
  vi.mocked(useMyAssignedProjectsQuery).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    hasNextPage: false,
    fetchNextPage,
    isFetchingNextPage: false,
    ...overrides,
  } as never);
}

beforeEach(() => {
  navigateMock.mockClear();
  fetchNextPage.mockClear();
  vi.mocked(toast.error).mockClear();
});

describe('useProjectsPage', () => {
  it('flattens the paginated project pages', () => {
    mockQuery({
      data: {
        pages: [{ content: [{ id: 1 }] }, { content: [{ id: 2 }] }],
      },
    });

    const { result } = renderHook(() => useProjectsPage());

    expect(result.current.projects).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('loads the projects of the archived filter', () => {
    mockQuery({});
    const { result } = renderHook(() => useProjectsPage());

    expect(useMyAssignedProjectsQuery).toHaveBeenCalledWith(true);
    expect(result.current.showArchived).toBe(true);
    expect(result.current.toggleArchived).toBe(toggleArchived);
  });

  it('navigates to create a project', () => {
    mockQuery({});
    const { result } = renderHook(() => useProjectsPage());

    result.current.openCreateProject();
    expect(navigateMock).toHaveBeenCalledWith('/home/projects/create');
  });

  it('delegates loadMoreProjects to fetchNextPage', () => {
    mockQuery({});
    const { result } = renderHook(() => useProjectsPage());

    result.current.loadMoreProjects();

    expect(fetchNextPage).toHaveBeenCalled();
  });

  it('returns the message, without a toast, when the projects cannot be loaded', () => {
    mockQuery({ isError: true, error: new Error('boom') });

    const { result } = renderHook(() => useProjectsPage());

    expect(getProjectsLoadErrorMessage).toHaveBeenCalled();
    expect(result.current.errorMessage).toBe('projects-load-error');
    expect(toast.error).not.toHaveBeenCalled();
  });
});
