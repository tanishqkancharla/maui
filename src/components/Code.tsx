import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	space,
} from "../tokens/tokens.stylex"

export type CodeProps = Omit<
	React.HTMLAttributes<HTMLElement>,
	"className" | "style"
> & {
	style?: StyleXStyles
}

export type KbdVariant = "default" | "quiet"

export type KbdProps = Omit<
	React.HTMLAttributes<HTMLElement>,
	"className" | "style"
> & {
	variant?: KbdVariant
	style?: StyleXStyles
}

/** Static StyleX preset for an inline `<code>` element. */
export const codeStyles = stylex.create({
	root: {
		fontFamily: fonts.mono,
		fontVariantNumeric: "tabular-nums",
		fontFeatureSettings: '"ss05" 1',
		tabSize: 2,
		borderRadius: radius.sm,
		paddingInline: space.s2,
		paddingBlock: space.s1,
		backgroundColor: colors.gray3,
		color: colors.gray12,
		display: "inline",
		boxDecorationBreak: "slice",
		fontSize: "0.875em",
		whiteSpace: "normal",
		overflowWrap: "anywhere",
	},
})

/** Static StyleX presets for an inline `<kbd>` keycap. */
export const kbdStyles = stylex.create({
	root: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
		borderRadius: radius.sm,
		backgroundColor: colors.gray3,
		boxDecorationBreak: "clone",
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		paddingInline: 3,
		paddingBlock: 0,
		whiteSpace: "nowrap",
	},
	quiet: {
		backgroundColor: "transparent",
	},
})

export function Code({ style, children, ...props }: CodeProps) {
	return (
		<code {...props} {...stylex.props(codeStyles.root, style)}>
			{children}
		</code>
	)
}

export function Kbd({
	style,
	children,
	variant = "default",
	...props
}: KbdProps) {
	return (
		<kbd
			{...props}
			{...stylex.props(
				kbdStyles.root,
				variant === "quiet" && kbdStyles.quiet,
				style,
			)}
		>
			{children}
		</kbd>
	)
}
