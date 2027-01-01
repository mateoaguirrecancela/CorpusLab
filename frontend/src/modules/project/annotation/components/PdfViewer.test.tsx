import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '@/app/config/i18n';
import { PdfViewer } from '@/modules/project/annotation/components/PdfViewer';

const pdf = vi.hoisted(() => ({ fails: false }));

// The real library needs a canvas, which jsdom does not have.
vi.mock('react-pdf', async () => {
  const { useEffect } = await import('react');

  return {
    Document: ({
      children,
      error,
      onLoadSuccess,
    }: {
      children: React.ReactNode;
      error: React.ReactNode;
      onLoadSuccess: (pdf: { numPages: number }) => void;
    }) => {
      useEffect(() => {
        if (!pdf.fails) {
          onLoadSuccess({ numPages: 3 });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      return pdf.fails ? error : children;
    },
    Page: ({ pageNumber, width }: { pageNumber: number; width: number }) => (
      <p>
        Page {pageNumber}, {width} px
      </p>
    ),
    pdfjs: { GlobalWorkerOptions: {} },
  };
});

type SeenCallback = (entries: { isIntersecting: boolean }[]) => void;

let resizeTo: (width: number) => void;
let seenCallbacks: SeenCallback[];

function setSeen(pageNumber: number, isIntersecting: boolean) {
  act(() => seenCallbacks[pageNumber - 1]([{ isIntersecting }]));
}

function openViewer() {
  render(<PdfViewer heading={<h2>Guideline</h2>} title="Guideline" url="blob:guide" />);

  return userEvent.setup();
}

describe('PdfViewer', () => {
  beforeEach(() => {
    pdf.fails = false;
    seenCallbacks = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        private readonly callback: (entries: unknown[]) => void;
        constructor(callback: (entries: unknown[]) => void) {
          this.callback = callback;
        }
        disconnect() {}
        observe() {
          resizeTo = (width) => this.callback([{ contentRect: { width } }]);
          resizeTo(400);
        }
      },
    );
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: SeenCallback) {
          seenCallbacks.push(callback);
        }
        disconnect() {}
        observe() {}
      },
    );
  });

  it('only draws the pages that are close to being seen, as wide as the panel', async () => {
    openViewer();
    await vi.waitFor(() => expect(seenCallbacks).toHaveLength(3));
    expect(screen.queryByText(/^Page/)).not.toBeInTheDocument();

    setSeen(2, true);
    expect(screen.getByText('Page 2, 400 px')).toBeInTheDocument();
    expect(screen.queryByText(/^Page 1/)).not.toBeInTheDocument();

    setSeen(2, false);
    expect(screen.queryByText(/^Page/)).not.toBeInTheDocument();
  });

  it('makes the pages larger and smaller', async () => {
    const user = openViewer();
    await vi.waitFor(() => expect(seenCallbacks).toHaveLength(3));
    setSeen(1, true);
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByText('125 %')).toBeInTheDocument();
    expect(screen.getByText('Page 1, 500 px')).toBeInTheDocument();

    const zoomOut = screen.getByRole('button', { name: 'Zoom out' });
    await user.click(zoomOut);
    expect(screen.getByText('Page 1, 400 px')).toBeInTheDocument();

    await user.click(zoomOut);
    await user.click(zoomOut);
    expect(screen.getByText('Page 1, 200 px')).toBeInTheDocument();
    expect(zoomOut).toBeDisabled();
  });

  it('waits until the panel stops changing its width to draw the pages again', async () => {
    openViewer();
    await vi.waitFor(() => expect(seenCallbacks).toHaveLength(3));
    setSeen(1, true);

    act(() => resizeTo(450));
    act(() => resizeTo(500));
    expect(screen.getByText('Page 1, 400 px')).toBeInTheDocument();

    expect(await screen.findByText('Page 1, 500 px')).toBeInTheDocument();
  });

  it('keeps the link to open a PDF that cannot be shown', async () => {
    pdf.fails = true;
    openViewer();

    expect(await screen.findByText(/The PDF could not be shown/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open in a new tab' })).toHaveAttribute(
      'href',
      'blob:guide',
    );
  });
});
