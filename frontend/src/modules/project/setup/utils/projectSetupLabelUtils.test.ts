import { describe, expect, it } from 'vitest';
import { LABEL_COLOR_PALETTE } from '@/modules/project/setup/constants/labelColorPalette';
import {
  createLabelCandidate,
  getCsvLabelColumns,
  hasDuplicateLabelName,
  nextLabelColor,
  normalizeLabelsForProjectType,
  removeLabelMatchingName,
} from '@/modules/project/setup/utils/projectSetupLabelUtils';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';

describe('normalizeLabelsForProjectType', () => {
  it('clears all labels for SEQ2SEQ', () => {
    expect(normalizeLabelsForProjectType([{ name: 'a', color: null }], 'SEQ2SEQ')).toEqual([]);
  });

  it('assigns a default color to NER labels missing one', () => {
    const labels = normalizeLabelsForProjectType([{ name: 'a', color: null }], 'NER');
    expect(labels[0].color).not.toBeNull();
  });

  it('keeps an existing color for NER labels', () => {
    const labels = normalizeLabelsForProjectType([{ name: 'a', color: '#123456' }], 'NER');
    expect(labels[0].color).toBe('#123456');
  });

  it('strips color for non-NER, non-SEQ2SEQ types', () => {
    const labels = normalizeLabelsForProjectType(
      [{ name: 'a', color: '#123456' }],
      'TEXT_CLASSIFICATION_SIMPLE',
    );
    expect(labels[0].color).toBeNull();
  });
});

describe('hasDuplicateLabelName', () => {
  const labels: ProjectSetupLabel[] = [
    { name: 'Positive', color: null },
    { name: 'Negative', color: null },
  ];

  it('detects a case-insensitive duplicate when creating', () => {
    expect(hasDuplicateLabelName(labels, 'positive')).toBe(true);
  });

  it('ignores the label currently being edited', () => {
    expect(hasDuplicateLabelName(labels, 'positive', 0)).toBe(false);
  });

  it('still flags a duplicate against a different label while editing', () => {
    expect(hasDuplicateLabelName(labels, 'negative', 0)).toBe(true);
  });
});

describe('createLabelCandidate', () => {
  it('sets a color for NER project types', () => {
    expect(createLabelCandidate('positive', '#ff0000', true)).toEqual({
      color: '#ff0000',
      name: 'positive',
    });
  });

  it('sets a null color for non-NER project types', () => {
    expect(createLabelCandidate('positive', '#ff0000', false)).toEqual({
      color: null,
      name: 'positive',
    });
  });
});

describe('removeLabelMatchingName', () => {
  const labels: ProjectSetupLabel[] = [
    { name: 'Positive', color: null },
    { name: 'Negative', color: null },
  ];

  it('removes the label matching case-insensitively', () => {
    expect(removeLabelMatchingName(labels, 'positive')).toEqual([
      { name: 'Negative', color: null },
    ]);
  });

  it('returns the list unchanged for a blank target name', () => {
    expect(removeLabelMatchingName(labels, '   ')).toEqual(labels);
  });
});

describe('getCsvLabelColumns', () => {
  it('excludes the target column and the blank ones', () => {
    expect(getCsvLabelColumns(['text', ' ', 'label', 'sentiment'], ' Text ')).toEqual([
      'label',
      'sentiment',
    ]);
  });
});

describe('nextLabelColor', () => {
  it('returns the first color that is not in use', () => {
    expect(nextLabelColor([])).toBe(LABEL_COLOR_PALETTE[0]);
    expect(
      nextLabelColor([
        { name: 'a', color: LABEL_COLOR_PALETTE[0] },
        { name: 'b', color: LABEL_COLOR_PALETTE[2] },
      ]),
    ).toBe(LABEL_COLOR_PALETTE[1]);
  });

  it('starts again when all the colors are in use', () => {
    const labels = LABEL_COLOR_PALETTE.map((color) => ({ color, name: color }));

    expect(nextLabelColor(labels)).toBe(LABEL_COLOR_PALETTE[0]);
  });
});
