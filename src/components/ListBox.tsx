import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import {
	ListBox as AriaListBox,
	ListBoxItem as AriaListBoxItem,
	type ListBoxItemProps as AriaListBoxItemProps,
	type ListBoxProps as AriaListBoxProps,
} from "react-aria-components"
import { textSansStyles, textSizeStyleMap } from "../styles/presets"
import { colors, controlSize, space } from "../tokens/tokens.stylex"

const styles = stylex.create({
	root: {
		backgroundColor: colors.bgElement,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		listStyleType: "none",
		display: "flex",
		flexDirection: "column",
		gap: 1,
		maxHeight: "inherit",
		overflowY: "auto",
		outline: "none",
	},
	item: {
		paddingInline: space.s4,
		paddingBlock: space.s2,
		color: colors.gray12,
		fontWeight: 400,
		position: "relative",
		minHeight: controlSize.minTarget,
		alignContent: "center",
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		outline: "none",
		cursor: "default",
		userSelect: "none",
	},
	itemInteractive: {
		backgroundColor: colors.bgElementHover,
	},
	itemSelected: {
		color: colors.accent11,
		fontWeight: 500,
		"::after": {
			content: '"✓"',
			position: "absolute",
			right: 8,
			color: colors.accent9,
			fontWeight: 500,
		},
	},
	itemSelectedInteractive: {
		color: colors.accent12,
	},
	itemDisabled: {
		color: colors.gray8,
	},
})

/** Static StyleX styles for `ListBox` and `ListBoxItem`. Pass to `stylex.props(...)`. */
export const listBoxStyles = {
	root: styles.root,
	item: [textSansStyles.root, textSizeStyleMap.sm, styles.item] as const,
	itemInteractive: styles.itemInteractive,
	itemSelected: styles.itemSelected,
	itemSelectedInteractive: styles.itemSelectedInteractive,
	itemDisabled: styles.itemDisabled,
} as const

export interface ListBoxProps<T>
	extends Omit<AriaListBoxProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function ListBox<T>({ style, ...props }: ListBoxProps<T>) {
	const sx = stylex.props(styles.root, style)

	return <AriaListBox {...props} className={sx.className ?? ""} style={sx.style} />
}

export interface ListBoxItemProps<T = object>
	extends Omit<AriaListBoxItemProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function ListBoxItem<T extends object = object>({
	style,
	...props
}: ListBoxItemProps<T>) {
	const textValue =
		props.textValue ??
		(typeof props.children === "string" ? props.children : undefined)

	const compile = (state: {
		isHovered: boolean
		isFocused: boolean
		isSelected: boolean
		isDisabled: boolean
	}) => {
		const isActive = state.isHovered || state.isFocused
		return stylex.props(
			textSansStyles.root,
			textSizeStyleMap.sm,
			styles.item,
			isActive && !state.isDisabled && styles.itemInteractive,
			state.isSelected && styles.itemSelected,
			state.isSelected &&
				isActive &&
				!state.isDisabled &&
				styles.itemSelectedInteractive,
			state.isDisabled && styles.itemDisabled,
			style,
		)
	}

	return (
		<AriaListBoxItem
			{...props}
			textValue={textValue}
			className={(s) => compile(s).className ?? ""}
			style={(s) => compile(s).style ?? {}}
		/>
	)
}
