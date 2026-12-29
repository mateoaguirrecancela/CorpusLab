import { type ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AnnotationEditorSidebar } from '@/modules/project/annotation/components/AnnotationEditorSidebar';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

type SidebarProps = ComponentProps<typeof AnnotationEditorSidebar>;

const STEP = { stepNumber: 1 } as unknown as SidebarProps['currentStep'];
const LABELS = [{ name: 'Positive' }, { name: 'Negative' }] as SidebarProps['labels'];

function renderSidebar(props: Partial<SidebarProps> = {}) {
  const onUpdateDraft = vi.fn();
  render(
    <AnnotationEditorSidebar
      activeNerLabel=""
      annotationProjectType="TEXT_CLASSIFICATION_SIMPLE"
      classificationHeading="Classification"
      currentDraft={{ entities: [], notes: '', value: '' }}
      currentStep={STEP}
      isReviewMode={false}
      labels={LABELS}
      onActiveNerLabelChange={vi.fn()}
      onToggleLabel={vi.fn()}
      onUpdateDraft={onUpdateDraft}
      project={undefined}
      selectedLabels={[]}
      {...props}
    />,
  );
  return { onUpdateDraft };
}

describe('AnnotationEditorSidebar', () => {
  it('saves the label chosen in the select to the draft', async () => {
    const user = userEvent.setup();
    const { onUpdateDraft } = renderSidebar();

    await user.click(screen.getByRole('combobox', { name: 'Classification' }));
    await user.click(await screen.findByRole('option', { name: 'Negative' }));

    expect(onUpdateDraft).toHaveBeenCalledExactlyOnceWith(STEP, { value: 'Negative' });
  });

  it('shows the label but does not let it change when reviewing', () => {
    renderSidebar({
      currentDraft: { entities: [], notes: '', value: 'Positive' },
      isReviewMode: true,
    });

    const select = screen.getByRole('combobox', { name: 'Classification' });
    expect(select).toHaveTextContent('Positive');
    expect(select).toBeDisabled();
  });
});
