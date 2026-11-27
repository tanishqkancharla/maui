import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Markdown, type AnimateOptions } from "@pierre/words/react"
import { createHighlightsPlugin } from "@pierre/words/highlights"
import type { Theme as HighlightsTheme } from "@pierre/highlights"
import "@pierre/words/styles.css"
import { style, useStyles } from "purse-styles"
import { CodeBlock } from "../components/CodeBlock"
import { proseContainerStyle } from "../components/Prose"
import { backgroundColor } from "../tokens/background"
import { borderColor } from "../tokens/borders"
import { colors } from "../tokens/colors"
import { motionStreamDurationMs } from "../tokens/motion"
import { proseHtml, proseStreamingMarkers, type ProseSize } from "../tokens/prose"
import { shadowVars } from "../tokens/shadow"
import { monoFontStyle } from "../tokens/text"
import { mauiSyntaxColors } from "../utils/mauiShikiTheme"
import { preloadCodeHighlighter } from "../utils/shiki"

export type AssistantMessageProps = {
	children: string
	/** When true, `@pierre/words` treats the markdown as actively streaming. */
	isAnimating?: boolean
	/** Token reveal animation (`false` disables fade). */
	animated?: boolean | AnimateOptions
	/** Optional streaming caret shape shown while `isAnimating` is true. */
	caret?: "block" | "circle"
	/** Complete unfinished inline markdown syntax while streaming. */
	parseIncompleteMarkdown?: boolean
	size?: ProseSize
	className?: string
}

function createMauiHighlightsTheme(mode: "dark" | "light"): HighlightsTheme {
	const c = mauiSyntaxColors[mode]
	return {
		id: `maui-${mode}`,
		name: `Maui ${mode}`,
		appearance: mode,
		style: {
			background: "transparent",
			text: c.foreground,
			syntax: {
				comment: { color: c.comment },
				"comment.doc": { color: c.comment },
				string: { color: c.string },
				"string.escape": { color: c.stringBright },
				"string.regex": { color: c.stringBright },
				"string.special": { color: c.stringBright },
				"string.template": { color: c.string },
				number: { color: c.string },
				constant: { color: c.keyword },
				boolean: { color: c.keyword },
				keyword: { color: c.keyword },
				"keyword.operator": { color: c.operator },
				operator: { color: c.operator },
				function: { color: c.function },
				"function.method": { color: c.function },
				"function.builtin": { color: c.function },
				"function.call": { color: c.function },
				type: { color: c.type },
				"type.builtin": { color: c.typeRef },
				constructor: { color: c.typeRef },
				variable: { color: c.foreground },
				"variable.builtin": { color: c.keyword },
				"variable.member": { color: c.foreground },
				"variable.parameter": { color: c.foreground },
				property: { color: c.foreground },
				tag: { color: c.tag },
				"tag.jsx": { color: c.tag },
				"tag.component": { color: c.tag },
				attribute: { color: c.attribute },
				punctuation: { color: c.foregroundMuted },
				"punctuation.bracket": { color: c.accent },
				"punctuation.delimiter": { color: c.foregroundMuted },
				"punctuation.special": { color: c.keyword },
			},
		},
	}
}

function escapeHtmlAttr(value: string) {
	return value
		.replace(/&/g, "&amp;")
		.replace(/"/g, "&quot;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/\r/g, "&#13;")
		.replace(/\n/g, "&#10;")
}

const wordsPlugins = {
	code: createHighlightsPlugin({
		themes: {
			dark: createMauiHighlightsTheme("dark"),
			light: createMauiHighlightsTheme("light"),
		},
		defaultColor: "light-dark()",
	}),
	renderers: [
		{
			language: [
				"ts",
				"typescript",
				"tsx",
				"js",
				"javascript",
				"css",
				"json",
				"bash",
				"sh",
				"shell",
				"text",
			],
			frame: false,
			render({
				code,
				language,
				isIncomplete,
			}: {
				code: string
				language: string
				isIncomplete: boolean
			}) {
				// While the fence is open, let `@pierre/words` stream tokens with fade
				// and live Maui syntax colors. Once closed, hand off to Maui `CodeBlock`.
				if (isIncomplete) return null
				const trimmed = code.replace(/\n$/, "")
				return `<div data-maui-code-slot data-lang="${escapeHtmlAttr(language)}" data-code="${escapeHtmlAttr(trimmed)}"></div>`
			},
		},
	],
}

type CodeBlockSlot = {
	el: HTMLElement
	lang: string
	code: string
	gen: number
}

/**
 * Streaming-friendly assistant message. Renders markdown with `@pierre/words`,
 * Maui prose type styles (same reading scale as `Prose`), and Maui `CodeBlock`
 * for fenced code.
 */
export function AssistantMessage({
	children,
	isAnimating = false,
	animated = defaultWordsAnimate,
	caret,
	parseIncompleteMarkdown = true,
	size = "md",
	className,
}: AssistantMessageProps) {
	const rootClassName = useStyles(assistantMessageClass)
	const wordsClassName = useStyles(
		proseHtml(size),
		wordsRootClass,
		isAnimating ? proseStreamingMarkers : undefined,
	)
	const wrapRef = useRef<HTMLDivElement | null>(null)
	const genRef = useRef(0)
	const [codeSlots, setCodeSlots] = useState<CodeBlockSlot[]>([])

	useEffect(() => {
		preloadCodeHighlighter()
	}, [])

	useLayoutEffect(() => {
		const root = wrapRef.current
		if (!root) return
		const els = Array.from(
			root.querySelectorAll<HTMLElement>("[data-maui-code-slot]"),
		)
		setCodeSlots((prev) => {
			if (
				prev.length === els.length &&
				prev.every(
					(slot, i) =>
						slot.el === els[i] &&
						slot.el.childElementCount > 0 &&
						slot.lang === (els[i]!.dataset.lang ?? "text") &&
						slot.code === (els[i]!.dataset.code ?? ""),
				)
			) {
				return prev
			}
			const nextGen = ++genRef.current
			return els.map((el) => ({
				el,
				lang: el.dataset.lang ?? "text",
				code: el.dataset.code ?? "",
				gen: nextGen,
			}))
		})
	}, [children, isAnimating, parseIncompleteMarkdown])

	return (
		<div
			ref={wrapRef}
			className={joinClassNames(rootClassName, className)}
			aria-live={isAnimating ? "polite" : undefined}
			aria-busy={isAnimating || undefined}
		>
			<Markdown
				className={wordsClassName}
				mode="streaming"
				isAnimating={isAnimating}
				animated={animated}
				caret={caret}
				parseIncompleteMarkdown={parseIncompleteMarkdown}
				plugins={wordsPlugins}
				controls={false}
				lineNumbers={false}
			>
				{children}
			</Markdown>
			{codeSlots.map((slot, i) =>
				createPortal(
					<CodeBlock lang={slot.lang}>{slot.code}</CodeBlock>,
					slot.el,
					`${i}-${slot.lang}-${slot.gen}`,
				),
			)}
		</div>
	)
}

const sampleMarkdown = `# Shipping notes

Here's a concise plan for the **AI streaming** pattern:

1. TipTap editor with markdown shortcuts
2. \`@pierre/words\` for incremental assistant markdown
3. Shared prose type styles on both surfaces

> Incomplete fences and emphasis stay readable while tokens arrive.

| Surface | Owner | Notes |
| --- | --- | --- |
| Editor | TipTap | markdown shortcuts |
| Assistant | \`@pierre/words\` | incremental tokens |
| Type | Maui prose | shared reading scale |

\`\`\`ts
function greet(name: string) {
  return \`Hello, \${name}\`
}
\`\`\`
`

/** Static demo of an assistant reply with prose + code. */
export function AssistantMessageDemo() {
	return <AssistantMessage>{sampleMarkdown}</AssistantMessage>
}

/** Snappy token fade-in matching Maui's streaming duration. */
const defaultWordsAnimate: AnimateOptions = {
	animation: "fadeIn",
	duration: motionStreamDurationMs,
}

const assistantMessageClass = style(proseContainerStyle, {
	minWidth: 0,
})

// Reset `@pierre/words/styles.css` layout/typography defaults so Maui `proseHtml`
// and `CodeBlock` stay the single source of truth.
const wordsRootClass = style({
	display: "flex",
	flexDirection: "column",
	whiteSpace: "normal",
	"& > :empty": {
		display: "none",
	},
	"& [data-markdown='p'], & [data-markdown='ul'], & [data-markdown='ol'], & [data-markdown='blockquote'], & [data-markdown='table'], & [data-markdown='h1'], & [data-markdown='h2'], & [data-markdown='h3'], & [data-markdown='h4'], & [data-markdown='h5'], & [data-markdown='h6']":
		{
			marginBlock: 0,
		},
	"& [data-markdown='ul'], & [data-markdown='ol']": {
		listStyle: "none",
	},
	"& [data-markdown='li'] > :is(ul, ol, p)": {
		marginBlock: 0,
	},
	"& [data-markdown='blockquote']": {
		borderLeft: `2px solid ${colors.accent[10]}`,
		paddingLeft: "12px",
		opacity: 1,
	},
	"& [data-markdown='table']": {
		display: "table",
		fontSize: "inherit",
	},
	"& [data-markdown='th'], & [data-markdown='td']": {
		borderTop: "none",
		borderLeft: "none",
		borderRight: "none",
		borderBottom: `1px solid ${borderColor.border}`,
		padding: "6px 9px",
	},
	"& tr:last-child [data-markdown='td']": {
		borderBottom: "none",
	},
	"& :not(pre) > [data-markdown='code']": {
		background: colors.gray[3],
		padding: "0.1em 0.35em",
		borderRadius: "4px",
		whiteSpace: "nowrap",
	},
	// Open streaming code fences mirror Maui's `CodeBlock` shell before handoff.
	"& [data-markdown='code-header']": {
		display: "none",
	},
	"& [data-markdown='code-block']": {
		...monoFontStyle,
		fontSize: "12px",
		fontWeight: 400,
		boxShadow: shadowVars.subtle,
		border: "none",
		borderRadius: "6px",
		backgroundColor: backgroundColor.app,
		color: colors.gray[12],
		lineHeight: 1.6,
		marginBlock: 0,
		overflowX: "auto",
		padding: "12px",
	},
	"& [data-markdown='code-block'] pre": {
		display: "block",
		padding: 0,
		margin: 0,
		font: "inherit",
		lineHeight: "inherit",
		maxHeight: "none",
		overflow: "visible",
	},
	"& [data-markdown='code-block'] pre code": {
		whiteSpace: "pre",
	},
	"& [data-maui-code-slot]": {
		margin: 0,
		minWidth: 0,
	},
})

function joinClassNames(...classNames: Array<string | undefined>) {
	return classNames.filter(Boolean).join(" ")
}
