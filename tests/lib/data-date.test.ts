// tests/lib/data-date.test.ts
import { describe, it, expect } from 'vitest';
import { formatDatePl } from '../../src/lib/data';

describe('lib/data · formatDatePl', () => {
  it('formats ISO date as Polish genitive month', () => {
    expect(formatDatePl('2026-12-24')).toBe('24 grudnia 2026');
    expect(formatDatePl('2026-01-05')).toBe('5 stycznia 2026');
    expect(formatDatePl('2026-05-31')).toBe('31 maja 2026');
  });

  it('uses only the date part of a timestamp', () => {
    expect(formatDatePl('2026-12-24T23:59:00Z')).toBe('24 grudnia 2026');
  });

  it('throws on a value that is not a date', () => {
    expect(() => formatDatePl('')).toThrow();
    expect(() => formatDatePl('2026-13-01')).toThrow();
  });
});
