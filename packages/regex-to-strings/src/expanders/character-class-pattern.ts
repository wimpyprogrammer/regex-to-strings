import { CharacterClass } from 'regexp-tree/ast';
import { Chars } from '../constants';
import Expander from '../Expander';
import Expansion from '../Expansion';
import sortRandom from '../sorts/fisher-yates-random';
import * as Guards from '../types/regexp-tree-guards';
import { fill } from '../helpers/utils';
import { getCaseVariants } from '../helpers/case-variants';

function getReferencedCodePoints(
	expression: CharacterClass['expressions'][0]
): number[] {
	// A ClassRange encompasses a range of code points
	if (Guards.isClassRange(expression)) {
		const minCodePoint = expression.from.codePoint;
		const maxCodePoint = expression.to.codePoint;
		return fill(minCodePoint, maxCodePoint);
	}

	return [expression.codePoint];
}

const allCodePointOptions = Chars.all.map((char) => char.charCodeAt(0));

/**
 * Expand an expression which represents a single character from a
 * whitelist of options like "[abc]" and "[a-z1-5]", or a blacklist
 * of options like "[^123]" and "[^A-FW-Z]".
 * @param node The CharacterClass expression to expand
 * @return The Expansion of node
 */
export function expandCharacterClass(this: Expander, node: CharacterClass) {
	const caseInsensitive = this.flags.includes('i');

	const referencedCodePoints = node.expressions.reduce(
		(accumulator, expression) => {
			const codePoints = getReferencedCodePoints(expression);
			return accumulator.concat(codePoints);
		},
		[] as number[]
	);

	// Under the case-insensitive flag a negated class also excludes every case
	// variant of the characters it lists, e.g. [^a] excludes both "a" and "A".
	const excludedCodePoints =
		node.negative && caseInsensitive
			? referencedCodePoints.reduce((accumulator, codePoint) => {
					const variants = getCaseVariants(String.fromCodePoint(codePoint));
					return accumulator.concat(
						variants.map((variant) => variant.charCodeAt(0))
					);
				}, [] as number[])
			: referencedCodePoints;

	const matchingChars = allCodePointOptions
		// For a whitelist set, discard code points not referenced in the set
		.filter((opt) => !node.negative || !excludedCodePoints.includes(opt))
		// For a blacklist set, discard code points referenced in the set
		.filter((opt) => node.negative || referencedCodePoints.includes(opt))
		.map((codePoint) => String.fromCodePoint(codePoint));

	// A negated class already lists both cases of every remaining character, so
	// only whitelist sets add case variants. Variants are deduplicated because a
	// set such as [a-zA-Z] lists both cases of the same letter.
	const expandedClass =
		caseInsensitive && !node.negative
			? matchingChars.reduce((accumulator, char) => {
					getCaseVariants(char).forEach((variant) => {
						if (!accumulator.includes(variant)) {
							accumulator.push(variant);
						}
					});
					return accumulator;
				}, [] as string[])
			: matchingChars;
	const sortChars = () => sortRandom(expandedClass);

	return new Expansion(sortChars, expandedClass.length);
}
