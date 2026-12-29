import { describe, expect, it } from 'vitest';
import { getResearchGroupMemberInitials } from '@/modules/researchgroup/utils/researchGroupUtils';

describe('getResearchGroupMemberInitials', () => {
  it('builds uppercase initials from first and last name', () => {
    expect(getResearchGroupMemberInitials({ firstName: 'jane', lastName: 'doe' } as never)).toBe(
      'JD',
    );
  });

  it('trims whitespace before taking the initial', () => {
    expect(
      getResearchGroupMemberInitials({ firstName: '  jane', lastName: '  doe' } as never),
    ).toBe('JD');
  });
});
