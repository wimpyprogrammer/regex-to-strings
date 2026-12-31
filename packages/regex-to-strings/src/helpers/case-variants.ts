/**
 * List the single-character strings that a case-insensitive match treats as
 * equivalent to `char`, following the non-Unicode Canonicalize rules in
 * ECMA-262: a mapping whose uppercase form is not a single character (such as
 * "ß" -> "SS") is not case-folded.
 *
 * The lowercase form comes first and the uppercase form second, matching the
 * order previously produced for cased characters. The character itself is
 * included when it is neither of those forms.
 * @param char A single character
 * @return The distinct case variants of char
 */
export function getCaseVariants(char: string): string[] {
	const lower = char.toLowerCase();
	const upper = char.toUpperCase();

	if (lower === upper) {
		return [char];
	}

	const variants: string[] = [];
	const add = (variant: string) => {
		if (variant.length === 1 && !variants.includes(variant)) {
			variants.push(variant);
		}
	};

	add(lower);
	add(upper);

	if (!variants.includes(char)) {
		variants.unshift(char);
	}

	return variants;
}
