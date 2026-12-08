import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { Children, type ReactElement } from "react"
import {
	Menu as AriaMenu,
	MenuItem as AriaMenuItem,
	MenuTrigger as AriaMenuTrigger,
	type MenuItemProps as AriaMenuItemProps,
	type MenuProps as AriaMenuProps,
	type MenuTriggerProps as AriaMenuTriggerProps,
	type PopoverProps,
} from "react-aria-components"
import { CollectionPopover } from "./CollectionPopover"
import { listBoxStyles } from "./ListBox"

const styles = stylex.create({
	root: {
		minWidth: 140,
	},
	itemSubmenu: {
		paddingRight: 28,
	},
})

export interface MenuTriggerProps extends AriaMenuTriggerProps {
	children: [ReactElement, ReactElement]
	placement?: PopoverProps["placement"]
}

export function MenuTrigger({
	children,
	placement = "bottom start",
	...props
}: MenuTriggerProps) {
	const [trigger, menu] = Children.toArray(children) as [
		ReactElement,
		ReactElement,
	]

	return (
		<AriaMenuTrigger {...props}>
			{trigger}
			<CollectionPopover placement={placement}>{menu}</CollectionPopover>
		</AriaMenuTrigger>
	)
}

/** Static StyleX styles for `Menu` and `MenuItem`. Pass to `stylex.props(...)`. */
export const menuStyles = {
	root: [listBoxStyles.root, styles.root] as const,
	item: listBoxStyles.item,
	itemInteractive: listBoxStyles.itemInteractive,
	itemSelected: listBoxStyles.itemSelected,
	itemSelectedInteractive: listBoxStyles.itemSelectedInteractive,
	itemDisabled: listBoxStyles.itemDisabled,
	itemSubmenu: styles.itemSubmenu,
} as const

export interface MenuProps<T>
	extends Omit<AriaMenuProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function Menu<T>({ style, ...props }: MenuProps<T>) {
	const sx = stylex.props(listBoxStyles.root, styles.root, style)

	return <AriaMenu {...props} className={sx.className ?? ""} style={sx.style} />
}

export interface MenuItemProps<T = object>
	extends Omit<AriaMenuItemProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function MenuItem<T extends object = object>({
	style,
	...props
}: MenuItemProps<T>) {
	const textValue =
		props.textValue ??
		(typeof props.children === "string" ? props.children : undefined)

	const compile = (state: {
		isHovered: boolean
		isFocused: boolean
		isSelected: boolean
		isDisabled: boolean
		hasSubmenu: boolean
	}) => {
		const isActive = state.isHovered || state.isFocused
		return stylex.props(
			listBoxStyles.item,
			isActive && !state.isDisabled && listBoxStyles.itemInteractive,
			state.isSelected && listBoxStyles.itemSelected,
			state.isSelected &&
				isActive &&
				!state.isDisabled &&
				listBoxStyles.itemSelectedInteractive,
			state.isDisabled && listBoxStyles.itemDisabled,
			state.hasSubmenu && styles.itemSubmenu,
			style,
		)
	}

	return (
		<AriaMenuItem
			{...props}
			textValue={textValue}
			className={(s) => compile(s).className ?? ""}
			style={(s) => compile(s).style ?? {}}
		/>
	)
}
