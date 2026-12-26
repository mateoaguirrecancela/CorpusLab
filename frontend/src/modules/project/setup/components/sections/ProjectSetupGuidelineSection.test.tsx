import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProjectSetupGuidelineSection } from '@/modules/project/setup/components/sections/ProjectSetupGuidelineSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function GuidelineSection() {
  const [mode, setMode] = useState<'TEXT' | 'PDF'>('TEXT');

  return (
    <ProjectSetupGuidelineSection
      guidelineMode={mode}
      guidelinePdfErrorMessage={undefined}
      guidelinePdfFile={null}
      guidelineText="My guideline"
      guidelineTextErrorMessage={undefined}
      onGuidelineModeChange={setMode}
      onGuidelinePdfRejected={vi.fn()}
      onGuidelinePdfRemove={vi.fn()}
      onGuidelinePdfSelected={vi.fn()}
      onGuidelineTextChange={vi.fn()}
    />
  );
}

describe('ProjectSetupGuidelineSection', () => {
  it('switches between tabs with the keyboard', async () => {
    const user = userEvent.setup();
    render(<GuidelineSection />);
    const textTab = screen.getByRole('tab', { name: 'project.create.guidelineWriteTab' });
    const pdfTab = screen.getByRole('tab', { name: 'project.create.guidelineUploadTab' });

    expect(textTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByDisplayValue('My guideline')).toBeInTheDocument();

    await user.tab();
    expect(textTab).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(pdfTab).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(pdfTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('project.create.guidelineUploadTitle')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('My guideline')).not.toBeInTheDocument();
  });
});
