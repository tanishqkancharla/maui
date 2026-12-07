/**
 * Temporary Phase 2->4 Purse compatibility shim for unported `TabBar.tsx`.
 * Delete in Phase 4 once `TabBar.tsx` is ported to StyleX.
 */
import { style } from "purse-styles"
import { surfaceMixPercent, surfaceWash } from "../tokens/background"
import { colors } from "../tokens/colors"
import { focusRing } from "../tokens/focusRing"
import { radius } from "../tokens/radius"
import { shadowVars } from "../tokens/shadow"
import { controlSize, iconSizeValues } from "../tokens/sizing"
import { spacing } from "../tokens/spacing"
import { text } from "../tokens/text"

const buttonShadow = shadowVars.control

const disabledRaised = {
	cursor: "default",
	opacity: 1,
	color: colors.gray[8],
	backgroundColor: "transparent",
	boxShadow: buttonShadow,
} as const

const disabledQuiet = {
	cursor: "default",
	opacity: 1,
	color: colors.gray[8],
	backgroundColor: "transparent",
	boxShadow: "none",
} as const

export const purseButtonBaseStyle = style(
	text({ size: "xs", fontWeight: 500, color: "highContrast" }),
	focusRing("&:focus-visible", buttonShadow),
	spacing.padding({ x: 6, y: 4 }),
	radius.sm,
	{
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: spacing.value(2),
		width: "fit-content",
		height: controlSize.height,
		minWidth: controlSize.minTarget,
		border: "none",
		boxShadow: buttonShadow,
		textOverflow: "ellipsis",
		overflow: "hidden",
		whiteSpace: "nowrap",
		"& > svg": { flexShrink: 0 },
		"&:has(> svg)": { paddingBlock: spacing.value(3) },
		"&:has(> svg:first-child:not(:only-child))": {
			paddingInlineStart: spacing.value(4),
		},
		"&:has(> svg:last-child:not(:only-child))": {
			paddingInlineEnd: spacing.value(4),
		},
		"&:has(> svg:only-child)": { paddingInline: spacing.value(3) },
		"&[data-pending]": {
			paddingInlineStart: `calc((${controlSize.height} - ${iconSizeValues.xs}) / 2)`,
		},
		"&:disabled": disabledRaised,
	},
)

export const purseQuietButtonStyle = style(
	purseButtonBaseStyle,
	focusRing("&:focus-visible"),
	{
		color: colors.gray[11],
		backgroundColor: "transparent",
		boxShadow: "none",
		"&:hover:not(:disabled):not([data-pending])": {
			color: colors.gray[12],
			backgroundColor: surfaceWash(colors.grayAlpha[9], surfaceMixPercent.hover),
		},
		"&:disabled": disabledQuiet,
	},
)

export const purseButtonLabelStyle = style({
	display: "block",
	minWidth: 0,
	textBox: "trim-both cap alphabetic",
})
