/**
 * お問い合わせフォームの受け取り（Cloudflare Worker 上で動く）。
 *
 * 1. Turnstile（迷惑送信対策）を確認
 * 2. 項目定義（src/utils/contact-form.ts）どおりに入力をチェック
 * 3. Cloudflare のメール送信（send_email バインディング EMAIL）で contact@bond214.co.jp へ送る
 *    - 差出人は form@bond214.co.jp（固定）、返信先は入力者のメールアドレス
 *    - バインディングは contact@ にしか送れない設定（wrangler.jsonc の destination_address）
 *    - 入力者への受付メールは送らない
 * 4. 送信に失敗したら、届いたふりはせずエラーを返す（画面に「送信できませんでした…お電話で」）。
 *    ログに残すのはエラーコードだけ（入力内容は記録しない）
 *
 * Worker に設定するもの（どれもコードには書かない）
 * - TURNSTILE_SITE_KEY（変数）／TURNSTILE_SECRET_KEY（シークレット）
 */
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { buildEmail, formatJst, parseInquiry } from "../../utils/contact-form";
import { isReviewHost } from "../../utils/review";

export const prerender = false;

const MAIL_TO = "contact@bond214.co.jp";
const MAIL_FROM = { email: "form@bond214.co.jp", name: "りんく ホームページ問い合わせフォーム" };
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
	subject: string;
	text: string;
	replyTo: string;
}

interface EmailBinding {
	send(message: {
		to: string;
		from: { email: string; name?: string };
		replyTo?: string;
		subject: string;
		text: string;
	}): Promise<{ messageId?: string }>;
}

/** エラーの種類だけを取り出す（メッセージ本文や入力内容はログに出さない） */
function errorCode(err: unknown): string {
	if (err && typeof err === "object" && "code" in err) return String((err as { code: unknown }).code);
	if (err instanceof TypeError) return "TypeError";
	return err instanceof Error ? err.name : "unknown";
}

/** Cloudflare のメール送信で contact@ に送る。失敗したらエラーコードを返す。 */
async function sendMail(binding: EmailBinding | undefined, mail: Mail): Promise<string | null> {
	if (!binding) return "E_BINDING_MISSING";
	try {
		await binding.send({
			to: MAIL_TO,
			from: MAIL_FROM,
			replyTo: mail.replyTo,
			subject: mail.subject,
			text: mail.text,
		});
		return null;
	} catch (err) {
		return errorCode(err);
	}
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

	// The site key and secret must be a matching pair. Preview deploys have no
	// TURNSTILE_SITE_KEY (it is only in the top-level vars), so they use the test
	// pair even if the Worker's real secret is visible to them.
	const useTestKeys = review && !vars.TURNSTILE_SITE_KEY;
	const secret = useTestKeys ? TURNSTILE_TEST_SECRET : vars.TURNSTILE_SECRET_KEY || "";
	if (!secret) {
		return json({ ok: false, error: "現在フォームの準備中です。" }, 503);
	}
	const token = String(form.get("cf-turnstile-response") ?? "");
	let human = false;
	try {
		human =
			token !== "" && (await verifyTurnstile(secret, token, request.headers.get("CF-Connecting-IP")));
	} catch (err) {
		console.error("[contact] turnstile verify failed:", errorCode(err));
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
	const binding = (env as unknown as { EMAIL?: EmailBinding }).EMAIL;
	const failure = await sendMail(binding, mail);

	if (failure) {
		// Error code only; never the inquiry contents
		console.error("[contact] mail send failed:", failure);
		// Never pretend the inquiry was delivered
		return json({ ok: false, error: "送信できませんでした。" }, 502);
	}

	return json({
		ok: true,
		// On preview hosts, also show what was sent, for checking
		...(review
			? {
					preview: `（メール送信済み）\n宛先：${MAIL_TO}\n差出人：${MAIL_FROM.email}\n返信先：${mail.replyTo}\n件名：${mail.subject}\n\n${mail.text}`,
				}
			: {}),
	});
};
