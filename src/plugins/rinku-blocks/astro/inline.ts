/**
 * 装飾ブロックの文字に使う、ごく小さな書式変換。
 * **太字** と [文字](URL) だけに対応する。先に HTML をエスケープするので安全。
 */
const escape = (s: string) =>
	s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");

const SAFE_URL = /^(https:\/\/|http:\/\/|\/|#|tel:)/;

export function inline(text: string | undefined | null): string {
	let html = escape(text ?? "");
	html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
		const raw = url.replace(/&amp;/g, "&");
		if (!SAFE_URL.test(raw)) return label;
		const external = /^https?:\/\//.test(raw);
		return `<a href="${url}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
	});
	html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
	return html;
}

export type Line = { kind: "p"; html: string } | { kind: "li"; html: string };

/** 改行で分け、「- 」で始まる行は箇条書きとして返す。空行は捨てる。 */
export function lines(text: string | undefined | null): Line[] {
	return (text ?? "")
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter(Boolean)
		.map((l) =>
			/^[-・]\s*/.test(l)
				? { kind: "li" as const, html: inline(l.replace(/^[-・]\s*/, "")) }
				: { kind: "p" as const, html: inline(l) },
		);
}

/** 連続する li をまとめて、段落と箇条書きのグループにする。 */
export function groups(text: string | undefined | null) {
	const out: Array<{ kind: "p"; html: string } | { kind: "ul"; items: string[] }> = [];
	for (const l of lines(text)) {
		const last = out[out.length - 1];
		if (l.kind === "li") {
			if (last?.kind === "ul") last.items.push(l.html);
			else out.push({ kind: "ul", items: [l.html] });
		} else out.push(l);
	}
	return out;
}
