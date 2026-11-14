import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import svgr from "vite-plugin-svgr";

// Storybook builds with its own Vite config, so the pieces of astro.config.mjs the components
// rely on are mirrored here: the svgr plugin (same options), the `ui/...` SCSS loadPath, and
// the `@/` alias. Keep the three in sync with astro.config.mjs.
const config: StorybookConfig = {
	stories: ["../src/**/*.stories.tsx"],
	addons: ["@storybook/addon-docs", "@storybook/addon-themes"],
	framework: {
		name: "@storybook/react-vite",
		options: {}
	},
	staticDirs: ["../public"],
	core: {
		disableTelemetry: true
	},
	async viteFinal(viteConfig) {
		return mergeConfig(viteConfig, {
			plugins: [
				svgr({
					svgrOptions: {
						svgProps: {
							role: "img"
						},
						ref: true,
						exportType: "named"
					}
				})
			],
			css: {
				preprocessorOptions: {
					scss: {
						loadPaths: [fileURLToPath(new URL("../src/lib", import.meta.url))]
					}
				}
			},
			resolve: {
				alias: {
					"@": fileURLToPath(new URL("../src", import.meta.url))
				}
			}
		});
	}
};

export default config;
