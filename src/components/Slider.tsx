import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import {
	Label as RACLabel,
	Slider as RACSlider,
	SliderOutput,
	SliderThumb,
	SliderTrack,
	type SliderProps as RACSliderProps,
} from "react-aria-components"
import { textStyles } from "../styles/presets"
import { colors, controlSize, shadows } from "../tokens/tokens.stylex"

export type SliderProps = Omit<
	RACSliderProps<number>,
	"children" | "className" | "style"
> & {
	label: string
	style?: StyleXStyles
}

const styles = stylex.create({
	root: {
		width: 240,
	},
	header: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 10,
	},
	track: {
		position: "relative",
		height: controlSize.sliderTrack,
		"::before": {
			content: '""',
			position: "absolute",
			top: "calc(50% - 2px)",
			left: 0,
			right: 0,
			height: 4,
			borderRadius: 999,
			backgroundColor: colors.gray6,
		},
	},
	fill: {
		position: "absolute",
		top: "calc(50% - 2px)",
		left: 0,
		height: 4,
		borderRadius: 999,
		backgroundColor: colors.accent10,
	},
	fillWidth: (percent: string) => ({
		width: percent,
	}),
	thumb: {
		top: "50%",
		width: controlSize.sliderThumb,
		height: controlSize.sliderThumb,
		borderRadius: "100%",
		backgroundColor: "#ffffff",
		boxShadow: shadows.control,
		outline: "none",
	},
	thumbDragging: {
		backgroundColor: colors.accent11,
	},
	thumbFocusVisible: {
		boxShadow: shadows.focusRingControl,
	},
})

/** Static StyleX parts for `Slider`. Pass to `stylex.props(...)`. */
export const sliderStyles = {
	root: styles.root,
	header: styles.header,
	label: textStyles.label,
	track: styles.track,
	fill: styles.fill,
	thumb: styles.thumb,
	thumbDragging: styles.thumbDragging,
	thumbFocusVisible: styles.thumbFocusVisible,
} as const

export function Slider({ label, style, ...sliderProps }: SliderProps) {
	const rootSx = stylex.props(styles.root, style)
	const labelSx = stylex.props(textStyles.label)
	const trackSx = stylex.props(styles.track)

	return (
		<RACSlider
			{...sliderProps}
			className={rootSx.className ?? ""}
			style={rootSx.style}
		>
			<div {...stylex.props(styles.header)}>
				<RACLabel className={labelSx.className ?? ""}>{label}</RACLabel>
				<SliderOutput className={labelSx.className ?? ""} />
			</div>
			<SliderTrack className={trackSx.className ?? ""}>
				{({ state }) => (
					<>
						<div
							{...stylex.props(
								styles.fill,
								styles.fillWidth(`${state.getThumbPercent(0) * 100}%`),
							)}
						/>
						<SliderThumb
							className={({ isDragging, isFocusVisible }) =>
								stylex.props(
									styles.thumb,
									isDragging && styles.thumbDragging,
									isFocusVisible && styles.thumbFocusVisible,
								).className ?? ""
							}
						/>
					</>
				)}
			</SliderTrack>
		</RACSlider>
	)
}
