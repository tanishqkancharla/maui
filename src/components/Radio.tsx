import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import {
	Label as RACLabel,
	Radio as RACRadio,
	RadioGroup as RACRadioGroup,
	type RadioGroupProps as RACRadioGroupProps,
} from "react-aria-components"
import { textStyles } from "../styles/presets"
import {
	colors,
	motion,
	radiusStatic,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { P } from "./Typography"

export type RadioOptionGroupProps = Omit<
	RACRadioGroupProps,
	"children" | "className" | "style"
> & {
	label: string
	children: React.ReactNode
	style?: StyleXStyles
}

const styles = stylex.create({
	group: {
		display: "flex",
		flexDirection: "column",
		gap: space.s3,
	},
	root: {
		display: "flex",
		alignItems: "center",
		gap: space.s3,
		position: "relative",
		width: "fit-content",
		outline: "none",
	},
	circle: {
		borderRadius: radiusStatic.circle,
		boxShadow: shadows.control,
		pointerEvents: "none",
		position: "relative",
		width: 14,
		height: 14,
		backgroundColor: colors.bgElement,
	},
	circleHovered: {
		backgroundColor: colors.bgElementHover,
	},
	circleSelected: {
		backgroundColor: colors.accent9,
		boxShadow: shadows.selectedControl,
	},
	circleSelectedHovered: {
		backgroundColor: colors.accentHoverWash,
	},
	circleFocusVisible: {
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	circleSelectedFocusVisible: {
		zIndex: 1,
		boxShadow: shadows.focusRingSelectedControl,
	},
	dot: {
		borderRadius: radiusStatic.circle,
		position: "absolute",
		top: 4,
		left: 4,
		width: 6,
		height: 6,
		backgroundColor: "white",
		transform: "scale(0)",
		transitionProperty: "transform",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeOut,
	},
	dotSelected: {
		transform: "scale(1)",
	},
})

/** Static StyleX parts for `RadioOptionGroup` / `RadioOption`. Pass to `stylex.props(...)`. */
export const radioStyles = {
	group: styles.group,
	groupLabel: textStyles.label,
	root: styles.root,
	circle: styles.circle,
	circleHovered: styles.circleHovered,
	circleSelected: styles.circleSelected,
	circleSelectedHovered: styles.circleSelectedHovered,
	circleFocusVisible: styles.circleFocusVisible,
	circleSelectedFocusVisible: styles.circleSelectedFocusVisible,
	dot: styles.dot,
	dotSelected: styles.dotSelected,
} as const

export function RadioOptionGroup({
	label,
	children,
	style,
	...radioGroupProps
}: RadioOptionGroupProps) {
	const groupSx = stylex.props(styles.group, style)
	const labelSx = stylex.props(textStyles.label)

	return (
		<RACRadioGroup
			{...radioGroupProps}
			className={groupSx.className ?? ""}
			style={groupSx.style}
		>
			<RACLabel className={labelSx.className ?? ""}>{label}</RACLabel>
			{children}
		</RACRadioGroup>
	)
}

export type RadioOptionProps = {
	value: string
	children: React.ReactNode
	style?: StyleXStyles
}

export function RadioOption({ value, children, style }: RadioOptionProps) {
	const rootSx = stylex.props(styles.root, style)

	return (
		<RACRadio
			value={value}
			className={rootSx.className ?? ""}
			style={rootSx.style}
		>
			{({ isSelected, isHovered, isFocusVisible }) => (
				<>
					<span
						{...stylex.props(
							styles.circle,
							isHovered && !isSelected && styles.circleHovered,
							isSelected && styles.circleSelected,
							isSelected && isHovered && styles.circleSelectedHovered,
							isFocusVisible &&
								(isSelected
									? styles.circleSelectedFocusVisible
									: styles.circleFocusVisible),
						)}
					>
						<span
							{...stylex.props(styles.dot, isSelected && styles.dotSelected)}
						/>
					</span>
					<P>{children}</P>
				</>
			)}
		</RACRadio>
	)
}
