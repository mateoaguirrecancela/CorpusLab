import { type ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AnnotationEditor } from '@/modules/project/annotation/components/AnnotationEditor';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

type EditorProps = ComponentProps<typeof AnnotationEditor>;

const STEP = { stepNumber: 1 } as unknown as EditorProps['currentStep'];
const LABELS = [{ name: 'Positive' }, { name: 'Negative' }] as EditorProps['labels'];

function renderEditor(props: Partial<EditorProps> = {}) {
  const onUpdateDraft = vi.fn();
  render(
    <AnnotationEditor
      activeNerLabel=""
      annotationProjectType="TEXT_CLASSIFICATION_SIMPLE"
      currentDraft={{ entities: [], labels: [], notes: '', value: '' }}
      currentStep={STEP}
      isReviewMode={false}
      labels={LABELS}
      onActiveNerLabelChange={vi.fn()}
      onToggleLabel={vi.fn()}
      onUpdateDraft={onUpdateDraft}
      selectedLabels={[]}
      {...props}
    />,
  );
  return { onUpdateDraft };
}

describe('AnnotationEditor', () => {
  it('saves the chosen label to the draft', async () => {
    const user = userEvent.setup();
    const { onUpdateDraft } = renderEditor();

    await user.click(screen.getByRole('button', { name: 'Negative' }));

    expect(onUpdateDraft).toHaveBeenCalledExactlyOnceWith(STEP, { value: 'Negative' });
  });

  it('clears the label when it is chosen again', async () => {
    const user = userEvent.setup();
    const { onUpdateDraft } = renderEditor({
      currentDraft: { entities: [], labels: [], notes: '', value: 'Positive' },
    });

    await user.click(screen.getByRole('button', { name: 'Positive' }));

    expect(onUpdateDraft).toHaveBeenCalledExactlyOnceWith(STEP, { value: '' });
  });

  it('shows the label but does not let it change when reviewing', () => {
    renderEditor({
      currentDraft: { entities: [], labels: [], notes: '', value: 'Positive' },
      isReviewMode: true,
    });

    const label = screen.getByRole('button', { name: 'Positive' });
    expect(label).toHaveAttribute('aria-pressed', 'true');
    expect(label).toBeDisabled();
  });
});
