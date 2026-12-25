// tests/lib/format.test.ts
import { describe, it, expect } from 'vitest';
import { formatPctPl, formatKb } from '../../src/lib/format';

describe('lib/format · formatPctPl', () => {
  it('przecinek dziesiętny, bez zera po przecinku przy liczbie całkowitej', () => {
    expect(formatPctPl(78.2)).toBe('78,2%');
    expect(formatPctPl(88)).toBe('88%');
    expect(formatPctPl(100)).toBe('100%');
    expect(formatPctPl(4.3)).toBe('4,3%');
  });
});

describe('lib/format · formatKb', () => {
  it('bajty jako zaokrąglone KB', () => {
    expect(formatKb(850293)).toBe('830 KB');
    expect(formatKb(1024)).toBe('1 KB');
  });
});
