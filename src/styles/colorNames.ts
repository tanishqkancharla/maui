export const scaleSteps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const
export type ColorScaleStep = (typeof scaleSteps)[number]

export const paletteNames = [
	"gray",
	"mauve",
	"slate",
	"sage",
	"olive",
	"sand",
	"tomato",
	"red",
	"ruby",
	"crimson",
	"pink",
	"plum",
	"purple",
	"violet",
	"iris",
	"indigo",
	"blue",
	"cyan",
	"teal",
	"jade",
	"green",
	"grass",
	"bronze",
	"gold",
	"brown",
	"orange",
	"amber",
	"yellow",
	"lime",
	"mint",
	"sky",
] as const

export type PaletteName = (typeof paletteNames)[number]

export const colorNames = ["accent", ...paletteNames] as const
export type ColorName = (typeof colorNames)[number]
