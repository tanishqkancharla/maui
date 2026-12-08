/// <reference path="../css-modules.d.ts" />
import "../styles/prose.css"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { useEffect, useState } from "react"
import {
	highlightCode,
	highlightCodeSync,
	isSupportedCodeLang,
} from "../utils/shiki"
import { colors, fonts, fontSize, shadows } from "../tokens/tokens.stylex"
import { useTheme } from "../theme/ThemeContext"
import { cls } from "../utils/cls"

const styles = stylex.create({
	root: {
		fontFamily: fonts.mono,
		fontSize: fontSize.xs,
		fontWeight: 400,
		fontVariantNumeric: "tabular-nums",
		fontFeatureSettings: '"ss05" 1',
		tabSize: 2,
		boxShadow: shadows.subtle,
		backgroundColor: colors.bgApp,
		borderRadius: 6,
		color: colors.gray12,
		lineHeight: 1.6,
		overflowX: "auto",
		paddingTop: 12,
		paddingRight: 12,
		paddingBottom: 12,
		paddingLeft: 12,
	},
	code: {
		fontFamily: "inherit",
		fontSize: "inherit",
		fontWeight: "inherit",
		lineHeight: "inherit",
	},
})

/** Static StyleX styles for `CodeBlock`. Pass to `stylex.props(...)`. */
export const codeBlockStyles = {
	root: styles.root,
	code: styles.code,
} as const

export type CodeBlockProps = {
	children: string
	lang: string
	style?: StyleXStyles
}

export function CodeBlock(props: CodeBlockProps) {
	const { resolvedTheme } = useTheme()
	const [html, setHtml] = useState<string | null>(() =>
		highlightCodeSync(props.children, props.lang, resolvedTheme),
	)

	useEffect(() => {
		if (!isSupportedCodeLang(props.lang)) {
			setHtml(null)
			return
		}

		const sync = highlightCodeSync(props.children, props.lang, resolvedTheme)
		if (sync !== null) {
			setHtml(sync)
			return
		}

		let cancelled = false

		highlightCode(props.children, props.lang, resolvedTheme).then((result) => {
			if (!cancelled) {
				setHtml(result)
			}
		})

		return () => {
			cancelled = true
		}
	}, [props.children, props.lang, resolvedTheme])

	const rootSx = stylex.props(styles.root, props.style)

	if (!html) {
		return (
			<pre {...rootSx}>
				<code {...stylex.props(styles.code)}>{props.children}</code>
			</pre>
		)
	}

	return (
		<div
			className={cls("maui-code-block", rootSx.className)}
			style={rootSx.style}
			dangerouslySetInnerHTML={{ __html: html }}
		/>
	)
}
