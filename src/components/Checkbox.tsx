import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { Checkbox as RACCheckbox } from "react-aria-components"
import { textStyles } from "../styles/presets"
import {
	colors,
	controlSize,
	motion,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"

export type CheckboxProps = {
	label?: string
	checked: boolean
	setChecked: (checked: boolean) => void
	style?: StyleXStyles
}

const styles = stylex.create({
	root: {
		display: "flex",
		alignItems: "center",
		gap: space.s3,
		position: "relative",
		width: "fit-content",
		minHeight: controlSize.minTarget,
		minWidth: controlSize.minTarget,
		outline: "none",
	},
	box: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		borderRadius: radius["2xs"],
		boxShadow: shadows.control,
		pointerEvents: "none",
		flexShrink: 0,
		width: controlSize.checkboxBox,
		height: controlSize.checkboxBox,
		backgroundColor: colors.bgElement,
	},
	boxHovered: {
		backgroundColor: colors.bgElementHover,
	},
	boxSelected: {
		backgroundColor: colors.accent9,
		boxShadow: shadows.selectedControl,
	},
	boxSelectedHovered: {
		backgroundColor: colors.accentHoverWash,
	},
	boxFocusVisible: {
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	boxSelectedFocusVisible: {
		zIndex: 1,
		boxShadow: shadows.focusRingSelectedControl,
	},
	check: {
		width: controlSize.checkboxCheck,
		height: controlSize.checkboxCheck,
		paddingTop: "0.5px",
		paddingLeft: "0.5px",
		fill: "white",
		opacity: 0,
		transform: "scale(0)",
		transitionProperty: "opacity, transform",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeOut,
	},
	checkSelected: {
		opacity: 1,
		transform: "scale(1)",
	},
})

/** Static StyleX parts for `Checkbox`. Pass to `stylex.props(...)`. */
export const checkboxStyles = {
	root: styles.root,
	box: styles.box,
	boxHovered: styles.boxHovered,
	boxSelected: styles.boxSelected,
	boxSelectedHovered: styles.boxSelectedHovered,
	boxFocusVisible: styles.boxFocusVisible,
	boxSelectedFocusVisible: styles.boxSelectedFocusVisible,
	check: styles.check,
	checkSelected: styles.checkSelected,
	label: textStyles.label,
} as const

export function Checkbox({ label, checked, setChecked, style }: CheckboxProps) {
	const rootSx = stylex.props(styles.root, style)

	return (
		<RACCheckbox
			className={rootSx.className ?? ""}
			style={rootSx.style}
			isSelected={checked}
			onChange={setChecked}
		>
			{({ isSelected, isHovered, isFocusVisible }) => (
				<>
					<span
						{...stylex.props(
							styles.box,
							isHovered && !isSelected && styles.boxHovered,
							isSelected && styles.boxSelected,
							isSelected && isHovered && styles.boxSelectedHovered,
							isFocusVisible &&
								(isSelected
									? styles.boxSelectedFocusVisible
									: styles.boxFocusVisible),
						)}
					>
						<svg
							focusable="false"
							aria-hidden="true"
							{...stylex.props(
								styles.check,
								isSelected && styles.checkSelected,
							)}
							viewBox="0 0 11 11"
						>
							<path d="M3.788 9A.999.999 0 0 1 3 8.615l-2.288-3a1 1 0 1 1 1.576-1.23l1.5 1.991 3.924-4.991a1 1 0 1 1 1.576 1.23l-4.712 6A.999.999 0 0 1 3.788 9z" />
						</svg>
					</span>
					{label && <span {...stylex.props(textStyles.label)}>{label}</span>}
				</>
			)}
		</RACCheckbox>
	)
}
