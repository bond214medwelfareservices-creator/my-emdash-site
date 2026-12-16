/**
 * お問い合わせフォームの項目定義。
 * ページ（src/pages/contact.astro）の表示と、受け取り（src/pages/api/contact.ts）の
 * 入力チェック・メール本文づくりの両方で使う。項目を変えるときはここだけ直す。
 */

export type InquiryType = "family" | "partner" | "sales" | "other";

export const INQUIRY_TYPES: Array<{ value: InquiryType; label: string; subject: string }> = [
	{ value: "family", label: "ご利用のご相談", subject: "【ご利用のご相談】" },
	{ value: "partner", label: "関係機関の方から", subject: "【関係機関】" },
	{ value: "sales", label: "営業・ご提案", subject: "【営業・ご提案】" },
	{ value: "other", label: "その他", subject: "【その他】" },
];

export type FieldKind = "text" | "tel" | "email" | "textarea" | "select" | "radio" | "checkbox";

export interface Field {
	name: string;
	label: string;
	kind: FieldKind;
	required?: boolean;
	options?: string[];
	placeholder?: string;
	hint?: string;
	autocomplete?: string;
	maxLength?: number;
}

const AREAS = ["青梅市", "羽村市", "日の出町", "福生市", "瑞穂町", "その他"];

/** 【A】ご利用のご相談 */
export const FAMILY_FIELDS: Field[] = [
	{ name: "f_who", label: "ご相談する方", kind: "radio", required: true, options: ["保護者", "ご本人", "その他"] },
	{ name: "f_age", label: "年齢・学年", kind: "text", required: true, placeholder: "例：小学5年生", maxLength: 50 },
	{ name: "f_gender", label: "性別", kind: "radio", options: ["男性", "女性", "答えない"] },
	{ name: "f_area", label: "お住まい", kind: "select", required: true, options: AREAS },
	{
		name: "f_visit",
		label: "通院",
		kind: "radio",
		required: true,
		options: ["児童精神科・心療内科などに通っている", "通っていない", "受診を考えている"],
	},
	{ name: "f_clinic", label: "通院先の医療機関名", kind: "text", maxLength: 100 },
	{
		name: "f_concerns",
		label: "困っていること",
		kind: "checkbox",
		options: [
			"学校に行きづらい",
			"不安やイライラ、気分の波",
			"生活リズムが乱れている",
			"家で荒れてしまう",
			"ゲーム・スマホがやめられない",
			"家での関わり方に迷っている",
			"その他",
		],
	},
	{
		name: "f_agencies",
		label: "関わっている機関",
		kind: "text",
		placeholder: "例：学校、子ども家庭支援センター、相談支援事業所",
		maxLength: 200,
	},
	{ name: "f_medcare", label: "吸引や経管栄養などの医療的ケアが必要ですか", kind: "radio", options: ["はい", "いいえ"] },
];

/** 【B】関係機関の方から */
export const PARTNER_FIELDS: Field[] = [
	{
		name: "p_kind",
		label: "機関の種類",
		kind: "select",
		required: true,
		options: [
			"医療機関",
			"学校・教育委員会",
			"子ども家庭支援センター",
			"児童相談所",
			"相談支援事業所",
			"障害福祉サービス事業所（放課後等デイサービスなど）",
			"その他",
		],
	},
	{ name: "p_org", label: "機関名・部署", kind: "text", required: true, autocomplete: "organization", maxLength: 100 },
	{ name: "p_role", label: "ご担当者の職種", kind: "text", maxLength: 50 },
	{
		name: "p_purpose",
		label: "ご用件",
		kind: "radio",
		required: true,
		options: ["お子さんを紹介したい", "りんくの対象になるか確認したい", "利用中のお子さんについて連携したい", "その他"],
	},
	{ name: "p_age", label: "お子さんの年齢・学年", kind: "text", maxLength: 50 },
	{ name: "p_area", label: "お住まいの市町", kind: "select", options: AREAS },
	{
		name: "p_visit",
		label: "受診状況",
		kind: "radio",
		options: ["児童精神科・心療内科などに通院中", "通院していない", "受診を予定・検討している", "分からない"],
	},
	{
		name: "p_consent",
		label: "りんくへの相談について、ご家族の了承",
		kind: "radio",
		required: true,
		options: ["了承を得ている", "これから確認する", "その他"],
	},
	{ name: "p_background", label: "りんくに期待する支援・ご相談の背景", kind: "textarea", maxLength: 2000 },
];

/** 営業・ご提案 */
export const SALES_FIELDS: Field[] = [
	{ name: "s_company", label: "会社名", kind: "text", required: true, autocomplete: "organization", maxLength: 100 },
];

/** 【共通】ご連絡先 */
export const CONTACT_FIELDS: Field[] = [
	{ name: "name", label: "お名前", kind: "text", required: true, autocomplete: "name", maxLength: 50 },
	{ name: "kana", label: "ふりがな", kind: "text", maxLength: 50 },
	{ name: "tel", label: "電話番号", kind: "tel", required: true, autocomplete: "tel", placeholder: "例：042-533-4580", maxLength: 20 },
	{ name: "email", label: "メールアドレス", kind: "email", required: true, autocomplete: "email", maxLength: 200 },
	{ name: "contact_pref", label: "ご希望の連絡方法", kind: "radio", options: ["電話", "メール"] },
	{ name: "message", label: "お問い合わせ内容", kind: "textarea", required: true, maxLength: 4000 },
];

export function fieldsFor(type: InquiryType): Field[] {
	if (type === "family") return [...FAMILY_FIELDS, ...CONTACT_FIELDS];
	if (type === "partner") return [...PARTNER_FIELDS, ...CONTACT_FIELDS];
	if (type === "sales") return [...SALES_FIELDS, ...CONTACT_FIELDS];
	return CONTACT_FIELDS;
}

export const SECTION_TITLES: Record<InquiryType, string | null> = {
	family: "お子さん（ご本人）について",
	partner: "ご所属とご用件",
	sales: null,
	other: null,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEL = /^[0-9０-９+＋()（）\-－ー\s]{8,20}$/;

export interface ParsedInquiry {
	type: InquiryType;
	typeLabel: string;
	values: Array<{ label: string; value: string }>;
	email: string;
}

/** 送られてきた内容を、項目定義どおりにチェックして整える。問題があればエラー文を返す。 */
export function parseInquiry(form: FormData): { ok: true; data: ParsedInquiry } | { ok: false; error: string } {
	const typeValue = String(form.get("type") ?? "");
	const type = INQUIRY_TYPES.find((t) => t.value === typeValue);
	if (!type) return { ok: false, error: "お問い合わせの種類を選んでください。" };

	const values: ParsedInquiry["values"] = [{ label: "お問い合わせの種類", value: type.label }];
	for (const f of fieldsFor(type.value)) {
		const raw =
			f.kind === "checkbox"
				? form.getAll(f.name).map((v) => String(v).trim()).filter(Boolean)
				: [String(form.get(f.name) ?? "").trim()].filter(Boolean);
		if (f.options && raw.some((v) => !f.options!.includes(v))) {
			return { ok: false, error: `「${f.label}」の選択が正しくありません。` };
		}
		if (f.required && raw.length === 0) return { ok: false, error: `「${f.label}」を入力してください。` };
		const value = raw.join("、");
		if (f.maxLength && value.length > f.maxLength) {
			return { ok: false, error: `「${f.label}」は${f.maxLength}文字以内でお願いします。` };
		}
		if (f.kind === "email" && value && !EMAIL.test(value)) {
			return { ok: false, error: "メールアドレスの形式を確認してください。" };
		}
		if (f.kind === "tel" && value && !TEL.test(value)) {
			return { ok: false, error: "電話番号の形式を確認してください。" };
		}
		values.push({ label: f.label, value: value || "（未入力）" });
	}
	if (form.get("privacy") !== "agree") {
		return { ok: false, error: "個人情報の取り扱いへの同意が必要です。" };
	}
	return { ok: true, data: { type: type.value, typeLabel: type.label, values, email: String(form.get("email")).trim() } };
}

/** メールの件名と本文（項目名と回答を1行ずつ） */
export function buildEmail(data: ParsedInquiry, receivedAt: string) {
	const type = INQUIRY_TYPES.find((t) => t.value === data.type)!;
	const subject = `${type.subject}ホームページからのお問い合わせ`;
	const lines = [
		"ホームページのお問い合わせフォームから、次の内容が届きました。",
		`受付日時：${receivedAt}`,
		"",
		...data.values.flatMap(({ label, value }) =>
			value.includes("\n") ? [`■ ${label}`, value, ""] : [`■ ${label}：${value}`],
		),
		"",
		"――",
		"このメールに返信すると、お問い合わせいただいた方のメールアドレスに届きます。",
	];
	return { subject, text: lines.join("\n"), replyTo: data.email };
}

/** 日本時間の「12月3日 19:40」形式 */
export function formatJst(date: Date): string {
	const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
	const hh = String(jst.getUTCHours()).padStart(2, "0");
	const mm = String(jst.getUTCMinutes()).padStart(2, "0");
	return `${jst.getUTCMonth() + 1}月${jst.getUTCDate()}日 ${hh}:${mm}`;
}
