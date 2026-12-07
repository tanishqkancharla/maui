export const textSizes = [
	"2xs",
	"xs",
	"sm",
	"md",
	"lg",
	"xl",
	"2xl",
	"3xl",
] as const

export type TextSize = (typeof textSizes)[number]
export type TextWeight = 400 | 500 | 600 | 700
export type TextColor = "lowContrast" | "highContrast" | "accent" | "onAccent"

export type ProseSize = "sm" | "md" | "lg"

export type ProseSpacing = {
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
