import type { APIRoute } from "astro";

import { siteUrl } from "../utils/site-url";

/**
 * コードで作っているページ（src/pages の .astro）のサイトマップ。
 * EmDash の自動サイトマップ（sitemap-posts.xml など）は管理画面で作った
 * コンテンツしか載らないため、ここで補う。
 *
 * src/pages にページを足すと自動で載る。手で一覧を直す必要はない。
 * - [slug] などの動的なページは対象外（記事などは EmDash のサイトマップに載る）
 * - 検索に載せたくないページは EXCLUDE に書く
 */
const EXCLUDE = new Set(["/404", "/search"]);

const PAGES = Object.keys(import.meta.glob("./**/*.astro"))
	.filter((file) => !file.includes("[") && !/\/_/.test(file))
	.map((file) => {
		const path = file.replace(/^\./, "").replace(/\.astro$/, "").replace(/\/index$/, "");
		return path || "/";
	})
	.filter((path) => !EXCLUDE.has(path))
	.sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

export const prerender = false;

export const GET: APIRoute = () => {
	const urls = PAGES.map((path) => `  <url>\n    <loc>${siteUrl(path)}</loc>\n  </url>`);
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		"</urlset>",
	].join("\n");

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
