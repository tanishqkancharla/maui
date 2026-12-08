import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import {
	Button,
	FieldError,
	Label,
	Select as AriaSelect,
	SelectValue,
	Text,
	type SelectProps as AriaSelectProps,
	type ValidationResult,
} from "react-aria-components"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textStyles,
} from "../styles/presets"
import {
	colors,
	controlSize,
	iconSize,
	motion,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { CollectionPopover } from "./CollectionPopover"
import { ListBox, ListBoxItem, type ListBoxItemProps } from "./ListBox"

const styles = stylex.create({
	root: {
		display: "flex",
		flexDirection: "column",
		gap: space.s3,
		width: "100%",
	},
	trigger: {
		borderRadius: radius.sm,
		paddingInline: space.s4,
		paddingBlock: space.s2,
		boxShadow: shadows.control,
		display: "flex",
		alignItems: "center",
		height: controlSize.height,
		minWidth: 0,
		color: colors.gray12,
		borderWidth: 0,
		borderStyle: "none",
		textAlign: "left",
		backgroundColor: colors.bgElement,
		outline: "none",
	},
	triggerActive: {
		backgroundColor: colors.bgElementHover,
	},
	triggerDisabled: {
		color: colors.gray8,
		backgroundColor: colors.gray2,
	},
	triggerInvalid: {
		boxShadow: shadows.invalidControl,
	},
	triggerFocusVisible: {
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	value: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "auto",
		minWidth: 0,
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	valuePlaceholder: {
		color: colors.gray8,
		fontStyle: "italic",
	},
	chevron: {
		flexGrow: 0,
		flexShrink: 0,
		flexBasis: "auto",
		width: iconSize.xs,
		height: iconSize.xs,
		marginLeft: space.s3,
		color: colors.gray10,
		transitionProperty: "transform",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeInOut,
	},
	chevronOpen: {
		transform: "rotate(180deg)",
	},
	description: {
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	error: {
		color: colors.invalidBorder,
	},
})

export interface SelectProps<
	T,
	M extends "single" | "multiple" = "single",
> extends Omit<AriaSelectProps<T, M>, "children" | "className" | "style"> {
	label?: string
	labelStyle?: StyleXStyles
	description?: string
	errorMessage?: string | ((validation: ValidationResult) => string)
	items?: Iterable<T>
	children: React.ReactNode | ((item: T) => React.ReactNode)
	style?: StyleXStyles
}

/** Static StyleX parts for `Select`. Pass to `stylex.props(...)`. */
export const selectStyles = {
	root: styles.root,
	label: textStyles.label,
	trigger: [textSansStyles.root, textSizeStyleMap.sm, styles.trigger] as const,
	triggerActive: styles.triggerActive,
	triggerDisabled: styles.triggerDisabled,
	triggerInvalid: styles.triggerInvalid,
	triggerFocusVisible: styles.triggerFocusVisible,
	value: styles.value,
	valuePlaceholder: styles.valuePlaceholder,
	chevron: styles.chevron,
	chevronOpen: styles.chevronOpen,
	description: [
		textSansStyles.root,
		textSizeStyleMap.xs,
		textColorStyleMap.lowContrast,
		styles.description,
	] as const,
	error: [textSansStyles.root, textSizeStyleMap.xs, styles.error] as const,
} as const

export function Select<T, M extends "single" | "multiple" = "single">({
	label,
	labelStyle,
	description,
	errorMessage,
	items,
	children,
	style,
	...props
}: SelectProps<T, M>) {
	const rootSx = stylex.props(styles.root, style)
	const labelSx = stylex.props(textStyles.label, labelStyle)
	const descriptionSx = stylex.props(selectStyles.description)
	const errorSx = stylex.props(selectStyles.error)

	return (
		<AriaSelect
			{...props}
			className={rootSx.className ?? ""}
			style={rootSx.style}
		>
			{({ isOpen, isDisabled, isInvalid }) => (
				<>
					{label && <Label className={labelSx.className ?? ""}>{label}</Label>}
					<Button
						className={({ isPressed, isFocusVisible }) =>
							stylex.props(
								textSansStyles.root,
								textSizeStyleMap.sm,
								styles.trigger,
								(isPressed || isOpen) && !isDisabled && styles.triggerActive,
								isDisabled && styles.triggerDisabled,
								isInvalid && !isFocusVisible && styles.triggerInvalid,
								isFocusVisible && styles.triggerFocusVisible,
							).className ?? ""
						}
					>
						<SelectValue
							className={({ isPlaceholder }) =>
								stylex.props(
									styles.value,
									isPlaceholder && styles.valuePlaceholder,
								).className ?? ""
							}
						/>
						<ChevronDown
							{...stylex.props(styles.chevron, isOpen && styles.chevronOpen)}
						/>
					</Button>
					{description && (
						<Text slot="description" className={descriptionSx.className ?? ""}>
							{description}
						</Text>
					)}
					<FieldError className={errorSx.className ?? ""}>
						{errorMessage}
					</FieldError>
					<CollectionPopover>
						<ListBox items={items}>{children}</ListBox>
					</CollectionPopover>
				</>
			)}
		</AriaSelect>
	)
}

export type SelectItemProps<T = object> = ListBoxItemProps<T>

export const SelectItem = ListBoxItem

function ChevronDown(props: React.SVGProps<SVGSVGElement>) {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 16 16"
			fill="none"
			{...props}
		>
			<path
				d="m4 6 4 4 4-4"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	)
}
