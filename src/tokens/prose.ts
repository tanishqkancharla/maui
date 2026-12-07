import { style } from "purse-styles"
import { memoize } from "../utils/memoize"
import { borderColor } from "./borders"
import { colors } from "./colors"
import { motionEasing, motionDuration } from "./motion"
import {
	monoFontStyle,
	textSizes,
	textSizeStyles,
	type TextSize,
} from "./text"

/**
 * Reading rhythm and raw-HTML typography built directly on Maui's single
 * `text` scale (`2xs`–`3xl`). `Prose` sets the base step (`sm` | `md` | `lg`)
 * and vertical spacing; headings step upward from that base on the same scale
 * so standalone typography matches `<Prose size="md">`.
 */
export type ProseSize = "sm" | "md" | "lg"

type ProseSpacing = {
	blockGap: number
	listPadding: number
	listItemGap: number
	headingMarginTop: {
		h1: number
		h2: number
		h3: number
		h4: number
	}
}

export const proseSpacing: Record<ProseSize, ProseSpacing> = {
	sm: {
		blockGap: 8,
		listPadding: 20,
		listItemGap: 4,
		headingMarginTop: { h1: 32, h2: 24, h3: 20, h4: 16 },
	},
	md: {
		blockGap: 10,
		listPadding: 22,
		listItemGap: 6,
		headingMarginTop: { h1: 40, h2: 32, h3: 24, h4: 18 },
	},
	lg: {
		blockGap: 16,
		listPadding: 24,
		listItemGap: 8,
		headingMarginTop: { h1: 48, h2: 40, h3: 32, h4: 24 },
	},
}

/** Step upward from a `ProseSize` base on the shared `textSizes` scale. */
export function proseStep(base: ProseSize, offset: 0 | 1 | 2 | 3): TextSize {
	return textSizes[textSizes.indexOf(base) + offset]!
}

const headingColor = colors.gray[12]
const bodyColor = colors.gray[12]
const quoteColor = colors.gray[11]

const px = (value: number) => `${value}px`

export const prose = memoize((size: ProseSize) => {
	const s = proseSpacing[size]
	const bodyBlock = textSizeStyles[proseStep(size, 0)]
	const h4Block = textSizeStyles[proseStep(size, 0)]
	const h3Block = textSizeStyles[proseStep(size, 1)]
	const h2Block = textSizeStyles[proseStep(size, 2)]
	const h1Block = textSizeStyles[proseStep(size, 3)]

	return {
		paragraph: style(bodyBlock, {
			fontWeight: 400,
			color: bodyColor,
		}),
		h1: style(h1Block, { fontWeight: 700, color: headingColor }),
		h2: style(h2Block, { fontWeight: 700, color: headingColor }),
		h3: style(h3Block, { fontWeight: 600, color: headingColor }),
		h4: style(h4Block, { fontWeight: 600, color: headingColor }),
		// Links inherit typography from their immediate parent, even inside prose.
		link: style({
			font: "inherit",
			color: headingColor,
			textDecoration: "underline",
		}),
		blockquote: style(bodyBlock, {
			fontWeight: 500,
			fontStyle: "italic",
			color: quoteColor,
		}),
		list: style(bodyBlock, {
			fontWeight: 400,
			color: bodyColor,
			paddingInlineStart: px(s.listPadding),
			// One gap between items at any depth, including through wrappers.
			"& li + li, & li ul, & li ol": {
				marginTop: px(s.listItemGap),
			},
			"& li > p + p": {
				marginTop: px(s.blockGap),
			},
		}),
	}
})

// Matches a preceding sibling only if it's NOT itself a heading, so stacked
// headings (H2 immediately followed by H3) stay spaced by `blockGap` instead
// of adding a full section break between them.
const notHeading = ":not(h1):not(h2):not(h3):not(h4)"

/**
 * Vertical rhythm for the `Prose` container at a given size. Uses a
 * margin-top-only model so there are no collapsing margins. Bottom spacing
 * after headings matches paragraph spacing (`blockGap`); larger breaks apply
 * before headings (including a first-child heading, while stacked headings
 * stay spaced by `blockGap`).
 */
export const proseRhythm = memoize((size: ProseSize, selector = "&") => {
	const s = proseSpacing[size]

	return style({
		[`${selector} > * + *`]: {
			marginTop: px(s.blockGap),
		},
		[`${selector} > h1:first-child`]: {
			marginTop: px(s.headingMarginTop.h1),
		},
		[`${selector} > h2:first-child`]: {
			marginTop: px(s.headingMarginTop.h2),
		},
		[`${selector} > h3:first-child`]: {
			marginTop: px(s.headingMarginTop.h3),
		},
		[`${selector} > h4:first-child`]: {
			marginTop: px(s.headingMarginTop.h4),
		},
		[`${selector} > ${notHeading} + h1`]: {
			marginTop: px(s.headingMarginTop.h1),
		},
		[`${selector} > ${notHeading} + h2`]: {
			marginTop: px(s.headingMarginTop.h2),
		},
		[`${selector} > ${notHeading} + h3`]: {
			marginTop: px(s.headingMarginTop.h3),
		},
		[`${selector} > ${notHeading} + h4`]: {
			marginTop: px(s.headingMarginTop.h4),
		},
	})
})

/**
 * Element styles + vertical rhythm for HTML rendered outside React typography
 * components (TipTap's ProseMirror tree, `@pierre/words` markdown output).
 *
 * Uses a flex column + `gap` stack so spacing doesn't depend on fragile
 * adjacent-sibling matching across incremental markdown blocks.
 */
export const proseHtml = memoize((size: ProseSize) => {
	const s = proseSpacing[size]
	const bodyBlock = textSizeStyles[proseStep(size, 0)]
	const h4Block = textSizeStyles[proseStep(size, 0)]
	const h3Block = textSizeStyles[proseStep(size, 1)]
	const h2Block = textSizeStyles[proseStep(size, 2)]
	const h1Block = textSizeStyles[proseStep(size, 3)]

	return style({
		display: "flex",
		flexDirection: "column",
		gap: px(s.blockGap),
		"& p": {
			...bodyBlock,
			fontWeight: 400,
			color: bodyColor,
			margin: 0,
			// Let paragraphs (and images inside them) shrink to the column
			// instead of forcing it wider than a flex item's min-content.
			minWidth: 0,
		},
		"& h1": {
			...h1Block,
			fontWeight: 700,
			color: headingColor,
			margin: 0,
		},
		"& h2": {
			...h2Block,
			fontWeight: 700,
			color: headingColor,
			margin: 0,
		},
		"& h3": {
			...h3Block,
			fontWeight: 600,
			color: headingColor,
			margin: 0,
		},
		"& h4": {
			...h4Block,
			fontWeight: 600,
			color: headingColor,
			margin: 0,
		},
		"& a": {
			fontWeight: 500,
			color: headingColor,
			textDecoration: "underline",
		},
		"& blockquote": {
			...bodyBlock,
			fontWeight: 500,
			fontStyle: "italic",
			color: quoteColor,
			borderLeft: `2px solid ${colors.accent[10]}`,
			paddingLeft: "12px",
			margin: 0,
		},
		"& ul, & ol": {
			...bodyBlock,
			fontWeight: 400,
			color: bodyColor,
			paddingInlineStart: px(s.listPadding),
			margin: 0,
			minWidth: 0,
			listStyleType: "none",
		},
		"& ol": {
			counterReset: "maui-ol",
		},
		"& ul > li, & ol > li": {
			position: "relative",
		},
		"& ul > li::before": {
			content: '"•"',
			position: "absolute",
			left: px(-s.listPadding),
			width: px(s.listPadding),
			color: colors.gray[11],
			textAlign: "center",
		},
		"& ol > li": {
			counterIncrement: "maui-ol",
		},
		"& ol > li::before": {
			content: 'counter(maui-ol) "."',
			position: "absolute",
			left: px(-s.listPadding),
			width: px(s.listPadding),
			color: colors.gray[11],
			textAlign: "right",
			paddingRight: "0.4em",
			boxSizing: "border-box",
		},
		// One gap between items at any depth, including through editor node views.
		"& li + li, & li ul, & li ol": {
			marginTop: px(s.listItemGap),
		},
		"& li > p + p": {
			marginTop: px(s.blockGap),
		},
		"& strong": { fontWeight: 600 },
		"& em": { fontStyle: "italic" },
		"& code": {
			...monoFontStyle,
			fontSize: "0.875em",
		},
		"& pre, & .maui-code-block": {
			margin: 0,
			overflowX: "auto",
			minWidth: 0,
		},
		"& hr": {
			border: "none",
			borderTop: `1px solid ${colors.gray[6]}`,
			margin: 0,
		},
		"& table": {
			margin: 0,
			width: "100%",
			borderCollapse: "collapse",
			borderSpacing: 0,
		},
		"& th, & td": {
			...bodyBlock,
			padding: "6px 9px",
			borderBottom: `1px solid ${borderColor.border}`,
			fontVariantNumeric: "tabular-nums",
			textAlign: "left",
			verticalAlign: "middle",
		},
		"& th": {
			fontWeight: 500,
			color: colors.gray[11],
		},
		"& tr:last-child td": {
			borderBottom: "none",
		},
		"& img": {
			maxWidth: "100%",
			height: "auto",
			borderRadius: "6px",
		},
	})
})

/** Fade list markers in with `@pierre/words` token animation while streaming. */
export const proseStreamingMarkers = style({
	"& li::before": {
		animation: `markdown-fade-in ${motionDuration.fast}ms ${motionEasing.out} both`,
	},
})
