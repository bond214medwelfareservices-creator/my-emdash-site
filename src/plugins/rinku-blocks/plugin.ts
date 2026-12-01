import { definePlugin } from "emdash";
import { RINKU_BLOCKS } from "./blocks";

export function createPlugin() {
	return definePlugin({
		id: "rinku-blocks",
		displayName: "りんくの装飾",
		version: "1.0.0",
		admin: { portableTextBlocks: RINKU_BLOCKS },
	});
}

export default createPlugin;
