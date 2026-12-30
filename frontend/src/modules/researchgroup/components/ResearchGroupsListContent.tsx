import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { EntityList, EntityRow } from '@/components/common/EntityList';
import { type ResearchGroupSummary } from '@/modules/researchgroup/types/researchGroup';

type ResearchGroupsListContentProps = Readonly<{
  errorMessage: string;
  groups: ResearchGroupSummary[];
  isLoading: boolean;
}>;

export function ResearchGroupsListContent({
  errorMessage,
  groups,
  isLoading,
}: ResearchGroupsListContentProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return <EmptyState status="loading">{t('researchGroup.loading')}</EmptyState>;
  }

  if (errorMessage.length > 0) {
    return <EmptyState status="error">{errorMessage}</EmptyState>;
  }

  if (groups.length === 0) {
    return <EmptyState>{t('researchGroup.noGroups')}</EmptyState>;
  }

  return (
    <EntityList>
      {groups.map((group) => (
        <EntityRow
          description={group.description}
          key={group.id}
          meta={t('researchGroup.memberCount', { count: group.memberCount })}
          roleLabel={t(`researchGroup.roles.${group.role}`)}
          title={group.name}
          to={`/home/research-groups/${group.id}`}
        />
      ))}
    </EntityList>
  );
}
