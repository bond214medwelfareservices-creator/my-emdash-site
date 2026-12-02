/**
 * サイトの正式な住所（本番ドメイン）。
 *
 * canonical・og:url・og:image・構造化データ（JSON-LD）・RSS など、
 * 検索エンジンや SNS に「このページの正式なURL」として伝える箇所はすべてここを使う。
 * 確認用URL（workers.dev）やブランチ別プレビューで表示したときも、
 * 正式なURLは本番ドメインを指すようにして、検索結果での重複を防ぐ。
 *
 * astro.config.mjs の `site` にも同じ値を書いている。変更するときは両方そろえる。
 */
export const SITE_ORIGIN = "https://bond214.co.jp";

/** SNS で共有したときの既定の画像（1200×630）。記事はアイキャッチ画像が優先される */
export const DEFAULT_OG_IMAGE = "/images/og-default.jpg";

const TRAILING_SLASH = /\/$/;

/**
 * パスを本番ドメインの絶対URLにする。
 * 末尾の / は取り除く（トップページだけは "https://bond214.co.jp/"）。
 * クエリ（?以降）とハッシュは付けない。
 */
export function siteUrl(path: string): string {
	const pathname = new URL(path, SITE_ORIGIN).pathname.replace(TRAILING_SLASH, "");
	return `${SITE_ORIGIN}${pathname || "/"}`;
}

/** 画像などの相対パスを本番ドメインの絶対URLにする。絶対URLはそのまま返す。 */
export function absoluteUrl(src: string): string {
	return new URL(src, SITE_ORIGIN).href;
}
