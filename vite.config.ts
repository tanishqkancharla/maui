import { fileURLToPath } from "node:url"
import { previewFrameAncestors } from "product-doc/preview"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import stylex from "@stylexjs/unplugin"

/**
 * Allows Productdoc's `PreviewRoute` to handshake with `productdoc.dev` and
 * Amp orb portal origins during local/orb development.
 */
function productDocPortalOriginPlugin(): Plugin {
	return {
		name: "product-doc-portal-origin",
		apply: "serve",
		transformIndexHtml() {
			// Vite 8 bundledDev splits shared React chunks across multi-entry
			// HTML builds (index.html + previews.html), causing shared chunks to
			// evaluate before the entry's inline React Refresh preamble.
			return [
				{
					tag: "script",
					injectTo: "head-prepend",
					children:
						"window.$RefreshReg$ = window.$RefreshReg$ || function() {}; window.$RefreshSig$ = window.$RefreshSig$ || function() { return function(t) { return t; }; };",
				},
			]
		},
		transform(code, id) {
			if (!id.endsWith("/product-doc/lib/preview/protocol.js")) return null
			return code.replace(
				'if (origin === "https://www.diffmap.dev")',
				'if (origin === "https://www.diffmap.dev" || origin === "https://www.productdoc.dev" || /^https:\\/\\/[^/]+\\.onamp\\.dev$/.test(origin))',
			)
		},
	}
}

export default defineConfig(({ command, mode }) => {
	const deferredDevPages = fileURLToPath(
		new URL("./src/pages/GalleryDeferredPages.dev.tsx", import.meta.url),
	)
	const deferHeavyPages = command === "serve" || mode === "review"
	const includePreviews = process.env.VERCEL_ENV !== "production"
	const stylexPlugin = stylex.vite({
		useCSSLayers: {
			before: ["maui.reset", "maui.prose"],
			prefix: "stylex",
		},
	})

	if (mode === "one") {
		return {
			root: "src",
			plugins: [stylexPlugin, react()],
			build: {
				outDir: "../dist",
				emptyOutDir: false,
				copyPublicDir: false,
				lib: {
					entry: { one: "maui.ts", "one.native": "one.native.tsx" },
					formats: ["es"],
					cssFileName: "one",
				},
				rolldownOptions: {
					// Resolve React Aria's RSC client-only marker here. One otherwise
					// rejects it even in a conventional React DOM SSR build.
					external: /^(react|react-dom|react-aria|react-stately|motion|@stylexjs\/stylex|shiki|beautiful-mermaid|tuple-database)(\/|$)/,
				},
			},
		}
	}

	return {
		root: "src",
		plugins: [
			stylexPlugin,
			react({}),
			productDocPortalOriginPlugin(),
		],
		resolve: {
			alias:
				deferHeavyPages
					? [
							{
								find: /^\.\/GalleryDeferredPages$/,
								replacement: deferredDevPages,
							},
							{
								find: /^\.\/pages\/GalleryDeferredPages$/,
								replacement: deferredDevPages,
							},
						]
					: [],
		},
		// Bundle the gallery's large module graph for high-latency orb previews.
		// This affects development only; production build options stay unchanged.
		experimental: {
			bundledDev: !process.env.VITEST,
		},
		optimizeDeps: {
			exclude: ["product-doc"],
			include: [
				"@storybook/react",
				"storybook/test",
				"react-aria-components",
				"motion/react",
			],
		},
		server: {
			host: "127.0.0.1",
			port: 5173,
			strictPort: true,
			allowedHosts: true,
			headers: {
				"Content-Security-Policy": `${previewFrameAncestors} https://www.productdoc.dev https://*.onamp.dev`,
			},
			watch: {
				// The native fsevents watcher silently misses file changes in this
				// environment, breaking HMR. Polling is reliable.
				usePolling: true,
				interval: 150,
			},
		},
		build: {
			// Website/gallery output — separate entry from the library package `dist/`.
			outDir: "../website",
			emptyOutDir: true,
			rollupOptions: {
				input: {
					index: fileURLToPath(new URL("./src/index.html", import.meta.url)),
					...(includePreviews
						? {
								previews: fileURLToPath(
									new URL("./src/previews.html", import.meta.url),
								),
							}
						: {}),
				},
			},
		},
	}
})
