import { LABEL_COLOR_PALETTE } from '@/modules/project/setup/constants/labelColorPalette';
import { type ProjectSetupLabel, type ProjectType } from '@/modules/project/shared/types/project';

export type ProjectSetupLabelsUpdate =
  ProjectSetupLabel[] | ((currentLabels: ProjectSetupLabel[]) => ProjectSetupLabel[]);
export type SetProjectSetupLabels = (nextLabels: ProjectSetupLabelsUpdate) => void;

function normalizeLabelName(labelName: string): string {
  return labelName.trim().toLowerCase();
}

export function normalizeLabelsForProjectType(
  labels: ProjectSetupLabel[],
  nextType: ProjectType,
): ProjectSetupLabel[] {
  if (nextType === 'SEQ2SEQ') {
    return [];
  }

  if (nextType === 'NER') {
    return labels.map((label, index) => ({
      ...label,
      color: label.color ?? LABEL_COLOR_PALETTE[index % LABEL_COLOR_PALETTE.length],
    }));
  }

  return labels.map((label) => ({ ...label, color: null }));
}

export function hasDuplicateLabelName(
  labels: ProjectSetupLabel[],
  normalizedName: string,
  ownIndex?: number,
): boolean {
  return labels.some(
    (label, index) =>
      index !== ownIndex && normalizeLabelName(label.name) === normalizeLabelName(normalizedName),
  );
}

export function createLabelCandidate(
  normalizedName: string,
  draftLabelColor: string,
  isNerProjectType: boolean,
): ProjectSetupLabel {
  return {
    color: isNerProjectType ? draftLabelColor : null,
    name: normalizedName,
  };
}

export function removeLabelMatchingName(
  labels: ProjectSetupLabel[],
  targetName: string,
): ProjectSetupLabel[] {
  const normalizedTargetName = normalizeLabelName(targetName);
  if (normalizedTargetName.length === 0) {
    return labels;
  }

  return labels.filter((label) => normalizeLabelName(label.name) !== normalizedTargetName);
}

/** Columns of the CSV that can be used as labels. */
export function getCsvLabelColumns(
  csvHeaderOptions: string[],
  annotationTargetColumn: string,
): string[] {
  const normalizedTargetColumn = normalizeLabelName(annotationTargetColumn);

  return csvHeaderOptions.filter((header) => {
    const normalizedHeader = normalizeLabelName(header);
    return normalizedHeader.length > 0 && normalizedHeader !== normalizedTargetColumn;
  });
}

/** First colour of the palette that no label has yet. */
export function nextLabelColor(labels: ProjectSetupLabel[]): string {
  return (
    LABEL_COLOR_PALETTE.find((color) => !labels.some((label) => label.color === color)) ??
    LABEL_COLOR_PALETTE[labels.length % LABEL_COLOR_PALETTE.length]
  );
}
