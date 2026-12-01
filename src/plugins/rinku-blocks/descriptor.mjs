import { fileURLToPath } from "node:url";

/**
 * りんくの装飾ブロック（サイト内のプラグイン）。astro.config.mjs で読み込む。
 * 管理画面の「/」メニューに装飾を出し、サイトでは ./astro/ の部品で描画する。
 */
export function rinkuBlocks() {
	return {
		id: "rinku-blocks",
		displayName: "りんくの装飾",
		version: "1.0.0",
		format: "native",
		entrypoint: fileURLToPath(new URL("./plugin.ts", import.meta.url)),
		componentsEntry: fileURLToPath(new URL("./astro/index.ts", import.meta.url)),
	};
}
