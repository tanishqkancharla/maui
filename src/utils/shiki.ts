import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import type { HighlighterCore } from "shiki"
import type { ResolvedTheme } from "../theme/ThemeContext"
import { mauiShikiThemeDark, mauiShikiThemeLight } from "./mauiShikiTheme"

/** Canonical Shiki language ids loaded into the highlighter. */
export const supportedCodeLangs = [
	"typescript",
	"javascript",
	"tsx",
	"css",
	"json",
	"bash",
] as const

export type SupportedCodeLang = (typeof supportedCodeLangs)[number]

/** Common fence aliases → loaded Shiki language. */
const codeLangAliases: Record<string, SupportedCodeLang> = {
	ts: "typescript",
	tsx: "tsx",
	js: "javascript",
	javascript: "javascript",
	typescript: "typescript",
	css: "css",
	json: "json",
	bash: "bash",
	sh: "bash",
	shell: "bash",
}

let highlighterPromise: Promise<HighlighterCore> | null = null
let highlighterInstance: HighlighterCore | null = null
const highlightHtmlCache = new Map<string, string>()

function getHighlighter() {
	if (!highlighterPromise) {
		highlighterPromise = createHighlighterCore({
			themes: [mauiShikiThemeDark, mauiShikiThemeLight],
			langs: [
				import("@shikijs/langs/typescript"),
				import("@shikijs/langs/javascript"),
				import("@shikijs/langs/tsx"),
				import("@shikijs/langs/css"),
				import("@shikijs/langs/json"),
				import("@shikijs/langs/bash"),
			],
			engine: createJavaScriptRegexEngine(),
		}).then((instance) => {
			highlighterInstance = instance
			return instance
		})
	}

	return highlighterPromise
}

export function preloadCodeHighlighter() {
	void getHighlighter()
}

export function resolveCodeLang(lang: string): SupportedCodeLang | null {
	return codeLangAliases[lang.toLowerCase()] ?? null
}

export function isSupportedCodeLang(lang: string): boolean {
	return resolveCodeLang(lang) !== null
}

function renderWithHighlighter(
	highlighter: HighlighterCore,
	code: string,
	resolved: SupportedCodeLang,
	theme: ResolvedTheme,
) {
	const trimmed = code.trimEnd()
	const cacheKey = `${theme}\0${resolved}\0${trimmed}`
	const cached = highlightHtmlCache.get(cacheKey)
	if (cached !== undefined) return cached

	const html = highlighter.codeToHtml(trimmed, {
		lang: resolved,
		theme: `maui-${theme}`,
		transformers: [
			{
				pre(node) {
					node.properties.class = "shiki maui-shiki"
					node.properties.style =
						"background-color: transparent; margin: 0; padding: 0; font-family: inherit;"
				},
			},
		],
	})
	highlightHtmlCache.set(cacheKey, html)
	return html
}

/**
 * Synchronously highlights `code` if Shiki has already initialized; returns
 * `null` before initialization so callers can fall back to `highlightCode`.
 */
export function highlightCodeSync(
	code: string,
	lang: string,
	theme: ResolvedTheme,
): string | null {
	const resolved = resolveCodeLang(lang)
	if (!resolved || !highlighterInstance) return null
	return renderWithHighlighter(highlighterInstance, code, resolved, theme)
}

export async function highlightCode(
	code: string,
	lang: string,
	theme: ResolvedTheme,
) {
	const resolved = resolveCodeLang(lang)
	if (!resolved) {
		throw new Error(`Unsupported code language: ${lang}`)
	}

	const highlighter = await getHighlighter()
	return renderWithHighlighter(highlighter, code, resolved, theme)
}
