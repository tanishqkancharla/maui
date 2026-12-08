import * as stylex from "@stylexjs/stylex"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	space,
} from "../tokens/tokens.stylex"

export const navigationItemStyles = stylex.create({
	item: {
		paddingInline: space.s4,
		paddingBlock: space.s2,
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
		color: {
			default: colors.textHighContrast,
			":hover": colors.textHighContrast,
		},
		borderRadius: radius.sm,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		outline: "none",
		cursor: "default",
		userSelect: "none",
		backgroundColor: {
			default: null,
			":hover": colors.bgElementHover,
		},
	},
	active: {
		color: {
			default: colors.accent11,
			":hover": colors.accent12,
		},
		fontWeight: 500,
	},
})

export const navigationItem = navigationItemStyles.item
