import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DashboardKPIs } from '@/modules/dashboard/components/DashboardKPIs';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: 'en' }, t: (key: string) => key }),
}));

describe('DashboardKPIs', () => {
  it('announces that the metrics are loading', () => {
    render(<DashboardKPIs errorMessage="" isLoading metrics={[]} />);

    expect(screen.getByRole('status')).toHaveTextContent('home.dashboard.loading.metrics');
  });

  it('replaces the loading state with the metrics', () => {
    render(
      <DashboardKPIs
        errorMessage=""
        isLoading={false}
        metrics={[{ kind: 'active-projects', supportingText: 'In 2 groups', value: 3 }]}
      />,
    );

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it.each([
    ['up', true],
    ['down', false],
  ] as const)('highlights an %s trend in green: %s', (direction, isGreen) => {
    render(
      <DashboardKPIs
        errorMessage=""
        isLoading={false}
        metrics={[
          {
            kind: 'annotations-today',
            supportingText: '',
            trend: { direction, label: 'than yesterday', value: 7 },
            value: 3,
          },
        ]}
      />,
    );

    expect(screen.getByText('7').classList.contains('text-success')).toBe(isGreen);
  });
});
