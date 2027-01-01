import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { triggerBlobDownload } from '@/modules/project/shared/utils/fileDownloadUtils';

describe('triggerBlobDownload', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:mock-url'),
      revokeObjectURL: vi.fn(),
    });
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('creates a temporary anchor, clicks it, and later revokes the object URL', () => {
    const clickSpy = vi.fn();
    const appendSpy = vi.spyOn(document.body, 'append');
    const createElementSpy = vi.spyOn(document, 'createElement');

    triggerBlobDownload(new Blob(['data']), 'report.pdf');

    const anchor = createElementSpy.mock.results[0]?.value as HTMLAnchorElement;
    expect(anchor.download).toBe('report.pdf');
    expect(anchor.href).toContain('blob:mock-url');
    expect(appendSpy).toHaveBeenCalledWith(anchor);

    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60_000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');

    clickSpy.mockRestore();
  });
});
