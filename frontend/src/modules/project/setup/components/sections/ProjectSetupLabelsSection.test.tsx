import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ProjectSetupLabelsSection } from '@/modules/project/setup/components/sections/ProjectSetupLabelsSection';
import { LABEL_COLOR_PALETTE } from '@/modules/project/setup/constants/labelColorPalette';
import { useProjectSetupLabelEditor } from '@/modules/project/setup/hooks/useProjectSetupLabelEditor';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: { name?: string; number?: number }) =>
      params ? `${key} ${params.name ?? params.number}` : key,
  }),
}));

type LabelsSectionProps = Readonly<{ csvHeaderOptions?: string[]; isNer?: boolean }>;

function LabelsSection({
  csvHeaderOptions = ['text', 'topic', 'sentiment'],
  isNer = false,
}: LabelsSectionProps) {
  const [usesCsv, setUsesCsv] = useState(false);
  const [labels, setLabels] = useState<ProjectSetupLabel[]>([]);
  const labelEditor = useProjectSetupLabelEditor({
    annotationTargetColumn: 'text',
    csvHeaderOptions,
    isNerProjectType: isNer,
    labels,
    setLabelsValue: setLabels,
  });

  return (
    <>
      <ProjectSetupLabelsSection
        canUseCsvColumnsAsLabels
        labelEditor={labelEditor}
        labels={labels}
        onUseCsvColumnsAsLabelsChange={setUsesCsv}
        shouldShowClassificationLabelMinError={false}
        useCsvColumnsAsLabels={usesCsv}
      />
      <output>{JSON.stringify(labels)}</output>
    </>
  );
}

const savedLabels = () => JSON.parse(screen.getByRole('status').textContent ?? '');
const draftInput = () => screen.getByRole('textbox', { name: 'project.create.labelsSectionTitle' });

beforeAll(() => {
  // The selector uses it, and jsdom does not have it.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );
});

describe('ProjectSetupLabelsSection', () => {
  it('adds labels with the button and with Enter', async () => {
    const user = userEvent.setup();
    render(<LabelsSection />);
    const addButton = screen.getByRole('button', { name: 'project.create.addLabel' });
    expect(addButton).toBeDisabled();

    await user.type(draftInput(), 'Positive');
    await user.click(addButton);
    await user.type(draftInput(), 'Negative{Enter}');

    expect(savedLabels()).toEqual([
      { color: null, name: 'Positive' },
      { color: null, name: 'Negative' },
    ]);
  });

  it('renames and removes a label', async () => {
    const user = userEvent.setup();
    render(<LabelsSection />);
    await user.type(draftInput(), 'Positive{Enter}Negative{Enter}');

    await user.type(screen.getAllByRole('textbox', { name: 'project.create.labelName' })[0], 's');
    await user.click(
      screen.getByRole('button', { name: 'project.create.removeLabelNamed Negative' }),
    );

    expect(savedLabels()).toEqual([{ color: null, name: 'Positives' }]);
  });

  it('shows an error for a repeated name and hides it when typing', async () => {
    const user = userEvent.setup();
    render(<LabelsSection />);
    await user.type(draftInput(), 'Positive{Enter}positive{Enter}');
    expect(screen.getByText('project.create.labelsDuplicateError')).toBeInTheDocument();

    await user.type(draftInput(), 's');

    expect(screen.queryByText('project.create.labelsDuplicateError')).not.toBeInTheDocument();
  });

  it('does not offer colors for non-NER projects', async () => {
    const user = userEvent.setup();
    render(<LabelsSection />);
    await user.type(draftInput(), 'Positive{Enter}');

    expect(screen.queryByRole('button', { name: /labelColorOf/ })).not.toBeInTheDocument();
  });

  it('changes the color of a NER label', async () => {
    const user = userEvent.setup();
    render(<LabelsSection isNer />);
    await user.type(draftInput(), 'Person{Enter}');

    await user.click(screen.getByRole('button', { name: 'project.create.labelColorOf Person' }));
    const options = within(await screen.findByRole('dialog')).getAllByRole('button');
    expect(options).toHaveLength(LABEL_COLOR_PALETTE.length);
    await user.click(options[1]);

    expect(savedLabels()).toEqual([{ color: LABEL_COLOR_PALETTE[1], name: 'Person' }]);
  });

  it('chooses CSV columns from their label and with the keyboard', async () => {
    const user = userEvent.setup();
    render(<LabelsSection />);

    await user.click(screen.getByRole('button', { name: 'project.create.labelsFromCsv' }));
    const checkbox = screen.getByRole('checkbox', { name: 'topic' });
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);

    await user.click(screen.getByText('topic'));
    expect(checkbox).toBeChecked();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();

    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    expect(savedLabels()).toEqual([{ color: null, name: 'topic' }]);
  });

  it('explains why two CSV columns with the same name cannot be used together', async () => {
    const user = userEvent.setup();
    render(<LabelsSection csvHeaderOptions={['text', 'Topic', 'topic']} />);
    await user.click(screen.getByRole('button', { name: 'project.create.labelsFromCsv' }));

    await user.click(screen.getByRole('checkbox', { name: 'Topic' }));
    expect(screen.queryByText('project.create.labelsDuplicateError')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'topic' }));

    expect(screen.getByText('project.create.labelsDuplicateError')).toBeInTheDocument();
  });
});
