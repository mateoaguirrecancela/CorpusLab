import { SquareArrowOutUpRight, ZoomIn, ZoomOut } from 'lucide-react';
import { lazy, Suspense, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/buttonVariants';

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

// If the download fails, the rest of the page has to keep working.
const PdfPages = lazy(() =>
  import('@/modules/project/annotation/components/PdfPages').catch(() => ({
    default: PdfPagesError,
  })),
);

type PdfViewerProps = Readonly<{
  /** Shown on the left of the controls. */
  heading?: ReactNode;
  /** Name of the document, for screen readers. */
  title: string;
  url: string;
}>;

/** PDF with the pages as wide as the space they have, and only the controls that are needed. */
export function PdfViewer({ heading, title, url }: PdfViewerProps) {
  const { t } = useTranslation();
  const pagesRef = useRef<HTMLElement>(null);
  /** Point of the document in the middle (x) and at the top (y) of the view, from 0 to 1. */
  const viewedPointRef = useRef({ x: 0, y: 0 });
  const [zoomIndex, setZoomIndex] = useState(ZOOM_LEVELS.indexOf(1));
  const zoom = ZOOM_LEVELS[zoomIndex];
  const openLabel = t('project.annotationPage.openGuidelineLabel');

  // The pages change their size with the zoom: this keeps in view what was being read.
  useLayoutEffect(() => {
    const pages = pagesRef.current;
    if (pages) {
      pages.scrollTop = viewedPointRef.current.y * pages.scrollHeight;
      pages.scrollLeft = viewedPointRef.current.x * pages.scrollWidth - pages.clientWidth / 2;
    }
  }, [zoomIndex]);

  function changeZoom(index: number) {
    const pages = pagesRef.current;
    if (pages) {
      viewedPointRef.current = {
        x: (pages.scrollLeft + pages.clientWidth / 2) / pages.scrollWidth,
        y: pages.scrollTop / pages.scrollHeight,
      };
    }
    setZoomIndex(index);
  }

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center gap-2">
        {heading}
        <div className="ml-auto flex shrink-0 items-center">
          <Button
            aria-label={t('project.annotationPage.zoomOut')}
            disabled={zoomIndex === 0}
            onClick={() => changeZoom(zoomIndex - 1)}
            size="icon"
            title={t('project.annotationPage.zoomOut')}
            type="button"
            variant="ghost"
          >
            <ZoomOut aria-hidden />
          </Button>
          <span aria-live="polite" className="w-12 text-center text-xs tabular-nums">
            {zoom * 100} %
          </span>
          <Button
            aria-label={t('project.annotationPage.zoomIn')}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            onClick={() => changeZoom(zoomIndex + 1)}
            size="icon"
            title={t('project.annotationPage.zoomIn')}
            type="button"
            variant="ghost"
          >
            <ZoomIn aria-hidden />
          </Button>
          <a
            aria-label={openLabel}
            className={buttonVariants({ size: 'icon', variant: 'ghost' })}
            href={url}
            rel="noreferrer"
            target="_blank"
            title={openLabel}
          >
            <SquareArrowOutUpRight aria-hidden />
          </a>
        </div>
      </div>

      <div className="relative min-h-[60dvh] flex-1">
        <section
          aria-label={title}
          className="absolute inset-0 overflow-auto rounded-lg p-px outline-none [scrollbar-gutter:stable] focus-visible:ring-3 focus-visible:ring-ring/50"
          ref={pagesRef}
          // The keyboard needs it to scroll.
          tabIndex={0}
        >
          <Suspense
            fallback={
              <EmptyState status="loading">{t('project.annotationPage.sourceLoading')}</EmptyState>
            }
          >
            <PdfPages key={url} url={url} zoom={zoom} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}

function PdfPagesError() {
  const { t } = useTranslation();

  return <EmptyState status="error">{t('project.annotationPage.pdfError')}</EmptyState>;
}
