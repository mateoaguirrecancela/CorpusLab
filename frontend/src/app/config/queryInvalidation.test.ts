import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { invalidateProjectAnnotationSaveQueries } from '@/app/config/queryInvalidation';
import { projectQueryKeys } from '@/modules/project/shared/queryKeys';

describe('invalidateProjectAnnotationSaveQueries', () => {
  it('marks as outdated the project and the lists of its group, but not other projects', () => {
    const queryClient = new QueryClient();
    const groupList = projectQueryKeys.assignedByGroupList(3, false);
    const otherProject = projectQueryKeys.detail(2);
    const keys = [projectQueryKeys.detail(1), groupList, otherProject];
    keys.forEach((key) => queryClient.setQueryData(key, {}));

    invalidateProjectAnnotationSaveQueries(queryClient, 1);

    expect(keys.map((key) => queryClient.getQueryState(key)?.isInvalidated)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('does not load the project again while it is being annotated', () => {
    const queryClient = new QueryClient();
    const queryKey = projectQueryKeys.detail(1);
    const queryFn = vi.fn().mockResolvedValue({});
    queryClient.setQueryData(queryKey, {});
    const unsubscribe = new QueryObserver(queryClient, {
      queryKey,
      queryFn,
      staleTime: Infinity,
    }).subscribe(() => {});

    invalidateProjectAnnotationSaveQueries(queryClient, 1);

    expect(queryFn).not.toHaveBeenCalled();
    unsubscribe();
  });
});
