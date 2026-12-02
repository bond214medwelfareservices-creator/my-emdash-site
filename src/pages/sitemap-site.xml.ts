import type { APIRoute } from "astro";

import { siteUrl } from "../utils/site-url";

/**
 * コードで作っているページのサイトマップ。
 * EmDash の自動サイトマップ（sitemap-posts.xml など）は管理画面で作った
 * コンテンツしか載らないため、ここで補う。ページを増やしたらこの一覧に足す。
 */
const PAGES = ["/", "/message", "/staff", "/posts"];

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
