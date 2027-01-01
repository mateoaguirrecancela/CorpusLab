import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import {
  invalidateProjectAnnotationSaveQueries,
  invalidateResearchGroupInvitationQueries,
  invalidateResearchGroupProjectMembershipQueries,
  invalidateResearchGroupWriteQueries,
} from '@/app/config/queryInvalidation';
import { dashboardQueryKeys } from '@/modules/dashboard/queryKeys';
import { projectQueryKeys } from '@/modules/project/shared/queryKeys';
import { researchGroupQueryKeys } from '@/modules/researchgroup/queryKeys';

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

describe('research group changes', () => {
  const keys = [
    researchGroupQueryKeys.detail(3),
    researchGroupQueryKeys.invitations,
    dashboardQueryKeys.metrics,
    projectQueryKeys.assignmentContext(3),
  ];

  it.each([
    ['saving', (client: QueryClient) => invalidateResearchGroupWriteQueries(client, 3), true],
    [
      'removing a member',
      (client: QueryClient) => invalidateResearchGroupProjectMembershipQueries(client, 3),
      true,
    ],
    ['joining', invalidateResearchGroupInvitationQueries, false],
  ])('marks as outdated what depends on the group when %s', (_, invalidate, changesMembers) => {
    const queryClient = new QueryClient();
    keys.forEach((key) => queryClient.setQueryData(key, {}));

    invalidate(queryClient);

    expect(keys.map((key) => queryClient.getQueryState(key)?.isInvalidated)).toEqual([
      true,
      true,
      true,
      changesMembers,
    ]);
  });
});
