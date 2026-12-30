import { useEffect, useRef, useState } from 'react';
import openjpegUrl from 'pdfjs-dist/wasm/openjpeg.wasm?url';
import jbig2Url from 'pdfjs-dist/wasm/jbig2.wasm?url';
import { useTranslation } from 'react-i18next';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { EmptyState } from '@/components/common/EmptyState';

// It has to be set in the module that draws the pages.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

/** Decoders for the images of scanned documents. They are only downloaded when needed. */
const DECODER_URLS: Record<string, string> = {
  'jbig2.wasm': jbig2Url,
  'openjpeg.wasm': openjpegUrl,
};

class DecoderFactory {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    const url = DECODER_URLS[filename];
    if (!url) {
      throw new Error(`${filename} is not available`);
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`${filename} could not be loaded`);
    }

    return new Uint8Array(await response.arrayBuffer());
  }
}

const DOCUMENT_OPTIONS = { BinaryDataFactory: DecoderFactory };

/** Height of an A4 page for a width of 1, until the real one is known. */
const DEFAULT_PAGE_RATIO = Math.SQRT2;

/** Drawing the pages is slow: while their space changes, as when the side menu folds, it waits. */
const RESIZE_DELAY_MS = 150;

type PdfPagesProps = Readonly<{
  url: string;
  /** 1 makes the pages as wide as the space they have. */
  zoom: number;
}>;

/** Pages of a PDF, one below the other. In its own file because the PDF library is large. */
export default function PdfPages({ url, zoom }: PdfPagesProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    let isFirstMeasure = true;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      clearTimeout(resizeTimer);
      if (isFirstMeasure) {
        isFirstMeasure = false;
        setAvailableWidth(width);
      } else {
        resizeTimer = setTimeout(() => setAvailableWidth(width), RESIZE_DELAY_MS);
      }
    });
    observer.observe(container);

    return () => {
      clearTimeout(resizeTimer);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef}>
      <Document
        className="flex w-max min-w-full flex-col items-center gap-3"
        error={<EmptyState status="error">{t('project.annotationPage.pdfError')}</EmptyState>}
        externalLinkRel="noreferrer"
        externalLinkTarget="_blank"
        file={url}
        loading={
          <EmptyState status="loading">{t('project.annotationPage.sourceLoading')}</EmptyState>
        }
        onLoadSuccess={({ numPages }) => setPageCount(numPages)}
        options={DOCUMENT_OPTIONS}
        suspense={false}
      >
        {availableWidth > 0 &&
          Array.from({ length: pageCount }, (_, index) => (
            <PdfPage key={index + 1} pageNumber={index + 1} width={availableWidth * zoom} />
          ))}
      </Document>
    </div>
  );
}

/** Only drawn when it is close to being seen: each drawn page takes several megabytes. */
function PdfPage({ pageNumber, width }: Readonly<{ pageNumber: number; width: number }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [ratio, setRatio] = useState(DEFAULT_PAGE_RATIO);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => setIsNear(entries.at(-1)?.isIntersecting ?? false),
      { scrollMargin: '800px' },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="overflow-hidden rounded-lg bg-white shadow-outline"
      ref={ref}
      style={{ height: width * ratio, width }}
    >
      {isNear && (
        <Page
          error={null}
          loading={null}
          onLoadSuccess={({ originalHeight, originalWidth }) =>
            setRatio(originalHeight / originalWidth)
          }
          pageNumber={pageNumber}
          width={width}
        />
      )}
    </div>
  );
}
