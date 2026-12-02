import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { github } from "emdash/auth/providers/github";
import { rinkuBlocks } from "./src/plugins/rinku-blocks/descriptor.mjs";
import { Features } from "lightningcss";

export default defineConfig({
	// サイトの正式な住所。src/utils/site-url.ts の SITE_ORIGIN と同じ値にする。
	// ※ emdash() の siteUrl は管理画面のログイン（GitHub 認証の戻り先・パスキー）
	//   にも影響するため、ここでは設定しない。
	site: "https://bond214.co.jp",
	output: "server",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [rinkuBlocks()],
			// GitHub login for the admin. Needs EMDASH_OAUTH_GITHUB_CLIENT_ID and
			// EMDASH_OAUTH_GITHUB_CLIENT_SECRET on the Worker. An existing user is
			// matched by the GitHub account's verified email address.
			authProviders: [github()],
		}),
	],
	// Japanese faces (Noto Sans JP / Zen Maru Gothic) are loaded from Google
	// Fonts in Base.astro: their CJK unicode-range slices are served by Google.
	fonts: [
		{
			provider: fontProviders.google(),
			name: "JetBrains Mono",
			cssVariable: "--font-mono",
			weights: [400, 500],
			fallbacks: ["monospace"],
		},
	],
	devToolbar: { enabled: false },
});
