/**
 * 旧サイト（WordPress）のURLを新しいページへ転送する。
 *
 * - 新サイトに実在するページは転送しない。新サイトで「見つからない」（404）
 *   になったときだけ、下の規則に当てはめる。新しいページを作ればそちらが優先される。
 * - 日本語のURLは、ブラウザや検索エンジンからパーセントエンコードされた形
 *   （/%E4%BC%9A%E7%A4%BE…）で届く。デコードしてから照合する。
 * - 規則の一覧は「旧URL → 新URL」の対応表どおり。追加はここに書く。
 */
import { defineMiddleware } from "astro:middleware";

import { SITE_ORIGIN } from "./utils/site-url";

/** 本番ドメインへまとめるホスト（一般向けページだけを転送する） */
const WWW_HOST = "www.bond214.co.jp";
const WORKERS_DEV_HOST = "my-emdash-site.bond214-med-welfare-services.workers.dev";
/** ブランチ別プレビュー（<branch>-my-emdash-site.…workers.dev）。転送せず検索に載せない */
const PREVIEW_HOST = /-my-emdash-site\.[^.]+\.workers\.dev$/;

type Rule = { status: 301; to: string } | { status: 410 };

const moved = (to: string): Rule => ({ status: 301, to });
const GONE: Rule = { status: 410 };

/** 旧サイトの個別ページ（デコード済み・末尾の / なし） */
const EXACT: Record<string, string> = {
	"/会社概要": "/#about",
	"/訪問看護とは？": "/#support",
	"/テスト": "/",
	"/りんくの勉強会": "/posts",
	"/管理者あいさつ": "/message",
	"/ブログ": "/posts",
	"/sample-page": "/",
	"/hello-world": "/",
};

/** 形で当てはめる規則。上から順に判定する。 */
const PATTERNS: Array<[RegExp, Rule]> = [
	// WordPress の管理画面・API・旧画像。転送せず「削除済み」と返す
	[/^\/wp-(admin|includes|content|json)(\/|$)/i, GONE],
	[/^\/(wp-login|wp-signup|wp-cron|wp-trackback|xmlrpc)\.php$/i, GONE],
	// フィード（/feed, /comments/feed, /category/x/feed など）
	[/(^|\/)feed$/i, moved("/rss.xml")],
	// 旧求人サイト（/recruit/ 以下）。採用ページができたら /recruit 自体はそちらが表示される
	[/^\/recruit(\/|$)/i, moved("/")],
	// トップの「ご利用案内」ボタンの仮リンク。ページを作ればそちらが表示される
	[/^\/pages\/guide$/i, moved("/")],
	// 旧カテゴリ・タグ一覧（新サイトにない分類のみ）
	[/^\/(category|tag)\//i, moved("/posts")],
	// 投稿者・日付別の一覧・旧記事（/2024/07/28/hello-world/ など）・ページ送り
	[/^\/author\//i, moved("/")],
	[/^\/\d{4}(\/|$)/, moved("/")],
	[/^\/page\/\d+$/i, moved("/")],
	// その他、日本語を含む1階層のURL（旧固定ページ・旧記事）
	[/^\/[^/]*[^\x00-\x7F][^/]*$/, moved("/")],
];

/** ?p=123 など、WordPress のクエリ形式の旧URL */
const WP_QUERY_KEYS = ["p", "page_id", "cat", "m", "author", "attachment_id", "feed"];

const TRAILING_SLASH = /\/+$/;

function normalize(pathname: string): string {
	let decoded: string;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		decoded = pathname;
	}
	return decoded.normalize("NFC").replace(TRAILING_SLASH, "") || "/";
}

export function findLegacyRule(pathname: string): Rule | null {
	const path = normalize(pathname);
	const exact = EXACT[path];
	if (exact) return moved(exact);
	for (const [pattern, rule] of PATTERNS) {
		if (pattern.test(path)) return rule;
	}
	return null;
}

function respond(rule: Rule): Response {
	if (rule.status === 410) {
		return new Response("Gone", {
			status: 410,
			headers: { "Content-Type": "text/plain; charset=utf-8" },
		});
	}
	// 日本語などを含む転送先は Location ヘッダーに入れる前にエンコードする
	return new Response(null, {
		status: 301,
		headers: { Location: encodeURI(rule.to) },
	});
}

/**
 * www と確認用URL（workers.dev）を本番ドメインへ 301 で転送する。
 * 管理画面・API・ビルド済みファイル（/_ で始まるパス）、下書きのプレビュー、
 * 編集モード、ログイン中の人は転送しない（管理画面は今も workers.dev で使うため）。
 */
function hostRedirect(context: Context): Response | null {
	const { url, request, cookies } = context;
	if (url.hostname !== WWW_HOST && url.hostname !== WORKERS_DEV_HOST) return null;
	if (request.method !== "GET" && request.method !== "HEAD") return null;
	if (url.pathname.startsWith("/_")) return null;
	// ページ内部の Astro.rewrite("/404") でもう一度呼ばれたときは転送しない
	if (url.pathname === "/404") return null;
	if (url.hostname === WORKERS_DEV_HOST) {
		if (url.searchParams.has("_preview")) return null;
		if (cookies.has("emdash-edit-mode") || cookies.has("astro-session")) return null;
	}
	return new Response(null, {
		status: 301,
		headers: { Location: `${SITE_ORIGIN}${url.pathname}${url.search}` },
	});
}

export const onRequest = defineMiddleware(async (context, next) => {
	const toProduction = hostRedirect(context);
	if (toProduction) return toProduction;

	const response = await legacyRedirect(context, next);

	// ブランチ別プレビューは検索エンジンに載せない
	if (PREVIEW_HOST.test(context.url.hostname)) {
		try {
			response.headers.set("X-Robots-Tag", "noindex, nofollow");
		} catch {
			// 変更できないレスポンス（転送など）はそのまま返す
		}
	}
	return response;
});

type Context = Parameters<Parameters<typeof defineMiddleware>[0]>[0];
type Next = Parameters<Parameters<typeof defineMiddleware>[0]>[1];

/** 旧WordPressのURLを新ページへ転送する（新サイトで404のときだけ） */
async function legacyRedirect(context: Context, next: Next): Promise<Response> {
	const { pathname, searchParams } = context.url;

	// 管理画面・API・画像処理は対象外
	if (pathname.startsWith("/_emdash") || pathname.startsWith("/_image")) {
		return next();
	}

	// トップの ?p=123・?page_id=45 など → トップへ（クエリを外す）
	if (pathname === "/" && WP_QUERY_KEYS.some((key) => searchParams.has(key))) {
		return respond(moved(feedOrTop(searchParams)));
	}

	const response = await next();
	if (response.status !== 404) return response;

	const rule = findLegacyRule(pathname);
	return rule ? respond(rule) : response;
}

function feedOrTop(params: URLSearchParams): string {
	return params.has("feed") ? "/rss.xml" : "/";
}
