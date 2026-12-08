import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { Switch as RACSwitch } from "react-aria-components"
import { textStyles } from "../styles/presets"
import {
	colors,
	controlSize,
	motion,
	radiusStatic,
	shadows,
	space,
} from "../tokens/tokens.stylex"

export type SwitchProps = {
	label: string
	selected: boolean
	onChange: (selected: boolean) => void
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
		outline: "none",
	},
	track: {
		borderRadius: radiusStatic.pill,
		boxShadow: shadows.control,
		position: "relative",
		flexShrink: 0,
		width: controlSize.switchWidth,
		height: controlSize.switchHeight,
		backgroundColor: colors.switchTrackOff,
	},
	trackHovered: {
		backgroundColor: colors.switchTrackOffHover,
	},
	trackSelected: {
		backgroundColor: colors.accent9,
		boxShadow: shadows.selectedControl,
	},
	trackSelectedHovered: {
		backgroundColor: colors.accentHoverWash,
	},
	trackFocusVisible: {
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	trackSelectedFocusVisible: {
		zIndex: 1,
		boxShadow: shadows.focusRingSelectedControl,
	},
	thumb: {
		borderRadius: radiusStatic.circle,
		position: "absolute",
		top: 2,
		left: 2,
		width: controlSize.switchThumb,
		height: controlSize.switchThumb,
		backgroundColor: "#ffffff",
		boxShadow: "0 1px 2px rgba(0, 0, 0, 0.16)",
		transitionProperty: "transform",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeInOut,
	},
	thumbSelected: {
		transform: `translateX(calc(${controlSize.switchWidth} - ${controlSize.switchThumb} - 4px))`,
	},
})

/** Static StyleX parts for `Switch`. Pass to `stylex.props(...)`. */
export const switchStyles = {
	root: styles.root,
	track: styles.track,
	trackHovered: styles.trackHovered,
	trackSelected: styles.trackSelected,
	trackSelectedHovered: styles.trackSelectedHovered,
	trackFocusVisible: styles.trackFocusVisible,
	trackSelectedFocusVisible: styles.trackSelectedFocusVisible,
	thumb: styles.thumb,
	thumbSelected: styles.thumbSelected,
	label: textStyles.label,
} as const

export function Switch({ selected, onChange, label, style }: SwitchProps) {
	const rootSx = stylex.props(styles.root, style)

	return (
		<RACSwitch
			className={rootSx.className ?? ""}
			style={rootSx.style}
			isSelected={selected}
			onChange={onChange}
		>
			{({ isSelected, isHovered, isFocusVisible }) => (
				<>
					<span
						{...stylex.props(
							styles.track,
							isHovered && !isSelected && styles.trackHovered,
							isSelected && styles.trackSelected,
							isSelected && isHovered && styles.trackSelectedHovered,
							isFocusVisible &&
								(isSelected
									? styles.trackSelectedFocusVisible
									: styles.trackFocusVisible),
						)}
					>
						<span
							{...stylex.props(
								styles.thumb,
								isSelected && styles.thumbSelected,
							)}
						/>
					</span>
					<span {...stylex.props(textStyles.label)}>{label}</span>
				</>
			)}
		</RACSwitch>
	)
}
