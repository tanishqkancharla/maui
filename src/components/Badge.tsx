import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import { colors, radiusStatic } from "../tokens/tokens.stylex"

export type BadgeProps = Omit<
	React.HTMLAttributes<HTMLSpanElement>,
	"className" | "style"
> & {
	style?: StyleXStyles
}

const styles = stylex.create({
	root: {
		borderRadius: radiusStatic.pill,
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		minWidth: 20,
		height: 18,
		paddingInline: 6,
		backgroundColor: colors.grayA3,
		color: colors.gray11,
		fontFamily:
			'"SF Compact", "SF Compact Text", "SF Pro Text", system-ui, sans-serif',
		fontSize: 12,
		fontWeight: 500,
		fontVariantNumeric: "tabular-nums",
		lineHeight: "16px",
		whiteSpace: "nowrap",
	},
})

/** Static StyleX preset for `Badge`. Pass to `stylex.props(...)`. */
export const badgeStyles = { root: styles.root } as const

export function Badge({ style, children, ...props }: BadgeProps) {
	return (
		<span {...props} {...stylex.props(styles.root, style)}>
			{children}
		</span>
	)
}
