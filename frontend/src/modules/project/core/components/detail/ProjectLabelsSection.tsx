import { useTranslation } from 'react-i18next';
import { CardScroll } from '@/components/common/CardScroll';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type ProjectDetail } from '@/modules/project/shared/types/project';

type ProjectLabelsSectionProps = Readonly<{
  project: ProjectDetail;
}>;

export function ProjectLabelsSection({ project }: ProjectLabelsSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>
            {t('project.detail.labelsTitle')}{' '}
            {project.labels.length > 0 && (
              <span className="ml-2 font-normal text-muted-foreground">
                {project.labels.length}
              </span>
            )}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.labels.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('project.detail.noLabels')}</p>
        ) : (
          <CardScroll>
            <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {project.labels.map((label) => (
                <li
                  className="flex min-h-9 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium wrap-anywhere shadow-outline"
                  key={`${label.name}-${label.color ?? 'none'}`}
                >
                  {label.color && (
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                  )}
                  {label.name}
                </li>
              ))}
            </ul>
          </CardScroll>
        )}
      </CardContent>
    </Card>
  );
}
