#!/usr/bin/env node
/**
 * Pack-and-inspect publish smoke test of the real npm tarball:
 * required files, case-sensitive relative imports, package.json
 * exports, no prepare-on-install, fresh consumer resolve/esbuild.
 * No product or public-API assertions — the maui.ts barrel is the
 * public API. Do not denylist components or unpublished files here.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const requiredTarballPaths = [
	"package/package.json",
	"package/dist/maui.js",
	"package/dist/maui.d.ts",
	"package/dist/one.js",
	"package/dist/one.native.js",
	"package/dist/one.native.d.ts",
	"package/dist/one.css",
	"package/dist/MauiProvider.js",
	"package/dist/MauiProvider.d.ts",
	"package/dist/styles/theme.css",
	"package/dist/styles/prose.css",
	"package/dist/styles/presets.js",
	"package/dist/styles/presets.d.ts",
	"package/dist/tokens/tokens.stylex.js",
	"package/dist/tokens/tokens.stylex.d.ts",
	"package/dist/theme/themes.js",
	"package/dist/theme/themes.d.ts",
	"package/dist/components/Avatar.js",
	"package/dist/components/Button.js",
	"package/dist/icons/index.js",
	"package/dist/icons/index.d.ts",
	"package/src/maui.ts",
	"package/skills/maui/SKILL.md",
	"package/LICENSE",
	"package/NOTICE",
]

const importPattern =
	/(?:from|import)\s+["'](\.[^"']+)["']|import\s*\(\s*["'](\.[^"']+)["']\s*\)/g

function run(command, args, cwd = repoRoot) {
	return execFileSync(command, args, {
		cwd,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
	})
}

function listTarball(tarballPath) {
	const listing = run("tar", ["-tzf", tarballPath])
	return listing.split("\n").filter(Boolean)
}

function assertCaseSensitivePath(extractedRoot, posixPath) {
	const parts = posixPath.split("/").filter(Boolean)
	let current = extractedRoot
	for (const part of parts) {
		const names = readdirSync(current)
		if (!names.includes(part)) {
			const ignoreCase = names.find((name) => name.toLowerCase() === part.toLowerCase())
			throw new Error(
				ignoreCase
					? `Case-sensitive path missing: ${posixPath} (found ${ignoreCase})`
					: `Missing path: ${posixPath}`,
			)
		}
		current = join(current, part)
	}
}

function resolveRelativeImport(fromFile, specifier, extractedRoot) {
	const fromDir = dirname(fromFile)
	const raw = specifier.startsWith("./") || specifier.startsWith("../") ? specifier : null
	if (raw === null) return
	const candidates = [
		raw,
		`${raw}.js`,
		`${raw}.d.ts`,
		`${raw}/index.js`,
		`${raw}/index.d.ts`,
	]
	for (const candidate of candidates) {
		const absolute = resolve(fromDir, candidate)
		if (existsSync(absolute)) {
			const posix = relative(extractedRoot, absolute).split("\\").join("/")
			assertCaseSensitivePath(extractedRoot, posix)
			return
		}
	}
	throw new Error(`Unresolved relative import ${specifier} from ${relative(extractedRoot, fromFile)}`)
}

function verifyRelativeImports(extractedRoot) {
	const distRoot = join(extractedRoot, "package", "dist")
	const queue = [distRoot]
	while (queue.length > 0) {
		const current = queue.pop()
		if (current === undefined) break
		for (const entry of readdirSync(current, { withFileTypes: true })) {
			const path = join(current, entry.name)
			if (entry.isDirectory()) {
				queue.push(path)
				continue
			}
			if (!entry.name.endsWith(".js")) continue
			const source = readFileSync(path, "utf8")
			for (const match of source.matchAll(importPattern)) {
				const specifier = match[1] ?? match[2]
				if (specifier === undefined) continue
				resolveRelativeImport(path, specifier, extractedRoot)
			}
		}
	}
}

function verifyPackageJson(extractedRoot) {
	const pkg = JSON.parse(readFileSync(join(extractedRoot, "package", "package.json"), "utf8"))
	if (pkg.main !== "./dist/maui.js") {
		throw new Error(`package.json main must be ./dist/maui.js, got ${pkg.main}`)
	}
	if (pkg.types !== "./dist/maui.d.ts") {
		throw new Error(`package.json types must be ./dist/maui.d.ts, got ${pkg.types}`)
	}
	if (pkg.exports?.["."]?.import !== "./dist/maui.js") {
		throw new Error("Root export import must resolve to dist/maui.js")
	}
	if (pkg.exports?.["./icons"]?.import !== "./dist/icons/index.js") {
		throw new Error("icons export import must resolve to dist/icons/index.js")
	}
	for (const target of Object.values(pkg.exports)) {
		if (typeof target !== "object") continue
		for (const path of Object.values(target)) {
			assertCaseSensitivePath(extractedRoot, `package/${path.replace(/^\.\//, "")}`)
		}
	}
	if (pkg.scripts?.prepare) {
		throw new Error("Packed package must not run a prepare build on install")
	}
	if (
		!pkg.peerDependencies?.["@stylexjs/stylex"] ||
		!pkg.peerDependencies?.motion ||
		!pkg.peerDependencies?.react ||
		!pkg.peerDependencies?.["react-dom"]
	) {
		throw new Error("@stylexjs/stylex, Motion, React, and react-dom must be peer dependencies")
	}
	const sideEffects = pkg.sideEffects
	if (sideEffects === false) {
		throw new Error("sideEffects: false would allow bundlers to drop MauiProvider CSS/setup")
	}
}

function consumeTarball(tarballPath) {
	const consumerRoot = mkdtempSync(join(tmpdir(), "maui-consumer-"))
	try {
		run("npm", ["init", "-y"], consumerRoot)
		run(
			"npm",
			[
				"install",
				"--ignore-scripts",
				tarballPath,
				"@stylexjs/stylex@0.19.2",
				"motion@13.2.0",
				"react@19.2.7",
				"react-dom@19.2.7",
			],
			consumerRoot,
		)
		const pkgPath = join(
			consumerRoot,
			"node_modules",
			"@tanishqkancharla",
			"maui",
			"package.json",
		)
		if (!existsSync(pkgPath)) {
			throw new Error("Consumer did not install @tanishqkancharla/maui")
		}
		const installed = JSON.parse(readFileSync(pkgPath, "utf8"))
		if (installed.scripts?.prepare) {
			throw new Error("Installed package still has a prepare script")
		}
		const installedRoot = dirname(pkgPath)
		if (!existsSync(join(installedRoot, "dist", "maui.d.ts"))) {
			throw new Error("Installed package is missing dist/maui.d.ts")
		}
		if (!existsSync(join(installedRoot, "dist", "icons", "index.d.ts"))) {
			throw new Error("Installed package is missing dist/icons/index.d.ts")
		}
		const importLog = run(
			"node",
			[
				"--input-type=module",
				"-e",
				`
				const root = await import.meta.resolve("@tanishqkancharla/maui")
				const icons = await import.meta.resolve("@tanishqkancharla/maui/icons")
				const tokens = await import.meta.resolve("@tanishqkancharla/maui/tokens.stylex")
				const themes = await import.meta.resolve("@tanishqkancharla/maui/themes")
				const themeCss = await import.meta.resolve("@tanishqkancharla/maui/theme.css")
				const proseCss = await import.meta.resolve("@tanishqkancharla/maui/prose.css")
				const pkg = await import.meta.resolve("@tanishqkancharla/maui/package.json")
				console.log("resolve_package", pkg)
				console.log("resolve_root", root)
				console.log("resolve_icons", icons)
				console.log("resolve_tokens", tokens)
				console.log("resolve_themes", themes)
				console.log("resolve_theme_css", themeCss)
				console.log("resolve_prose_css", proseCss)
				if (!root.endsWith("/dist/maui.js")) throw new Error("Root did not resolve to dist/maui.js")
				if (!icons.endsWith("/dist/icons/index.js")) throw new Error("Icons did not resolve to dist/icons/index.js")
				if (!tokens.endsWith("/dist/tokens/tokens.stylex.js")) throw new Error("Tokens did not resolve to dist/tokens/tokens.stylex.js")
				if (!themes.endsWith("/dist/theme/themes.js")) throw new Error("Themes did not resolve to dist/theme/themes.js")
				if (!themeCss.endsWith("/dist/styles/theme.css")) throw new Error("Theme CSS did not resolve to dist/styles/theme.css")
				if (!proseCss.endsWith("/dist/styles/prose.css")) throw new Error("Prose CSS did not resolve to dist/styles/prose.css")
				`,
			],
			consumerRoot,
		)
		process.stdout.write(importLog)
		// Neither One runtime runs the StyleX compiler. Importing the packed
		// module directly catches uncompiled styles and browser-only setup.
		for (const condition of ["default", "one-native"]) {
			run("node", [
				`--conditions=${condition}`, "--input-type=module", "-e",
				`
				const entry = "@tanishqkancharla/maui/one"
				if (!import.meta.resolve(entry).endsWith("/dist/${condition === "one-native" ? "one.native" : "one"}.js")) throw new Error("Wrong One entry")
				if (!import.meta.resolve(entry + ".css").endsWith("/dist/one.css")) throw new Error("Wrong One stylesheet")
				await import(entry)
				`,
			], consumerRoot)
		}
		// Halo/Vite resolve extensionless dist imports. Bundle the installed files the same way.
		const bundleOut = join(consumerRoot, "bundle.mjs")
		run(
			join(repoRoot, "node_modules", "esbuild", "bin", "esbuild"),
			[
				join(installedRoot, "dist", "maui.js"),
				"--bundle",
				"--format=esm",
				"--platform=neutral",
				"--packages=external",
				`--outfile=${bundleOut}`,
			],
			consumerRoot,
		)
		const iconsOut = join(consumerRoot, "icons.mjs")
		run(
			join(repoRoot, "node_modules", "esbuild", "bin", "esbuild"),
			[
				join(installedRoot, "dist", "icons", "index.js"),
				"--bundle",
				"--format=esm",
				"--platform=neutral",
				"--packages=external",
				`--outfile=${iconsOut}`,
			],
			consumerRoot,
		)
		if (!existsSync(bundleOut) || !existsSync(iconsOut)) {
			throw new Error("esbuild did not emit consumer bundles for root and icons")
		}

		// Resolve real dependencies, not just relative imports. In particular, the
		// root entry must work without installing any optional peers.
		const optionalPeerNames = Object.entries(installed.peerDependenciesMeta ?? {})
			.filter(([, meta]) => meta.optional)
			.map(([name]) => name)
		for (const name of optionalPeerNames) {
			if (existsSync(join(consumerRoot, "node_modules", name))) {
				throw new Error(`Optional peer ${name} was pulled into the base installation`)
			}
		}
		const bundleEntry = (entry, name) => run(
			join(repoRoot, "node_modules", "esbuild", "bin", "esbuild"),
			[
				join(installedRoot, entry),
				"--bundle",
				"--format=esm",
				"--platform=browser",
				"--loader:.woff2=file",
				"--loader:.woff=file",
				`--outfile=${join(consumerRoot, `${name}.js`)}`,
			],
			consumerRoot,
		)
		bundleEntry(installed.exports["."].import, "root-without-optional-peers")
		console.log("Root bundled with real dependencies before optional peer installation.")

		const optionalPeers = optionalPeerNames
			.map((name) => `${name}@${installed.peerDependencies[name]}`)
		if (optionalPeers.length > 0) {
			run("npm", ["install", "--ignore-scripts", ...optionalPeers], consumerRoot)
		}
		for (const [name, target] of Object.entries(installed.exports)) {
			if (typeof target !== "object" || !target.import) continue
			bundleEntry(target.import, `entry-${name.replace(/\W/g, "_")}`)
		}
		console.log("All compiled entry points bundled with optional peers installed.")

		// Verify a real Vite 8 + @stylexjs/unplugin consumer build compiles Maui's
		// StyleX tokens, themes, and components into layered CSS.
		writeFileSync(
			join(consumerRoot, "index.html"),
			`<!doctype html><html><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>`,
		)
		writeFileSync(
			join(consumerRoot, "main.tsx"),
			`import "@tanishqkancharla/maui/theme.css"
import * as stylex from "@stylexjs/stylex"
import { createRoot } from "react-dom/client"
import { Button, Flex, MauiProvider, Text } from "@tanishqkancharla/maui"
import { colors, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	shell: {
		paddingInline: space.s8,
		backgroundColor: colors.bgApp,
	},
	cta: {
		marginTop: space.s4,
	},
})

createRoot(document.getElementById("root")!).render(
	<MauiProvider>
		<div {...stylex.props(styles.shell)}>
			<Flex column gap={4}>
				<Text>StyleX consumer smoke check</Text>
				<Button variant="primary" style={styles.cta}>Save</Button>
			</Flex>
		</div>
	</MauiProvider>,
)
`,
		)
		const viteConfig = `import { createRequire } from "node:module"
const req = createRequire(${JSON.stringify(join(repoRoot, "package.json"))})
const { defineConfig } = await import(${JSON.stringify(join(repoRoot, "node_modules", "vite", "dist", "node", "index.js"))})
const { default: react } = await import(${JSON.stringify(join(repoRoot, "node_modules", "@vitejs", "plugin-react", "dist", "index.js"))})
const stylexMod = req("@stylexjs/unplugin")
const stylex = stylexMod.default ?? stylexMod

export default defineConfig({
	root: ${JSON.stringify(consumerRoot)},
	plugins: [
		stylex.vite({
			useCSSLayers: { before: ["maui.reset", "maui.prose"], prefix: "stylex" },
			externalPackages: ["@tanishqkancharla/maui"],
		}),
		react(),
	],
	build: { outDir: "dist-vite", emptyOutDir: true },
})
`
		writeFileSync(join(consumerRoot, "vite.config.mjs"), viteConfig)
		run(
			join(repoRoot, "node_modules", ".bin", "vite"),
			["build", "--config", join(consumerRoot, "vite.config.mjs")],
			consumerRoot,
		)
		const assetsDir = join(consumerRoot, "dist-vite", "assets")
		const cssFiles = readdirSync(assetsDir).filter((f) => f.endsWith(".css"))
		if (cssFiles.length === 0) {
			throw new Error("StyleX consumer Vite build emitted no CSS asset")
		}
		const emittedCss = cssFiles
			.map((f) => readFileSync(join(assetsDir, f), "utf8"))
			.join("\n")
		if (!emittedCss.includes("@layer maui.reset")) {
			throw new Error("Consumer CSS is missing @layer maui.reset from theme.css")
		}
		if (!emittedCss.includes("@layer stylex")) {
			throw new Error("Consumer CSS is missing @layer stylex compiled rules")
		}
		if (!emittedCss.includes("--maui-bg-app")) {
			throw new Error("Consumer CSS is missing --maui-bg-app token variable")
		}
		console.log(`StyleX consumer Vite build emitted ${cssFiles.length} CSS asset(s) with layered StyleX rules.`)
	} finally {
		rmSync(consumerRoot, { recursive: true, force: true })
	}
}

function main() {
	if (!existsSync(join(repoRoot, "dist", "maui.js"))) {
		console.log("Building library…")
		run("npm", ["run", "build:lib"])
	}

	console.log("Packing…")
	const packOutput = run("npm", ["pack", "--pack-destination", repoRoot])
	const tarballName = packOutput.trim().split("\n").at(-1)
	if (tarballName === undefined || !tarballName.endsWith(".tgz")) {
		throw new Error(`npm pack did not print a tarball name: ${packOutput}`)
	}
	const tarballPath = join(repoRoot, tarballName)
	const listing = listTarball(tarballPath)
	const listingSet = new Set(listing)

	for (const required of requiredTarballPaths) {
		if (!listingSet.has(required)) {
			throw new Error(`Tarball is missing ${required}`)
		}
	}
	if (listing.some((path) => path === "package/dist" && !listingSet.has("package/dist/maui.js"))) {
		throw new Error("Tarball dist/ is incomplete")
	}

	const extractedRoot = mkdtempSync(join(tmpdir(), "maui-tarball-"))
	try {
		run("tar", ["-xzf", tarballPath, "-C", extractedRoot])
		for (const required of requiredTarballPaths) {
			assertCaseSensitivePath(extractedRoot, required)
		}
		verifyPackageJson(extractedRoot)
		verifyRelativeImports(extractedRoot)
		console.log("Tarball files and relative imports are complete.")
		consumeTarball(tarballPath)
		console.log("Fresh consumer resolved root and icons from the tarball.")
	} finally {
		rmSync(extractedRoot, { recursive: true, force: true })
	}

	console.log(`Verified ${tarballName}`)
}

try {
	main()
} catch (error) {
	const message = error instanceof Error ? error.message : String(error)
	const stderr = error && typeof error === "object" && "stderr" in error ? error.stderr : ""
	console.error(message)
	if (stderr) console.error(String(stderr))
	process.exit(1)
}
