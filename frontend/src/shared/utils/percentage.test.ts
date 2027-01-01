import { describe, expect, it } from 'vitest';
import { normalizeCompletionPercentage } from '@/shared/utils/percentage';

describe('normalizeCompletionPercentage', () => {
  it('clamps to the 0-100 range and rounds', () => {
    expect(normalizeCompletionPercentage(-5)).toBe(0);
    expect(normalizeCompletionPercentage(150)).toBe(100);
    expect(normalizeCompletionPercentage(49.6)).toBe(50);
  });

  it('returns 0 for non-finite values', () => {
    expect(normalizeCompletionPercentage(Number.NaN)).toBe(0);
  });
});
