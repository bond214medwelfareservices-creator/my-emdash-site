/**
 * お問い合わせフォームの受け取り（Cloudflare Worker 上で動く）。
 *
 * 1. Turnstile（迷惑送信対策）を確認
 * 2. 項目定義（src/utils/contact-form.ts）どおりに入力をチェック
 * 3. メールを contact@bond214.co.jp へ送る（送信方法は sendMail で差し替える）
 * 4. 「ご利用のご相談」「関係機関の方から」のときだけ LINE WORKS へ通知
 *    （送るのは種類と受付日時だけ。お問い合わせの中身は送らない）
 *
 * Worker に設定するもの（どれもコードには書かない）
 * - TURNSTILE_SITE_KEY（変数）／TURNSTILE_SECRET_KEY（シークレット）
 * - LINEWORKS_WEBHOOK_URL（シークレット）
 * - メール送信用の設定（送信方法が決まったら追加）
 */
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { buildEmail, formatJst, INQUIRY_TYPES, parseInquiry } from "../../utils/contact-form";
import { isReviewHost } from "../../utils/review";

export const prerender = false;

const MAIL_TO = "contact@bond214.co.jp";
// Cloudflare 公式の「必ず通る」テスト用シークレット。確認用ページで未設定のときだけ使う。
const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

type Vars = Record<string, string | undefined>;

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
	});

async function verifyTurnstile(secret: string, token: string, ip: string | null): Promise<boolean> {
	const body = new FormData();
	body.append("secret", secret);
	body.append("response", token);
	if (ip) body.append("remoteip", ip);
	const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
		method: "POST",
		body,
	});
	const data = (await res.json().catch(() => ({}))) as { success?: boolean };
	return data.success === true;
}

interface Mail {
	to: string;
	subject: string;
	text: string;
	replyTo: string;
}

/**
 * メール送信。送信方法（Cloudflare のメール送信・外部サービス・Xサーバーの SMTP など）が
 * 決まったら、ここに実装する。未設定なら false を返す。
 */
async function sendMail(_vars: Vars, _mail: Mail): Promise<boolean> {
	return false;
}

async function notifyLineWorks(url: string, text: string): Promise<void> {
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ title: "りんく お問い合わせ", body: { text } }),
	});
	if (!res.ok) throw new Error(`LINE WORKS webhook ${res.status}`);
}

export const POST: APIRoute = async ({ request, url }) => {
	const vars = env as unknown as Vars;
	const review = isReviewHost(url);

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return json({ ok: false, error: "送信内容を読み取れませんでした。" }, 400);
	}

	// Honeypot: bots tend to fill every field
	if (String(form.get("website") ?? "").trim()) {
		return json({ ok: true });
	}

	const secret = vars.TURNSTILE_SECRET_KEY || (review ? TURNSTILE_TEST_SECRET : "");
	if (!secret) {
		return json({ ok: false, error: "現在フォームの準備中です。" }, 503);
	}
	const token = String(form.get("cf-turnstile-response") ?? "");
	let human = false;
	try {
		human =
			token !== "" && (await verifyTurnstile(secret, token, request.headers.get("CF-Connecting-IP")));
	} catch (err) {
		console.error("[contact] turnstile verify failed", err);
		return json({ ok: false, error: "迷惑送信対策の確認がうまくいきませんでした。" }, 503);
	}
	if (!human) {
		return json({ ok: false, error: "迷惑送信対策の確認ができませんでした。" }, 400);
	}

	const parsed = parseInquiry(form);
	if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);

	const now = new Date();
	const receivedAt = formatJst(now);
	const mail = buildEmail(parsed.data, receivedAt);
	const sent = await sendMail(vars, { to: MAIL_TO, ...mail }).catch((err) => {
		console.error("[contact] mail failed", err);
		return false;
	});

	if (!sent && !review) {
		// Never pretend a production inquiry was delivered
		return json({ ok: false, error: "送信できませんでした。" }, 502);
	}

	const type = INQUIRY_TYPES.find((t) => t.value === parsed.data.type)!;
	if (type.notify && vars.LINEWORKS_WEBHOOK_URL) {
		// Only the type and time; nothing about the child or the sender
		const text = `【りんく】新しいお問い合わせ（${type.label}）が届きました。メールをご確認ください。${receivedAt}`;
		await notifyLineWorks(vars.LINEWORKS_WEBHOOK_URL, text).catch((err) =>
			console.error("[contact] LINE WORKS notify failed", err),
		);
	}

	return json({
		ok: true,
		// On preview hosts, show what the email would contain (mail is not set up yet)
		...(review
			? {
					preview: `${sent ? "（メール送信済み）" : "（メール送信は未設定のため、送っていません）"}\n宛先：${MAIL_TO}\n返信先：${mail.replyTo}\n件名：${mail.subject}\n\n${mail.text}`,
				}
			: {}),
	});
};
