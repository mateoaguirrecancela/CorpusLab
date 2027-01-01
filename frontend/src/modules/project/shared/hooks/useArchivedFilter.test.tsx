import { act, renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useArchivedFilter } from '@/modules/project/shared/hooks/useArchivedFilter';

function renderFilter(search: string) {
  const state = { from: '/home' };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[{ pathname: '/list', search, state }]}>{children}</MemoryRouter>
  );

  return renderHook(
    () => ({
      filter: useArchivedFilter(),
      location: useLocation(),
      navigationType: useNavigationType(),
    }),
    { wrapper },
  ).result;
}

describe('useArchivedFilter', () => {
  it.each([
    ['', false],
    ['?archived=true', true],
    ['?archived=other', false],
  ])('reads the filter from the URL: "%s"', (search, expected) => {
    expect(renderFilter(search).current.filter.showArchived).toBe(expected);
  });

  it('writes the filter and keeps the other parameters', () => {
    const result = renderFilter('?tab=1');

    act(() => result.current.filter.toggleArchived());
    expect(result.current.location.search).toBe('?tab=1&archived=true');

    act(() => result.current.filter.toggleArchived());
    expect(result.current.location.search).toBe('?tab=1');
  });

  it('replaces the history entry and keeps the page to go back to', () => {
    const result = renderFilter('');

    act(() => result.current.filter.toggleArchived());

    expect(result.current.navigationType).toBe('REPLACE');
    expect(result.current.location.state).toEqual({ from: '/home' });
  });
});
