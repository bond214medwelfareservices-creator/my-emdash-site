import type { PortableTextBlockConfig } from "emdash";

/**
 * りんくの記事用の装飾ブロック。
 * 管理画面の本文エディターで「/」を押すと「りんくの装飾」として出てくる。
 * 見た目は ./astro/ の部品で描画する（どの記事でも同じデザイン）。
 */
const CATEGORY = "りんくの装飾";

export const RINKU_BLOCKS: PortableTextBlockConfig[] = [
	{
		type: "rinkuVoice",
		label: "装飾A 吹き出し（ご家族の声）",
		description: "1行ずつ、保護者アイコン付きの吹き出しにします",
		category: CATEGORY,
		fields: [
			{
				type: "text_input",
				action_id: "lines",
				label: "せりふ（1行に1つ）",
				multiline: true,
			},
		],
	},
	{
		type: "rinkuChildVoice",
		label: "装飾E 吹き出し（子どもの言葉）",
		description: "1行ずつ、子どもアイコン付きの淡い水色の吹き出しにします",
		category: CATEGORY,
		fields: [
			{
				type: "text_input",
				action_id: "lines",
				label: "せりふ（1行に1つ）",
				multiline: true,
			},
			{
				type: "select",
				action_id: "icon",
				label: "子どもアイコン（選ばなければ緑の服）",
				options: [
					{ label: "緑の服", value: "green" },
					{ label: "青い服", value: "blue" },
				],
			},
		],
	},
	{
		type: "rinkuPoint",
		label: "装飾B ポイント囲み",
		description: "淡い緑の囲み。「- 」で始まる行は箇条書きになります",
		category: CATEGORY,
		fields: [
			{ type: "text_input", action_id: "title", label: "見出し（なくてもよい）" },
			{ type: "text_input", action_id: "body", label: "本文", multiline: true },
		],
	},
	{
		type: "rinkuCards",
		label: "装飾C 記事カード",
		description: "記事へのカード。URLが空のカードは「準備中」と表示します",
		category: CATEGORY,
		fields: [
			{
				type: "repeater",
				action_id: "items",
				label: "カード",
				item_label: "カード",
				fields: [
					{
						type: "select",
						action_id: "label",
						label: "見出しラベル",
						options: [
							{ label: "くわしくは", value: "くわしくは" },
							{ label: "次に読む", value: "次に読む" },
						],
					},
					{ type: "text_input", action_id: "title", label: "記事のタイトル" },
					{ type: "text_input", action_id: "description", label: "1行説明" },
					{
						type: "text_input",
						action_id: "url",
						label: "記事のURL（未公開なら空のまま）",
						placeholder: "/posts/...",
					},
				],
			},
		],
	},
	{
		type: "rinkuMarker",
		label: "装飾D マーカー",
		description: "1文に、文字の下半分だけの淡い黄色マーカーを引きます",
		category: CATEGORY,
		fields: [
			{
				type: "text_input",
				action_id: "before",
				label: "マーカーの前の文字（文の途中から引くとき。なくてもよい）",
				multiline: true,
			},
			{ type: "text_input", action_id: "text", label: "マーカーを引く文", multiline: true },
		],
	},
	{
		type: "rinkuNote",
		label: "装飾F 注記",
		description: "小さめの文字の注記。「- 」で始まる行は箇条書きになります",
		category: CATEGORY,
		fields: [
			{ type: "text_input", action_id: "title", label: "見出し（なくてもよい）" },
			{ type: "text_input", action_id: "body", label: "本文", multiline: true },
		],
	},
	{
		type: "rinkuContact",
		label: "装飾G お問い合わせボックス",
		description: "電話ボタンと相談ボタンの囲み。電話番号などは事業所情報から自動で入ります",
		category: CATEGORY,
		fields: [
			{
				type: "text_input",
				action_id: "familyUrl",
				label: "「ご家族の方はこちら」のリンク先（空ならボタンを出さない）",
			},
			{
				type: "text_input",
				action_id: "partnerUrl",
				label: "「関係機関の方はこちら」のリンク先（空ならボタンを出さない）",
			},
			{
				type: "text_input",
				action_id: "formUrl",
				label: "「お問い合わせフォーム」のリンク先（空ならボタンを出さない）",
			},
		],
	},
	{
		type: "rinkuIllust",
		label: "挿絵",
		description:
			"src/assets/posts/ に置いた挿絵を表示します。ファイルがまだ無いときは何も表示しません",
		category: CATEGORY,
		fields: [
			{
				type: "text_input",
				action_id: "file",
				label: "ファイル名（拡張子なし）",
				placeholder: "houmon-de-nani-wo/illust-2",
			},
			{ type: "text_input", action_id: "alt", label: "代替テキスト", multiline: true },
		],
	},
	{
		type: "rinkuHelp",
		label: "装飾H 相談窓口ボックス",
		description: "淡い青の囲み。[文字](URL) でリンク、**文字** で太字にできます",
		category: CATEGORY,
		fields: [
			{ type: "text_input", action_id: "title", label: "見出し" },
			{ type: "text_input", action_id: "body", label: "本文", multiline: true },
		],
	},
];
