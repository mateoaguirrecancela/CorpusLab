import { type ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { useDeleteProjectMutation } from '@/modules/project/shared/hooks/useProjectQueries';
import { projectQueryKeys } from '@/modules/project/shared/queryKeys';
import { useDeleteResearchGroupMutation } from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import { researchGroupQueryKeys } from '@/modules/researchgroup/queryKeys';

vi.mock('@/app/config/axiosInstance', () => ({
  api: { delete: vi.fn().mockResolvedValue({ data: {} }) },
}));

const queryClient = new QueryClient();
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('deleting', () => {
  it('marks the project as outdated without loading it again', async () => {
    const queryKey = projectQueryKeys.detail(1);
    const queryFn = vi.fn().mockResolvedValue({});
    queryClient.setQueryData(queryKey, {});
    const unsubscribe = new QueryObserver(queryClient, {
      queryKey,
      queryFn,
      staleTime: Infinity,
    }).subscribe(() => {});
    const { result } = renderHook(useDeleteProjectMutation, { wrapper });

    await act(() => result.current.mutateAsync({ groupId: 3, projectId: 1 }));

    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true);
    expect(queryFn).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('forgets the group and the list of its projects', async () => {
    const queryKeys = [
      researchGroupQueryKeys.detail(3),
      projectQueryKeys.assignedByGroupList(3, false),
    ];
    queryKeys.forEach((queryKey) => queryClient.setQueryData(queryKey, {}));
    const { result } = renderHook(() => useDeleteResearchGroupMutation(3), { wrapper });

    await act(() => result.current.mutateAsync());

    expect(queryKeys.map((queryKey) => queryClient.getQueryData(queryKey))).toEqual([
      undefined,
      undefined,
    ]);
  });
});
