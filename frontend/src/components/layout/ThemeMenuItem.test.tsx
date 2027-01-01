import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'next-themes';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeMenuItem } from '@/components/layout/ThemeMenuItem';
import { DropdownMenu, DropdownMenuContent } from '@/components/ui/dropdown-menu';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const SWITCH_TO_DARK = 'common.actions.darkMode';
const SWITCH_TO_LIGHT = 'common.actions.lightMode';

// jsdom does not implement matchMedia, which next-themes needs to read the system theme.
function stubSystemTheme(theme: 'light' | 'dark', reducedMotion = false) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('reduced-motion') ? reducedMotion : theme === 'dark',
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
}

function renderToggle() {
  return render(
    <ThemeProvider attribute="class" defaultTheme="system">
      <DropdownMenu open>
        <DropdownMenuContent>
          <ThemeMenuItem />
        </DropdownMenuContent>
      </DropdownMenu>
    </ThemeProvider>,
  );
}

describe('ThemeMenuItem', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  it.each([
    ['light', SWITCH_TO_DARK],
    ['dark', SWITCH_TO_LIGHT],
  ] as const)('starts with the %s system theme', (systemTheme, buttonName) => {
    stubSystemTheme(systemTheme);
    renderToggle();

    expect(screen.getByRole('menuitem', { name: buttonName })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass(systemTheme);
  });

  it('switches back and forth between both themes', async () => {
    const user = userEvent.setup();
    stubSystemTheme('light');
    renderToggle();

    await user.click(screen.getByRole('menuitem', { name: SWITCH_TO_DARK }));
    expect(document.documentElement).toHaveClass('dark');

    await user.click(screen.getByRole('menuitem', { name: SWITCH_TO_LIGHT }));
    expect(document.documentElement).toHaveClass('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('keeps the chosen theme on the next visit even if the system theme differs', async () => {
    const user = userEvent.setup();
    stubSystemTheme('light');
    const { unmount } = renderToggle();
    await user.click(screen.getByRole('menuitem', { name: SWITCH_TO_DARK }));
    unmount();
    document.documentElement.className = '';

    renderToggle();

    expect(screen.getByRole('menuitem', { name: SWITCH_TO_LIGHT })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
  });

  it('can be used with the keyboard', async () => {
    const user = userEvent.setup();
    stubSystemTheme('light');
    renderToggle();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: SWITCH_TO_DARK })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(document.documentElement).toHaveClass('dark');
  });

  it('applies the new theme inside the view transition', async () => {
    const user = userEvent.setup();
    stubSystemTheme('light');
    let isDarkInsideTransition = false;
    const startViewTransition = vi.fn((update: () => void) => {
      update();
      isDarkInsideTransition = document.documentElement.classList.contains('dark');
    });
    Object.assign(document, { startViewTransition });
    renderToggle();

    await user.click(screen.getByRole('menuitem', { name: SWITCH_TO_DARK }));

    expect(startViewTransition).toHaveBeenCalledOnce();
    expect(isDarkInsideTransition).toBe(true);
  });

  it('skips the transition when the user prefers reduced motion', async () => {
    const user = userEvent.setup();
    stubSystemTheme('light', true);
    const startViewTransition = vi.fn();
    Object.assign(document, { startViewTransition });
    renderToggle();

    await user.click(screen.getByRole('menuitem', { name: SWITCH_TO_DARK }));

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(document.documentElement).toHaveClass('dark');
  });
});
