import type { APIRoute } from "astro";
import { GET as emdashSitemapIndex } from "emdash/internal/routes/sitemap.xml";

import { SITE_ORIGIN } from "../utils/site-url";

/**
 * サイトマップの目次（sitemap.xml）。
 * EmDash が作る目次（記事などのサイトマップ）に、コードで作っているページの
 * サイトマップ（sitemap-site.xml）を1行足して返す。
 */
export const prerender = false;

export const GET: APIRoute = async (context) => {
	const response = await emdashSitemapIndex(context);
	if (response.status !== 200) return response;

	const entry = `  <sitemap>\n    <loc>${SITE_ORIGIN}/sitemap-site.xml</loc>\n  </sitemap>\n`;
	const xml = (await response.text()).replace("</sitemapindex>", `${entry}</sitemapindex>`);

	return new Response(xml, { status: 200, headers: response.headers });
};
