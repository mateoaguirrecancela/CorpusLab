import { X } from 'lucide-react';
import { type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { type AnnotationStep } from '@/modules/project/shared/types/project';
import {
  getNerEntityStyle,
  type NerAnnotationEntity,
  type NerTextSegment,
} from '@/modules/project/annotation/utils/annotationPageUtils';

type AnnotationNerTextSegmentsProps = Readonly<{
  currentStep: AnnotationStep;
  isReviewMode: boolean;
  nerLabelColorMap: Map<string, string | null>;
  nerSourceSelectionRef: RefObject<HTMLDivElement | null>;
  nerTextSegments: NerTextSegment[];
  onRemoveNerEntity: (step: AnnotationStep | null, entityToRemove: NerAnnotationEntity) => void;
}>;

export function AnnotationNerTextSegments({
  currentStep,
  isReviewMode,
  nerLabelColorMap,
  nerSourceSelectionRef,
  nerTextSegments,
  onRemoveNerEntity,
}: AnnotationNerTextSegmentsProps) {
  const { t } = useTranslation();

  return (
    <div
      aria-label={t('project.annotationPage.nerSelectionAreaLabel')}
      className="text-lg leading-[2.1] wrap-anywhere whitespace-pre-wrap select-text"
      ref={nerSourceSelectionRef}
    >
      {nerTextSegments.map((segment) => {
        if (segment.entities.length === 0) {
          return <span key={segment.key}>{segment.text}</span>;
        }

        const segEnd = Number.parseInt(segment.key.split('-')[2], 10);

        const nestedMarks = segment.entities.reduce(
          (acc, entity) => (
            <mark
              className="rounded-t-[4px] bg-secondary text-current"
              key={`${entity.label}-${entity.startOffset}`}
              style={getNerEntityStyle(entity.label, nerLabelColorMap)}
              title={entity.label}
            >
              {acc}
            </mark>
          ),
          <>{segment.text}</>,
        );

        return (
          <span className="group/ner relative inline" key={segment.key}>
            {nestedMarks}
            {!isReviewMode &&
              segment.entities
                .filter((entity) => entity.endOffset === segEnd)
                .map((entity, index) => (
                  <button
                    aria-label={t('project.annotationPage.removeEntityNamed', {
                      label: entity.label,
                      text: entity.text,
                    })}
                    className="absolute -top-3 -right-3 z-10 inline-grid size-6 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground opacity-0 outline-none group-hover/ner:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50"
                    key={`${entity.label}-${entity.startOffset}`}
                    onClick={() => onRemoveNerEntity(currentStep, entity)}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                    }}
                    style={{
                      transform: index > 0 ? `translateX(${index * 1.625}rem)` : undefined,
                    }}
                    type="button"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                ))}
          </span>
        );
      })}
    </div>
  );
}
