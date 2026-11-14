// The same font weights BaseLayout.astro imports, then the global styles (which carry the theme
// tokens), so stories render on the exact ground the site gives components.
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/500.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "@fontsource/noto-sans-mono/400.css";
import "@fontsource/noto-sans-mono/700.css";
import "@/styles/global.scss";

import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
	decorators: [
		// Stamps data-theme on <html>, the same attribute public/scripts/theme-handler.js sets.
		withThemeByDataAttribute({
			themes: {
				light: "light",
				dark: "dark"
			},
			defaultTheme: "light",
			attributeName: "data-theme"
		})
	],
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i
			}
		}
	},
	tags: ["autodocs"]
};

export default preview;
