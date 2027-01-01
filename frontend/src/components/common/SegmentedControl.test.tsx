import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from '@/components/common/SegmentedControl';

const OPTIONS = [
  { label: 'Active', value: 'active' },
  { label: 'Archived', value: 'archived' },
];

// jsdom has no layout: each option gets a place and a width by hand.
let widths: Record<string, number>;
let notifyResize: () => void;
let observed: Element[];

function Example({ initialValue }: Readonly<{ initialValue: string }>) {
  const [value, setValue] = useState(initialValue);

  return <SegmentedControl label="View" onValueChange={setValue} options={OPTIONS} value={value} />;
}

function getHighlight() {
  return screen.getByRole('group', { name: 'View' }).querySelector('span') as HTMLElement;
}

describe('SegmentedControl', () => {
  beforeEach(() => {
    widths = { Active: 70, Archived: 100 };
    observed = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notifyResize = callback;
        }
        disconnect() {}
        observe(element: Element) {
          observed.push(element);
        }
      },
    );
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return widths[this.textContent] ?? 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.textContent === 'Archived' ? widths.Active : 0;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('starts on the selected option without sliding to it', () => {
    render(<Example initialValue="archived" />);

    expect(getHighlight()).toHaveStyle({ transitionDuration: '0s', width: '100px' });
    expect(getHighlight().style.translate).toBe('70px');
  });

  it('slides to the option that is chosen', async () => {
    render(<Example initialValue="active" />);

    await userEvent.click(screen.getByRole('button', { name: 'Archived' }));

    expect(screen.getByRole('button', { name: 'Archived' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(getHighlight().style.translate).toBe('70px');
    expect(getHighlight().style.width).toBe('100px');
    expect(getHighlight().style.transitionDuration).toBe('');
  });

  it('follows the selected option when any option changes its size', () => {
    render(<Example initialValue="archived" />);
    expect(observed).toEqual(expect.arrayContaining(screen.getAllByRole('button')));

    widths = { Active: 90, Archived: 120 };
    act(() => notifyResize());

    expect(getHighlight().style.translate).toBe('90px');
    expect(getHighlight().style.width).toBe('120px');
  });
});
