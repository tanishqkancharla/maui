import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textStyles,
	textWeightStyleMap,
} from "../styles/presets"
import { proseStep, type TextSize } from "../styles/typographyScale"
import { colors } from "../tokens/tokens.stylex"
import { cls } from "../utils/cls"
import { useProseSize } from "./Prose"

type TypographyProps<T extends keyof React.JSX.IntrinsicElements> = Omit<
	React.ComponentPropsWithoutRef<T>,
	"className" | "style"
> & {
	style?: StyleXStyles
}

type SizedTypographyProps<T extends keyof React.JSX.IntrinsicElements> =
	TypographyProps<T> & {
		size?: TextSize
	}

// Typography components carry no margin and no reading measure. Element margin
// resets live in `@layer maui.reset` (`theme.css`), and container rhythm lives
// in `@layer maui.prose` (`prose.css`), so StyleX `style` margins always win.
//
// All typography components draw from the single `text` scale (`2xs`–`3xl`).
// Outside `<Prose>`, the base step is `"md"` (matching `<Prose size="md">`).
// Inside `<Prose size="sm" | "md" | "lg">`, elements shift with that base step
// unless an explicit `size` prop overrides it.

const styles = stylex.create({
	blockquoteFrame: {
		borderLeftWidth: 2,
		borderLeftStyle: "solid",
		borderLeftColor: colors.accent10,
		paddingLeft: 12,
		fontStyle: "italic",
		// Correct browser horizontal margin on <blockquote> without touching
		// vertical rhythm from `@layer maui.prose`.
		marginInlineStart: 0,
		marginInlineEnd: 0,
	},
	ulMarker: {
		listStyleType: "disc",
	},
	olMarker: {
		listStyleType: "decimal",
	},
	li: {
		"::marker": {
			color: colors.gray11,
		},
	},
	appLink: {
		fontFamily: "inherit",
		fontSize: "inherit",
		lineHeight: "inherit",
		fontWeight: "inherit",
		color: colors.gray12,
	},
	proseLink: {
		textDecoration: "underline",
	},
})

const listPaddingStyles = stylex.create({
	sm: { paddingInlineStart: 20 },
	md: { paddingInlineStart: 22 },
	lg: { paddingInlineStart: 24 },
})

export const labelStyles = {
	root: textStyles.label,
} as const

export function H1({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"h1">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 3)

	return (
		<h1
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[700],
				textColorStyleMap.highContrast,
				style,
			)}
		>
			{children}
		</h1>
	)
}

export function H2({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"h2">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 2)

	return (
		<h2
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[700],
				textColorStyleMap.highContrast,
				style,
			)}
		>
			{children}
		</h2>
	)
}

export function H3({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"h3">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 1)

	return (
		<h3
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[600],
				textColorStyleMap.highContrast,
				style,
			)}
		>
			{children}
		</h3>
	)
}

export function H4({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"h4">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 0)

	return (
		<h4
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[600],
				textColorStyleMap.highContrast,
				style,
			)}
		>
			{children}
		</h4>
	)
}

export function P({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"p">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 0)

	return (
		<p
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[400],
				textColorStyleMap.highContrast,
				style,
			)}
		>
			{children}
		</p>
	)
}

export function Label({ style, children, ...props }: TypographyProps<"label">) {
	return (
		<label {...props} {...stylex.props(textStyles.label, style)}>
			{children}
		</label>
	)
}

export function Blockquote({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"blockquote">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 0)

	return (
		<blockquote
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[500],
				textColorStyleMap.lowContrast,
				styles.blockquoteFrame,
				style,
			)}
		>
			{children}
		</blockquote>
	)
}

export function Ul({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"ul">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 0)
	const sx = stylex.props(
		textSansStyles.root,
		textSizeStyleMap[size],
		textWeightStyleMap[400],
		textColorStyleMap.highContrast,
		listPaddingStyles[base],
		styles.ulMarker,
		style,
	)

	return (
		<ul
			{...props}
			data-prose-size={base}
			className={cls("maui-list", sx.className)}
			style={sx.style}
		>
			{children}
		</ul>
	)
}

export function Ol({
	size: sizeProp,
	children,
	style,
	...props
}: SizedTypographyProps<"ol">) {
	const base = useProseSize() ?? "md"
	const size = sizeProp ?? proseStep(base, 0)
	const sx = stylex.props(
		textSansStyles.root,
		textSizeStyleMap[size],
		textWeightStyleMap[400],
		textColorStyleMap.highContrast,
		listPaddingStyles[base],
		styles.olMarker,
		style,
	)

	return (
		<ol
			{...props}
			data-prose-size={base}
			className={cls("maui-list", sx.className)}
			style={sx.style}
		>
			{children}
		</ol>
	)
}

export function Li({ children, style, ...props }: TypographyProps<"li">) {
	return (
		<li {...props} {...stylex.props(styles.li, style)}>
			{children}
		</li>
	)
}

export function Link({
	children,
	href,
	style,
	...props
}: TypographyProps<"a"> & {
	href: string
}) {
	const proseSize = useProseSize()

	return (
		<a
			{...props}
			href={href}
			{...stylex.props(
				styles.appLink,
				proseSize !== null && styles.proseLink,
				style,
			)}
		>
			{children}
		</a>
	)
}
