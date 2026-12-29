import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { EntitySummaryCard } from '@/components/common/EntitySummaryCard';
import { type ResearchGroupSummary } from '@/modules/researchgroup/types/researchGroup';

type ResearchGroupsListContentProps = Readonly<{
  errorMessage: string;
  groups: ResearchGroupSummary[];
  isLoading: boolean;
  onOpenResearchGroup: (groupId: number) => void;
}>;

export function ResearchGroupsListContent({
  errorMessage,
  groups,
  isLoading,
  onOpenResearchGroup,
}: ResearchGroupsListContentProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <EmptyState className="mt-6" status="loading">
        {t('researchGroup.loading')}
      </EmptyState>
    );
  }

  if (errorMessage.length > 0) {
    return null;
  }

  if (groups.length === 0) {
    return <EmptyState className="mt-6">{t('researchGroup.noGroups')}</EmptyState>;
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {groups.map((group) => (
        <EntitySummaryCard
          actionLabel={t('researchGroup.enter')}
          description={group.description}
          footerMeta={{
            kind: 'members',
            text: t('researchGroup.memberCount', { count: group.memberCount }),
          }}
          key={group.id}
          onAction={() => onOpenResearchGroup(group.id)}
          role={group.role}
          roleLabel={t(`researchGroup.roles.${group.role}`)}
          title={group.name}
        />
      ))}
    </div>
  );
}
