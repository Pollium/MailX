import { timeAgo } from '@/shared/utils/format';
import { describe, expect, it } from 'vitest';

const NOW = Date.parse('2026-12-09T12:00:00Z');
const relative = new Intl.RelativeTimeFormat([], { numeric: 'auto', style: 'short' });
const before = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

describe('timeAgo', () => {
    it('says now for the last minute and for clocks running ahead', () => {
        expect(timeAgo(before(0.5), NOW)).toBe(relative.format(0, 'minute'));
        expect(timeAgo(before(-5), NOW)).toBe(relative.format(0, 'minute'));
    });

    it('picks the largest whole unit under a week', () => {
        expect(timeAgo(before(42), NOW)).toBe(relative.format(-42, 'minute'));
        expect(timeAgo(before(3 * 60 + 20), NOW)).toBe(relative.format(-3, 'hour'));
        expect(timeAgo(before(2 * 24 * 60 + 5), NOW)).toBe(relative.format(-2, 'day'));
    });

    it('stays quiet past a week or without a date', () => {
        expect(timeAgo(before(8 * 24 * 60), NOW)).toBe('');
        expect(timeAgo(null, NOW)).toBe('');
        expect(timeAgo('nope', NOW)).toBe('');
    });
});
