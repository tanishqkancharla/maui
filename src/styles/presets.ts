import * as stylex from "@stylexjs/stylex"
import {
	colors,
	fonts,
	fontSize,
	layout,
	lineHeight,
	shadows,
} from "../tokens/tokens.stylex"

/**
 * Reusable static StyleX recipes. Prefer colocating `stylex.create` with
 * `@tanishqkancharla/maui/tokens.stylex` for component-local layout/spacing,
 * and compose these presets directly inside `stylex.props(...)`.
 */

export const focusRingStyles = stylex.create({
	/** Unconditional focus ring — compose with React Aria's `isFocusVisible`. */
	base: {
		outline: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRing,
	},
	/** Unconditional focus ring preserving Maui's control elevation shadow. */
	control: {
		outline: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	/** Native `:focus-visible` ring for plain HTML elements. */
	focusVisible: {
		outline: { default: null, ":focus-visible": "none" },
		position: { default: null, ":focus-visible": "relative" },
		zIndex: { default: null, ":focus-visible": 1 },
		boxShadow: { default: null, ":focus-visible": shadows.focusRing },
	},
	/** Native `:focus-visible` ring retaining control elevation shadow. */
	controlFocusVisible: {
		outline: { default: null, ":focus-visible": "none" },
		position: { default: null, ":focus-visible": "relative" },
		zIndex: { default: null, ":focus-visible": 1 },
		boxShadow: { default: null, ":focus-visible": shadows.focusRingControl },
	},
})

export const visuallyHiddenStyles = stylex.create({
	root: {
		position: "absolute",
		width: 1,
		height: 1,
		padding: 0,
		margin: -1,
		overflow: "hidden",
		clip: "rect(0, 0, 0, 0)",
		whiteSpace: "nowrap",
		borderWidth: 0,
	},
})

export const textStyles = stylex.create({
	/** Default application body copy (`md` / 400 / `highContrast`). */
	base: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textHighContrast,
	},
	/** Commit Mono with tabular numerals and `ss05` smart kerning. */
	mono: {
		fontFamily: fonts.mono,
		fontVariantNumeric: "tabular-nums",
		fontFeatureSettings: '"ss05" 1',
		tabSize: 2,
	},
	tabular: {
		fontVariantNumeric: "tabular-nums",
	},
	truncate: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	/** Form field and group label treatment (`xs` / 500 / `lowContrast`). */
	label: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.textLowContrast,
		userSelect: "none",
	},
})

/**
 * Shared atomic typography style maps used by `Text` and `Typography` so
 * headings, paragraphs, and `<Text>` produce identical compiled classes for
 * the same `(size, fontWeight, color)` combination.
 */
export const textSansStyles = stylex.create({
	root: {
		fontFamily: fonts.sans,
	},
})

export const textSizeStyleMap = stylex.create({
	"2xs": { fontSize: fontSize["2xs"], lineHeight: lineHeight["2xs"] },
	xs: { fontSize: fontSize.xs, lineHeight: lineHeight.xs },
	sm: { fontSize: fontSize.sm, lineHeight: lineHeight.sm },
	md: { fontSize: fontSize.md, lineHeight: lineHeight.md },
	lg: { fontSize: fontSize.lg, lineHeight: lineHeight.lg },
	xl: { fontSize: fontSize.xl, lineHeight: lineHeight.xl },
	"2xl": { fontSize: fontSize["2xl"], lineHeight: lineHeight["2xl"] },
	"3xl": { fontSize: fontSize["3xl"], lineHeight: lineHeight["3xl"] },
})

export const textWeightStyleMap = stylex.create({
	400: { fontWeight: 400 },
	500: { fontWeight: 500 },
	600: { fontWeight: 600 },
	700: { fontWeight: 700 },
})

export const textColorStyleMap = stylex.create({
	lowContrast: { color: colors.textLowContrast },
	highContrast: { color: colors.textHighContrast },
	accent: { color: colors.textAccent },
	onAccent: { color: colors.textOnAccent },
})

export const elevationStyles = stylex.create({
	control: {
		boxShadow: shadows.control,
	},
	selectedControl: {
		boxShadow: shadows.selectedControl,
	},
	subtle: {
		boxShadow: shadows.subtle,
	},
	medium: {
		boxShadow: shadows.medium,
	},
	strong: {
		boxShadow: shadows.strong,
	},
})

export const layoutStyles = stylex.create({
	contentWidth: {
		maxWidth: layout.proseMaxWidth,
	},
	fullWidth: {
		width: "100%",
	},
})
