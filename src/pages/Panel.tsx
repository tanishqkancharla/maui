/** Gallery-only preview frame. Not a `"maui"` package component. */
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import { colors, radius, space } from "../tokens/tokens.stylex"

type PanelProps = Omit<
	React.ComponentPropsWithoutRef<"div">,
	"className" | "style"
> & {
	style?: StyleXStyles
}

const styles = stylex.create({
	panel: {
		paddingTop: space.s16,
		paddingRight: space.s16,
		paddingBottom: space.s16,
		paddingLeft: space.s16,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.xl,
		backgroundColor: colors.gray1,
		backgroundImage: `radial-gradient(${colors.grayA3} 1px, transparent 1px)`,
		backgroundSize: "12px 12px",
	},
})

export function Panel({ style, children, ...props }: PanelProps) {
	return (
		<div {...props} {...stylex.props(styles.panel, style)}>
			{children}
		</div>
	)
}
