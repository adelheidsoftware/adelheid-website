import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import svgr from "vite-plugin-svgr";

// https://astro.build/config
export default defineConfig({
	site: "https://adelheid.org",
	trailingSlash: "never",
	scopedStyleStrategy: "attribute",
	redirects: {
		"/assets/images/icons/favicons/favicon.png": {
			status: 301,
			destination: "/favicon.png"
		},
		"/blog/1": {
			status: 301,
			destination: "/blog"
		},
		"/privacy-policy": {
			status: 301,
			destination: "/privacy"
		},
		"/software": {
			status: 301,
			destination: "/projects"
		}
	},
	build: {
		format: "file"
	},

	// Vite configuration
	vite: {
		plugins: [
			// Only `*.svg?react` imports become React components; plain `.svg` imports stay Astro's.
			svgr({
				svgrOptions: {
					// Add props to SVG element
					svgProps: {
						role: "img"
					},
					// Enable ref forwarding
					ref: true,
					// Use named export
					exportType: "named"
				}
			})
		],
		css: {
			preprocessorOptions: {
				scss: {
					// Allow imports like @use 'ui/tokens' from anywhere
					loadPaths: ["./src/lib"]
				}
			}
		},
		resolve: {
			alias: {
				"@": "/src"
			}
		}
	},

	integrations: [
		// The React Compiler runs in Oxc (oxc-transform-react) on the client build; the server
		// render is not compiled.
		react({ compiler: true }),
		sitemap({
			// Old post URLs that only redirect to /blog (see src/pages/posts/[...slug].astro)
			filter: (page) => !new URL(page).pathname.startsWith("/posts/")
		})
	]
});
