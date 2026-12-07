import * as stylex from "@stylexjs/stylex"

export const pageStyles = stylex.create({
	prose: {
		marginBottom: 32,
	},
	prosePadded: {
		paddingBottom: 32,
	},
	proseWide: {
		maxWidth: 1200,
		paddingBottom: 32,
	},
	wrap: {
		flexWrap: "wrap",
	},
	unionCode: {
		whiteSpace: "pre",
	},
})
