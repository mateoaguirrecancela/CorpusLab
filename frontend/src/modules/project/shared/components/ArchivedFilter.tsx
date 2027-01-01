import { useTranslation } from 'react-i18next';
import { SegmentedControl } from '@/components/common/SegmentedControl';

type ArchivedFilterProps = Readonly<{
  onToggle: () => void;
  showArchived: boolean;
}>;

export function ArchivedFilter({ onToggle, showArchived }: ArchivedFilterProps) {
  const { t } = useTranslation();

  return (
    <SegmentedControl
      label={t('project.list.tabs.label')}
      onValueChange={onToggle}
      options={[
        { label: t('project.list.tabs.active'), value: 'active' },
        { label: t('project.list.tabs.archived'), value: 'archived' },
      ]}
      value={showArchived ? 'archived' : 'active'}
    />
  );
}
