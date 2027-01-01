import { describe, expect, it } from 'vitest';
import {
  isNerCompatibleDataset,
  isNerCompatibleDatasetItem,
} from '@/modules/project/shared/utils/projectUtils';

describe('isNerCompatibleDatasetItem', () => {
  it('accepts plain text and json mime types', () => {
    expect(isNerCompatibleDatasetItem({ mimeType: 'text/plain', fileName: 'a.dat' })).toBe(true);
    expect(isNerCompatibleDatasetItem({ mimeType: 'application/json', fileName: 'a.dat' })).toBe(
      true,
    );
    expect(
      isNerCompatibleDatasetItem({ mimeType: 'application/vnd.api+json', fileName: 'a' }),
    ).toBe(true);
  });

  it('accepts supported extensions regardless of mime type', () => {
    expect(
      isNerCompatibleDatasetItem({ mimeType: 'application/octet-stream', fileName: 'a.csv' }),
    ).toBe(true);
  });

  it('rejects unsupported mime types and extensions', () => {
    expect(isNerCompatibleDatasetItem({ mimeType: 'image/png', fileName: 'a.png' })).toBe(false);
  });
});

describe('isNerCompatibleDataset', () => {
  it('is false for an empty dataset', () => {
    expect(isNerCompatibleDataset([])).toBe(false);
  });

  it('is true only when every item is compatible', () => {
    expect(
      isNerCompatibleDataset([
        { mimeType: 'text/plain', fileName: 'a.txt' },
        { mimeType: 'application/json', fileName: 'b.json' },
      ]),
    ).toBe(true);

    expect(
      isNerCompatibleDataset([
        { mimeType: 'text/plain', fileName: 'a.txt' },
        { mimeType: 'image/png', fileName: 'b.png' },
      ]),
    ).toBe(false);
  });
});
