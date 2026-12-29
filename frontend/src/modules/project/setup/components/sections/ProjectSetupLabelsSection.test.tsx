import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProjectSetupLabelsSection } from '@/modules/project/setup/components/sections/ProjectSetupLabelsSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function LabelsSection() {
  const [checked, setChecked] = useState(false);

  return (
    <ProjectSetupLabelsSection
      canUseCsvColumnsAsLabels
      isNerProjectType={false}
      labelErrorMessage={undefined}
      labels={[]}
      onAddLabel={vi.fn()}
      onEditLabel={vi.fn()}
      onRemoveLabel={vi.fn()}
      onUseCsvColumnsAsLabelsChange={setChecked}
      shouldShowClassificationLabelMinError={false}
      useCsvColumnsAsLabels={checked}
    />
  );
}

describe('ProjectSetupLabelsSection', () => {
  it('toggles the CSV columns checkbox from its label and with the keyboard', async () => {
    const user = userEvent.setup();
    render(<LabelsSection />);
    const checkbox = screen.getByRole('checkbox', { name: 'project.create.useCsvColumnsAsLabels' });

    await user.click(screen.getByText('project.create.useCsvColumnsAsLabels'));
    expect(checkbox).toBeChecked();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();

    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
  });
});
