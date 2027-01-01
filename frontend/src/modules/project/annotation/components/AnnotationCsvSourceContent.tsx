import { type ReactNode } from 'react';
import { type CsvLabelColumnValue } from '@/modules/project/annotation/utils/annotationPageUtils';

type AnnotationCsvSourceContentProps = Readonly<{
  /** Text to annotate. */
  children: ReactNode;
  csvLabelColumnValues: CsvLabelColumnValue[];
}>;

/** Text of the row and, below it, the columns that are used as labels. */
export function AnnotationCsvSourceContent({
  children,
  csvLabelColumnValues,
}: AnnotationCsvSourceContentProps) {
  return (
    <>
      {children}
      {csvLabelColumnValues.length > 0 && (
        <div className="mt-6 space-y-3">
          {csvLabelColumnValues.map((columnValue) => (
            <div className="rounded-lg border border-border px-4 py-3.5" key={columnValue.name}>
              <h3 className="text-sm font-semibold">{columnValue.name}</h3>
              <p className="mt-1.5 leading-relaxed wrap-anywhere whitespace-pre-wrap">
                {columnValue.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
