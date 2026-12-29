import { useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LABEL_COLOR_PALETTE } from '@/modules/project/setup/constants/labelColorPalette';
import { useProjectSetupLabelEditor } from '@/modules/project/setup/hooks/useProjectSetupLabelEditor';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';

function renderEditor({
  initialLabels = [],
  isNerProjectType = false,
}: { initialLabels?: ProjectSetupLabel[]; isNerProjectType?: boolean } = {}) {
  return renderHook(() => {
    const [labels, setLabelsValue] = useState(initialLabels);
    const editor = useProjectSetupLabelEditor({
      annotationTargetColumn: 'text',
      csvHeaderOptions: ['text', 'label', 'sentiment'],
      isNerProjectType,
      labels,
      setLabelsValue,
    });
    return { editor, labels };
  }).result;
}

const POSITIVE = { name: 'Positive', color: null };
const NEGATIVE = { name: 'Negative', color: null };

describe('addLabel', () => {
  it('adds a new label and clears the draft name', () => {
    const result = renderEditor();
    expect(result.current.editor.canAddLabel).toBe(false);

    act(() => result.current.editor.setDraftLabelName(' Positive '));
    expect(result.current.editor.canAddLabel).toBe(true);
    act(() => result.current.editor.addLabel());

    expect(result.current.labels).toEqual([POSITIVE]);
    expect(result.current.editor.draftLabelName).toBe('');
  });

  it('does nothing when the draft name is blank', () => {
    const result = renderEditor();
    act(() => result.current.editor.setDraftLabelName('   '));

    expect(result.current.editor.canAddLabel).toBe(false);
    act(() => result.current.editor.addLabel());

    expect(result.current.labels).toEqual([]);
  });

  it('reports a duplicate name instead of saving, until the name changes', () => {
    const result = renderEditor({ initialLabels: [POSITIVE] });
    act(() => result.current.editor.setDraftLabelName('positive'));
    expect(result.current.editor.hasDuplicatedLabels).toBe(false);

    act(() => result.current.editor.addLabel());
    expect(result.current.labels).toEqual([POSITIVE]);
    expect(result.current.editor.hasDuplicatedLabels).toBe(true);
    expect(result.current.editor.hasValidLabelNames).toBe(true);

    act(() => result.current.editor.setDraftLabelName('positives'));
    expect(result.current.editor.hasDuplicatedLabels).toBe(false);
  });

  it('gives each NER label a different color', () => {
    const result = renderEditor({ isNerProjectType: true });

    for (const name of ['Person', 'Place']) {
      act(() => result.current.editor.setDraftLabelName(name));
      act(() => result.current.editor.addLabel());
    }

    expect(result.current.labels).toEqual([
      { color: LABEL_COLOR_PALETTE[0], name: 'Person' },
      { color: LABEL_COLOR_PALETTE[1], name: 'Place' },
    ]);
  });

  it('clearDraft clears the draft and its error', () => {
    const result = renderEditor({ initialLabels: [POSITIVE] });
    act(() => result.current.editor.setDraftLabelName('Positive'));
    act(() => result.current.editor.addLabel());

    act(() => result.current.editor.clearDraft());

    expect(result.current.editor.draftLabelName).toBe('');
    expect(result.current.editor.hasDuplicatedLabels).toBe(false);
  });
});

describe('changeLabelAt', () => {
  it('replaces only the label at the given index', () => {
    const result = renderEditor({ initialLabels: [POSITIVE, NEGATIVE] });

    act(() => result.current.editor.changeLabelAt(0, { name: 'Great' }));
    act(() => result.current.editor.changeLabelAt(1, { color: '#ff0000' }));

    expect(result.current.labels).toEqual([
      { color: null, name: 'Great' },
      { color: '#ff0000', name: 'Negative' },
    ]);
  });

  it('does nothing for an out-of-range index', () => {
    const result = renderEditor({ initialLabels: [POSITIVE] });

    act(() => result.current.editor.changeLabelAt(5, { name: 'Great' }));

    expect(result.current.labels).toEqual([POSITIVE]);
  });

  it('reports a name that another label already has', () => {
    const result = renderEditor({ initialLabels: [POSITIVE, NEGATIVE] });

    act(() => result.current.editor.changeLabelAt(1, { name: 'positive' }));

    expect(result.current.editor.hasDuplicatedLabels).toBe(true);
    expect(result.current.editor.hasValidLabelNames).toBe(false);
  });

  it('does not accept a blank name, but it is not a duplicate', () => {
    const result = renderEditor({
      initialLabels: [
        { name: '', color: null },
        { name: '', color: null },
      ],
    });

    expect(result.current.editor.hasDuplicatedLabels).toBe(false);
    expect(result.current.editor.hasValidLabelNames).toBe(false);
  });
});

describe('removeLabelAt', () => {
  it('removes the label at the given index', () => {
    const result = renderEditor({ initialLabels: [POSITIVE, NEGATIVE] });

    act(() => result.current.editor.removeLabelAt(0));

    expect(result.current.labels).toEqual([NEGATIVE]);
  });
});

describe('csv columns', () => {
  it('offers all the columns but the one to annotate', () => {
    expect(renderEditor().current.editor.csvColumns).toEqual(['label', 'sentiment']);
  });

  it('adds and removes a column as a label', () => {
    const result = renderEditor();

    act(() => result.current.editor.toggleCsvColumn('label'));
    act(() => result.current.editor.toggleCsvColumn('sentiment'));
    act(() => result.current.editor.toggleCsvColumn('label'));

    expect(result.current.labels).toEqual([{ color: null, name: 'sentiment' }]);
  });
});
