import { useMemo, useState } from 'react';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';
import {
  createLabelCandidate,
  getCsvLabelColumns,
  hasDuplicateLabelName,
  nextLabelColor,
  type SetProjectSetupLabels,
} from '@/modules/project/setup/utils/projectSetupLabelUtils';

type UseProjectSetupLabelEditorParams = Readonly<{
  annotationTargetColumn: string;
  csvHeaderOptions: string[];
  isNerProjectType: boolean;
  labels: ProjectSetupLabel[];
  setLabelsValue: SetProjectSetupLabels;
}>;

export type ProjectSetupLabelEditor = Readonly<{
  canAddLabel: boolean;
  /** Columns that can be labels: all of them but the one to annotate. */
  csvColumns: string[];
  draftLabelName: string;
  /** Two labels share the name, or the one being added already exists. */
  hasDuplicatedLabels: boolean;
  /** Every label has a name of its own. */
  hasValidLabelNames: boolean;
  addLabel: () => void;
  changeLabelAt: (index: number, changes: Partial<ProjectSetupLabel>) => void;
  clearDraft: () => void;
  removeLabelAt: (index: number) => void;
  setDraftLabelName: (nextName: string) => void;
  toggleCsvColumn: (column: string) => void;
}>;

export function useProjectSetupLabelEditor({
  annotationTargetColumn,
  csvHeaderOptions,
  isNerProjectType,
  labels,
  setLabelsValue,
}: UseProjectSetupLabelEditorParams): ProjectSetupLabelEditor {
  const [draftLabelName, setDraftName] = useState('');
  const [isDraftRejected, setIsDraftRejected] = useState(false);
  const csvColumns = useMemo(
    () => getCsvLabelColumns(csvHeaderOptions, annotationTargetColumn),
    [annotationTargetColumn, csvHeaderOptions],
  );
  const hasBlankLabels = labels.some((label) => label.name.trim().length === 0);
  const hasRepeatedLabels = labels.some(
    (label, index) => label.name.trim() !== '' && hasDuplicateLabelName(labels, label.name, index),
  );

  const setDraftLabelName = (nextName: string) => {
    setDraftName(nextName);
    setIsDraftRejected(false);
  };

  const appendLabel = (name: string) => {
    setLabelsValue((previousLabels) => [
      ...previousLabels,
      createLabelCandidate(name, nextLabelColor(previousLabels), isNerProjectType),
    ]);
  };

  const addLabel = () => {
    const normalizedName = draftLabelName.trim();
    if (normalizedName.length === 0) {
      return;
    }

    if (hasDuplicateLabelName(labels, normalizedName)) {
      setIsDraftRejected(true);
      return;
    }

    appendLabel(normalizedName);
    setDraftLabelName('');
  };

  return {
    canAddLabel: draftLabelName.trim().length > 0,
    csvColumns,
    draftLabelName,
    hasDuplicatedLabels: isDraftRejected || hasRepeatedLabels,
    hasValidLabelNames: !hasBlankLabels && !hasRepeatedLabels,
    addLabel,
    changeLabelAt: (index, changes) =>
      setLabelsValue((previousLabels) =>
        previousLabels.map((label, labelIndex) =>
          labelIndex === index ? { ...label, ...changes } : label,
        ),
      ),
    clearDraft: () => setDraftLabelName(''),
    removeLabelAt: (index) =>
      setLabelsValue((previousLabels) =>
        previousLabels.filter((_, labelIndex) => labelIndex !== index),
      ),
    setDraftLabelName,
    toggleCsvColumn: (column) => {
      if (labels.some((label) => label.name === column)) {
        setLabelsValue((previousLabels) => previousLabels.filter((label) => label.name !== column));
        return;
      }

      appendLabel(column);
    },
  };
}
