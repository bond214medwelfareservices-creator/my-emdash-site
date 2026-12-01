/**
 * 事業所の基本情報。ヘッダー・フッター・トップページ・構造化データで共通に使う。
 * 変更はここ一か所で行う。
 */
export const STATION = {
	name: "訪問看護ステーション りんく",
	operator: "合同会社Bond",
	postalCode: "205-0001",
	region: "東京都",
	locality: "羽村市",
	streetAddress: "小作台5-6-13 シモーヌ小作台102",
	address: "東京都羽村市小作台5-6-13 シモーヌ小作台102",
	tel: "042-533-4580",
	telHref: "+81425334580",
	hoursLabel: "月〜金（平日のみ）9:00〜18:00",
	opens: "09:00",
	closes: "18:00",
	areas: ["青梅市", "羽村市", "日の出町", "福生市", "瑞穂町"],
	careInsuranceNo: "1365390077",
	medicalStationCode: "7494560",
	instagram: {
		handle: "@bond_to_link_official",
		url: "https://www.instagram.com/bond_to_link_official/",
	},
} as const;

export interface NavItem {
	label: string;
	url: string;
	external?: boolean;
}

/** ヘッダー・フッター共通のメニュー。トップの各セクションへは "/#id" で飛ぶ。 */
export const NAV_ITEMS: NavItem[] = [
	{ label: "りんくについて", url: "/#about" },
	{ label: "支援の内容", url: "/#support" },
	{ label: "ご利用の流れ", url: "/#flow" },
	{ label: "訪問エリア", url: "/#area" },
	{ label: "ブログ", url: "/#blog" },
	{ label: "Instagram", url: "/#instagram" },
	{ label: "関係機関の方へ", url: "/#partners" },
	{ label: "採用", url: "/recruit" },
];
