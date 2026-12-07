import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textStyles,
	textWeightStyleMap,
} from "../styles/presets"
import type {
	TextColor,
	TextSize,
	TextWeight,
} from "../styles/typographyScale"

export type TextProps = Omit<
	React.ComponentPropsWithoutRef<"span">,
	"color" | "className" | "style"
> & {
	size?: TextSize
	fontWeight?: TextWeight
	color?: TextColor
	monospace?: boolean
	tabular?: boolean
	/** StyleX overrides composed after `Text`'s own styles. */
	style?: StyleXStyles
}

// Inline text primitive: a span whose type treatment is set on Maui's single
// 2xs–3xl text scale, plus optional StyleX composition.
// Defaults match `textStyles.base` (md / 400 / highContrast).
export function Text({
	size = "md",
	fontWeight = 400,
	color = "highContrast",
	monospace,
	tabular,
	style,
	children,
	...props
}: TextProps) {
	return (
		<span
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap[size],
				textWeightStyleMap[fontWeight],
				textColorStyleMap[color],
				tabular && textStyles.tabular,
				monospace && textStyles.mono,
				style,
			)}
		>
			{children}
		</span>
	)
}
