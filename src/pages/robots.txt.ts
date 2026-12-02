import type { APIRoute } from "astro";
import { GET as emdashRobots } from "emdash/internal/routes/robots.txt";

/**
 * robots.txt。EmDash が作る内容（管理画面の SEO 設定を反映）をそのまま使い、
 * 画像ファイル（/_emdash/api/media/file/）だけは検索エンジンの巡回を許可する。
 * 管理画面・API（/_emdash/）全体の巡回禁止はそのまま。
 * Google は長い（具体的な）ルールを優先するので、Allow が Disallow より勝つ。
 */
export const prerender = false;

const MEDIA_ALLOW = "Allow: /_emdash/api/media/file/";

export const GET: APIRoute = async (context) => {
	const response = await emdashRobots(context);
	if (response.status !== 200) return response;

	const text = await response.text();
	const body = text.includes(MEDIA_ALLOW)
		? text
		: text.replace(/^Disallow: \/_emdash\/$/m, `${MEDIA_ALLOW}\nDisallow: /_emdash/`);

	return new Response(body, { status: 200, headers: response.headers });
};
