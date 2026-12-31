import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { subscribeToNotificationEvents } from '@/modules/notification/services/notificationService';

const fetchMock = vi.fn<typeof fetch>();
const CHANGE_EVENT = 'event:notification\ndata:changed\n\n';

function closedStream(content = ''): Response {
  return new Response(content);
}

function openStream(): Response {
  return new Response(new ReadableStream());
}

describe('subscribeToNotificationEvents', () => {
  let unsubscribe = () => {};

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', fetchMock.mockReset());
  });

  afterEach(() => {
    unsubscribe();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('reports the changes sent by the server', async () => {
    fetchMock.mockResolvedValueOnce(closedStream(CHANGE_EVENT));
    const onChange = vi.fn();

    unsubscribe = subscribeToNotificationEvents(onChange);
    await vi.advanceTimersByTimeAsync(0);

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('connects again when the server closes, and asks for what it could have missed', async () => {
    fetchMock.mockResolvedValueOnce(closedStream()).mockResolvedValueOnce(openStream());
    const onChange = vi.fn();

    unsubscribe = subscribeToNotificationEvents(onChange);
    await vi.advanceTimersByTimeAsync(4_999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(120_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('waits longer after each failure, up to a minute', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    unsubscribe = subscribeToNotificationEvents(vi.fn());
    await vi.advanceTimersByTimeAsync(0);

    for (const [index, delay] of [5_000, 10_000, 20_000, 40_000, 60_000, 60_000].entries()) {
      await vi.advanceTimersByTimeAsync(delay - 1);
      expect(fetchMock).toHaveBeenCalledTimes(index + 1);
      await vi.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(index + 2);
    }
  });

  it('does not try again when the session is not valid', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    unsubscribe = subscribeToNotificationEvents(vi.fn());

    await vi.advanceTimersByTimeAsync(120_000);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not connect again after unsubscribing', async () => {
    fetchMock.mockResolvedValue(closedStream());
    unsubscribe = subscribeToNotificationEvents(vi.fn());
    await vi.advanceTimersByTimeAsync(0);

    unsubscribe();
    await vi.advanceTimersByTimeAsync(120_000);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
