import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import React from "react"
import {
	colors,
	radius,
	radiusStatic,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import type { BorderColor } from "../tokens/borders"
import type { AlignItems, JustifyContent } from "../tokens/layout"
import type { Space } from "../tokens/spacing"

export type FlexShadow = "control" | "subtle" | "medium" | "strong"
export type FlexRadius =
	| "none"
	| "2xs"
	| "xs"
	| "sm"
	| "md"
	| "lg"
	| "xl"
	| "pill"
	| "circle"
export type FlexBorder = true | BorderColor
export type FlexAlignItems = AlignItems
export type FlexJustifyContent = JustifyContent
export type FlexBackground =
	| "app"
	| "element"
	| "elementHover"
	| "elementActive"
	| "accent"
	| "accentHover"
export type FlexXStyle = StyleXStyles

const styles = stylex.create({
	base: {
		display: "flex",
	},
	row: {
		flexDirection: "row",
	},
	column: {
		flexDirection: "column",
	},
	spacer: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "auto",
	},
	gapBase: {
		flexShrink: 0,
	},
	divider: {
		borderWidth: 0,
		borderTopWidth: "1.5px",
		borderTopStyle: "solid",
		borderTopColor: colors.gray5,
		marginTop: "1.5rem",
		marginBottom: "1.5rem",
		width: "100%",
	},
})

const alignStyles = stylex.create({
	start: { alignItems: "flex-start" },
	center: { alignItems: "center" },
	end: { alignItems: "flex-end" },
	stretch: { alignItems: "stretch" },
	baseline: { alignItems: "baseline" },
})

const justifyStyles = stylex.create({
	start: { justifyContent: "flex-start" },
	center: { justifyContent: "center" },
	end: { justifyContent: "flex-end" },
	between: { justifyContent: "space-between" },
	around: { justifyContent: "space-around" },
	evenly: { justifyContent: "space-evenly" },
})

const gapStyles = stylex.create({
	1: { gap: space.s1 },
	2: { gap: space.s2 },
	3: { gap: space.s3 },
	4: { gap: space.s4 },
	6: { gap: space.s6 },
	8: { gap: space.s8 },
	12: { gap: space.s12 },
	16: { gap: space.s16 },
})

const padAllStyles = stylex.create({
	1: { padding: space.s1 },
	2: { padding: space.s2 },
	3: { padding: space.s3 },
	4: { padding: space.s4 },
	6: { padding: space.s6 },
	8: { padding: space.s8 },
	12: { padding: space.s12 },
	16: { padding: space.s16 },
})

const padXStyles = stylex.create({
	1: { paddingInline: space.s1 },
	2: { paddingInline: space.s2 },
	3: { paddingInline: space.s3 },
	4: { paddingInline: space.s4 },
	6: { paddingInline: space.s6 },
	8: { paddingInline: space.s8 },
	12: { paddingInline: space.s12 },
	16: { paddingInline: space.s16 },
})

const padYStyles = stylex.create({
	1: { paddingBlock: space.s1 },
	2: { paddingBlock: space.s2 },
	3: { paddingBlock: space.s3 },
	4: { paddingBlock: space.s4 },
	6: { paddingBlock: space.s6 },
	8: { paddingBlock: space.s8 },
	12: { paddingBlock: space.s12 },
	16: { paddingBlock: space.s16 },
})

const padTopStyles = stylex.create({
	1: { paddingTop: space.s1 },
	2: { paddingTop: space.s2 },
	3: { paddingTop: space.s3 },
	4: { paddingTop: space.s4 },
	6: { paddingTop: space.s6 },
	8: { paddingTop: space.s8 },
	12: { paddingTop: space.s12 },
	16: { paddingTop: space.s16 },
})

const padRightStyles = stylex.create({
	1: { paddingRight: space.s1 },
	2: { paddingRight: space.s2 },
	3: { paddingRight: space.s3 },
	4: { paddingRight: space.s4 },
	6: { paddingRight: space.s6 },
	8: { paddingRight: space.s8 },
	12: { paddingRight: space.s12 },
	16: { paddingRight: space.s16 },
})

const padBottomStyles = stylex.create({
	1: { paddingBottom: space.s1 },
	2: { paddingBottom: space.s2 },
	3: { paddingBottom: space.s3 },
	4: { paddingBottom: space.s4 },
	6: { paddingBottom: space.s6 },
	8: { paddingBottom: space.s8 },
	12: { paddingBottom: space.s12 },
	16: { paddingBottom: space.s16 },
})

const padLeftStyles = stylex.create({
	1: { paddingLeft: space.s1 },
	2: { paddingLeft: space.s2 },
	3: { paddingLeft: space.s3 },
	4: { paddingLeft: space.s4 },
	6: { paddingLeft: space.s6 },
	8: { paddingLeft: space.s8 },
	12: { paddingLeft: space.s12 },
	16: { paddingLeft: space.s16 },
})

const bgStyles = stylex.create({
	app: { backgroundColor: colors.bgApp },
	element: { backgroundColor: colors.bgElement },
	elementHover: { backgroundColor: colors.bgElementHover },
	elementActive: { backgroundColor: colors.bgElementActive },
	accent: { backgroundColor: colors.accent9 },
	accentHover: { backgroundColor: colors.accent10 },
})

const shadowStyles = stylex.create({
	control: { boxShadow: shadows.control },
	subtle: { boxShadow: shadows.subtle },
	medium: { boxShadow: shadows.medium },
	strong: { boxShadow: shadows.strong },
})

const borderStyles = stylex.create({
	border: {
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: colors.border,
	},
	outline: {
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: colors.outline,
	},
	accent: {
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: colors.accent8,
	},
})

const radiusStyles = stylex.create({
	none: { borderRadius: radiusStatic.none },
	"2xs": { borderRadius: radius["2xs"] },
	xs: { borderRadius: radius.xs },
	sm: { borderRadius: radius.sm },
	md: { borderRadius: radius.md },
	lg: { borderRadius: radius.lg },
	xl: { borderRadius: radius.xl },
	pill: { borderRadius: radiusStatic.pill },
	circle: { borderRadius: radiusStatic.circle },
})

const gapWidthStyles = stylex.create({
	1: { width: space.s1 },
	2: { width: space.s2 },
	3: { width: space.s3 },
	4: { width: space.s4 },
	6: { width: space.s6 },
	8: { width: space.s8 },
	12: { width: space.s12 },
	16: { width: space.s16 },
})

const gapHeightStyles = stylex.create({
	1: { height: space.s1 },
	2: { height: space.s2 },
	3: { height: space.s3 },
	4: { height: space.s4 },
	6: { height: space.s6 },
	8: { height: space.s8 },
	12: { height: space.s12 },
	16: { height: space.s16 },
})

type FlexProps = {
	gap?: Space
	p?: Space
	px?: Space
	py?: Space
	pt?: Space
	pr?: Space
	pb?: Space
	pl?: Space
	padding?: Space
	children?: React.ReactNode
	alignItems?: AlignItems
	justifyContent?: JustifyContent
	background?: FlexBackground
	/** Raw inline style escape hatch (preserved alongside StyleX `xstyle`). */
	style?: React.CSSProperties
	/** Idiomatic StyleX overrides. Named `xstyle` so existing `style` callers keep working. */
	xstyle?: FlexXStyle
	border?: FlexBorder
	shadow?: FlexShadow
	radius?: FlexRadius
} & (
	| {
			row?: undefined
			column: true
	  }
	| {
			row: true
			column?: undefined
	  }
)

export function Flex(props: FlexProps) {
	const {
		column,
		children,
		style: styleProp,
		xstyle,
		gap,
		p,
		px,
		py,
		pt,
		pr,
		pb,
		pl,
		padding,
		alignItems,
		justifyContent,
		background: backgroundProp,
		border: borderProp,
		shadow: shadowProp,
		radius: radiusProp,
	} = props

	const resolvedBorder: BorderColor | undefined =
		shadowProp || borderProp == null
			? undefined
			: borderProp === true
				? "outline"
				: borderProp

	const allPad = p ?? padding
	const compiled = stylex.props(
		styles.base,
		column ? styles.column : styles.row,
		gap !== undefined && gapStyles[gap],
		alignItems && alignStyles[alignItems],
		justifyContent && justifyStyles[justifyContent],
		allPad !== undefined && padAllStyles[allPad],
		px !== undefined && padXStyles[px],
		py !== undefined && padYStyles[py],
		pt !== undefined && padTopStyles[pt],
		pr !== undefined && padRightStyles[pr],
		pb !== undefined && padBottomStyles[pb],
		pl !== undefined && padLeftStyles[pl],
		backgroundProp && bgStyles[backgroundProp],
		shadowProp && shadowStyles[shadowProp],
		resolvedBorder && borderStyles[resolvedBorder],
		radiusProp && radiusStyles[radiusProp],
		xstyle,
	)

	const rawStyle = styleProp as unknown
	const inlineStyle =
		rawStyle != null && typeof rawStyle === "object" && !Array.isArray(rawStyle)
			? (rawStyle as React.CSSProperties)
			: undefined

	const mergedStyle =
		inlineStyle && compiled.style
			? { ...compiled.style, ...inlineStyle }
			: inlineStyle ?? compiled.style

	return (
		<div className={compiled.className} style={mergedStyle}>
			{children}
		</div>
	)
}

type GapProps =
	| {
			width: Space
	  }
	| {
			height: Space
	  }

export function Gap(props: GapProps) {
	return (
		<div
			{...stylex.props(
				styles.gapBase,
				"width" in props
					? gapWidthStyles[props.width]
					: gapHeightStyles[props.height],
			)}
		/>
	)
}

export function Spacer() {
	return <div {...stylex.props(styles.spacer)} />
}

export function Divider() {
	return <hr {...stylex.props(styles.divider)} />
}
