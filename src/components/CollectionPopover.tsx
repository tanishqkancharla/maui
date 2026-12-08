import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { Popover, type PopoverProps } from "react-aria-components"
import { colors, radius, shadows, space } from "../tokens/tokens.stylex"

const styles = stylex.create({
	root: {
		borderRadius: radius.sm,
		boxShadow: shadows.strong,
		paddingBlock: space.s1,
		minWidth: "var(--trigger-width)",
		maxHeight: 280,
		overflow: "hidden",
		backgroundColor: colors.bgElement,
	},
})

/** Static StyleX styles for `CollectionPopover`. Pass to `stylex.props(...)`. */
export const collectionPopoverStyles = { root: styles.root } as const

export interface CollectionPopoverProps
	extends Omit<PopoverProps, "className" | "style"> {
	style?: StyleXStyles
}

export function CollectionPopover({
	placement = "bottom start",
	offset = 6,
	style,
	...props
}: CollectionPopoverProps) {
	const sx = stylex.props(styles.root, style)

	return (
		<Popover
			{...props}
			className={sx.className ?? ""}
			style={sx.style}
			placement={placement}
			offset={offset}
		/>
	)
}
