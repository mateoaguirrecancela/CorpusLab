import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { type ResearchGroupDetail } from '@/modules/researchgroup/types/researchGroup';

type ResearchGroupOverviewSectionProps = Readonly<{
  group: ResearchGroupDetail;
}>;

export function ResearchGroupOverviewSection({ group }: ResearchGroupOverviewSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-title">{group.name}</h1>
          {group.description && (
            <p className="mt-2 max-w-3xl text-base text-muted-foreground">{group.description}</p>
          )}
        </div>

        <div className="flex shrink-0 gap-4">
          <div className="flex-1 rounded-lg bg-muted/50 p-4 text-center lg:size-30 lg:flex-none">
            <p className="text-label">{t('researchGroup.detail.activeProjects')}</p>
            <p className="mt-2 text-4xl leading-none font-black text-primary">
              {group.activeProjects}
            </p>
          </div>

          <div className="flex-1 rounded-lg bg-muted/50 p-4 text-center lg:size-30 lg:flex-none">
            <p className="text-label">{t('researchGroup.detail.totalMembers')}</p>
            <p className="mt-2 text-4xl leading-none font-black text-primary">
              {group.totalMembers}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
