/**
 * Tags used only to wire up the site (summary articles and their themes).
 * They link a summary card on the top page to its articles, so readers
 * never need to see them.
 */
const INTERNAL_TAG = /^(matome$|theme-)/;

export function isPublicTag(tag: { slug: string }): boolean {
	return !INTERNAL_TAG.test(tag.slug);
}
