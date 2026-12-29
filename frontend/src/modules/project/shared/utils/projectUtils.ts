import type { DatasetItem } from '@/modules/project/shared/types/project';
import { getFileExtension } from '@/modules/project/shared/utils/projectFileUtils';

const NER_SUPPORTED_EXTENSIONS = new Set(['txt', 'json', 'csv']);

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function normalizeCompletionPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

export function isNerCompatibleDatasetItem(
  item: Pick<DatasetItem, 'mimeType' | 'fileName'>,
): boolean {
  const mimeType = item.mimeType.trim().toLowerCase();
  const extension = getFileExtension(item.fileName);

  if (
    mimeType === 'text/plain' ||
    mimeType === 'application/json' ||
    mimeType === 'text/json' ||
    mimeType.endsWith('+json')
  ) {
    return true;
  }

  return NER_SUPPORTED_EXTENSIONS.has(extension);
}

export function isNerCompatibleDataset(
  datasetItems: Array<Pick<DatasetItem, 'mimeType' | 'fileName'>>,
): boolean {
  return datasetItems.length > 0 && datasetItems.every((item) => isNerCompatibleDatasetItem(item));
}
