import { count, expandAll } from './pattern';

describe('case-insensitive flag (issue #262)', () => {
	const patterns: RegExp[] = [
		/[^a-z]/i,
		/[^a]/i,
		/[a-zA-Z]/i,
		/\w/i,
		/./i,
		/ß/i,
		/[ß]/i,
	];

	it.each(patterns)(
		'only emits distinct strings that match %p',
		(pattern: RegExp) => {
			const all = expandAll(pattern);
			const matcher = new RegExp(`^(?:${pattern.source})$`, pattern.flags);

			expect(all.filter((value) => !matcher.test(value))).toEqual([]);
			expect(new Set(all).size).toBe(all.length);
			expect(count(pattern)).toBe(all.length);
		}
	);

	it('excludes both cases of letters negated by [^a-z] with the i flag', () => {
		const all = expandAll(/[^a-z]/i);
		expect(all.some((value) => /^[a-z]$/i.test(value))).toBe(false);
		expect(count(/[^a-z]/i)).toBe(169);
	});

	it('does not expand ß into the multi-character uppercase form SS', () => {
		expect(expandAll(/ß/i)).toEqual(['ß']);
		expect(expandAll(/[ß]/i)).toEqual(['ß']);
		expect(count(/ß/i)).toBe(1);
	});

	it('keeps case variants of letters in a case-insensitive class', () => {
		expect(expandAll(/[a]/i).sort()).toEqual(['A', 'a']);
		expect(expandAll(/k/i).sort()).toEqual(['K', 'k']);
	});
});
