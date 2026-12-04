/**
 * 確認用（プレビュー）の表示かどうか。
 * Cloudflare のブランチ別プレビュー（<branch>-my-emdash-site.…workers.dev）と
 * ローカル開発では true。本番（独自ドメインを含む）では false。
 * 【要確認】ラベルなど、社長確認用の表示を本番で隠すのに使う。
 */
export function isReviewHost(url: URL): boolean {
	const host = url.hostname;
	return host === "localhost" || host === "127.0.0.1" || host.includes("-my-emdash-site.");
}

const TBD = /【要確認(?:[：:][^】]*)?】/g;

/** 【要確認：…】を取り除いた文字列。本番表示用。 */
export function stripTbd(text: string): string {
	return text.replace(TBD, "").trim();
}
