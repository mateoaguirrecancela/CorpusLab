import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { type NerAnnotationEntity } from '@/modules/project/annotation/utils/annotationPageUtils';

type AnnotationEntityListProps = Readonly<{
  entities: NerAnnotationEntity[];
  isReviewMode: boolean;
  nerLabelColorMap: Map<string, string | null>;
  onRemove: (entity: NerAnnotationEntity) => void;
}>;

/** Marked entities, grouped by label in the order of the project. */
export function AnnotationEntityList({
  entities,
  isReviewMode,
  nerLabelColorMap,
  onRemove,
}: AnnotationEntityListProps) {
  const { t } = useTranslation();
  const labelNames = [
    ...new Set([...nerLabelColorMap.keys(), ...entities.map((entity) => entity.label)]),
  ];

  return (
    <section>
      <h2 className="mb-2 text-heading">{t('project.annotationPage.entitiesTitle')}</h2>
      {entities.length === 0 && (
        <EmptyState>{t('project.annotationPage.entitiesEmpty')}</EmptyState>
      )}
      {labelNames.map((labelName) => {
        const labelEntities = entities.filter((entity) => entity.label === labelName);
        if (labelEntities.length === 0) {
          return null;
        }

        return (
          <div className="mt-3" key={labelName}>
            <h3 className="flex items-center gap-2 text-[0.8125rem] font-medium">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full bg-muted-foreground"
                style={{ backgroundColor: nerLabelColorMap.get(labelName) ?? undefined }}
              />
              {labelName}
            </h3>
            <ul>
              {labelEntities.map((entity) => (
                <li
                  className="flex min-h-8.5 items-center justify-between gap-2 pl-4.5 text-sm max-md:min-h-11"
                  key={`${entity.startOffset}-${entity.endOffset}`}
                >
                  <span className="truncate" title={entity.text}>
                    {entity.text}
                  </span>
                  {!isReviewMode && (
                    <Button
                      aria-label={t('project.annotationPage.removeEntityNamed', {
                        label: entity.label,
                        text: entity.text,
                      })}
                      className="text-muted-foreground max-md:size-11"
                      onClick={() => onRemove(entity)}
                      size="icon-sm"
                      type="button"
                      variant="ghost"
                    >
                      <X aria-hidden />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
