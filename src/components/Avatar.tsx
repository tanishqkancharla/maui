import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { colors, fonts, radiusStatic } from "../tokens/tokens.stylex"

export type AvatarSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl"

export type AvatarProps = {
	name: string
	size?: AvatarSize
	style?: StyleXStyles
}

const paletteKeys = ["accent", "green", "orange", "pink"] as const
type AvatarPaletteKey = (typeof paletteKeys)[number]

const styles = stylex.create({
	rootBase: {
		fontFamily: fonts.sans,
		fontWeight: 600,
		borderRadius: radiusStatic.circle,
		display: "grid",
		placeItems: "center",
		flexShrink: 0,
		lineHeight: 1,
	},
	// The grid centers the line box, which includes the font's descent, so
	// capitals rode high. Trimming to cap height centers the letters themselves.
	// text-box applies to block containers, not to the grid itself.
	initials: {
		display: "block",
		textBox: "trim-both cap alphabetic",
	},
})

const paletteStyles = stylex.create({
	accent: {
		backgroundColor: colors.accent4,
		color: colors.accent11,
	},
	green: {
		backgroundColor: colors.avatarGreenBg,
		color: colors.avatarGreenFg,
	},
	orange: {
		backgroundColor: colors.avatarOrangeBg,
		color: colors.avatarOrangeFg,
	},
	pink: {
		backgroundColor: colors.avatarPinkBg,
		color: colors.avatarPinkFg,
	},
})

// Avatar dimensions correspond to the text-size scale, so an avatar sits
// naturally next to text of the same size. "sm" is the common 18px size.
const sizeStyles = stylex.create({
	"2xs": { width: 14, height: 14, fontSize: 6 },
	xs: { width: 16, height: 16, fontSize: 7 },
	sm: { width: 18, height: 18, fontSize: 8 },
	md: { width: 20, height: 20, fontSize: 9 },
	lg: { width: 24, height: 24, fontSize: 10 },
	xl: { width: 32, height: 32, fontSize: 13 },
})

function initials(name: string) {
	return name
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("")
}

function avatarPaletteKey(seed: string): AvatarPaletteKey {
	let hash = 0
	for (let index = 0; index < seed.length; index += 1) {
		hash = seed.charCodeAt(index) + ((hash << 5) - hash)
	}
	return paletteKeys[Math.abs(hash) % paletteKeys.length] ?? "accent"
}

/** Static StyleX styles for `Avatar`. Pass to `stylex.props(...)`. */
export const avatarStyles = {
	root: ({ name, size = "sm" }: { name: string; size?: AvatarSize }) =>
		[
			styles.rootBase,
			paletteStyles[avatarPaletteKey(name)],
			sizeStyles[size],
		] as const,
	initials: styles.initials,
} as const

export function Avatar({ name, size = "sm", style }: AvatarProps) {
	return (
		<span
			{...stylex.props(
				styles.rootBase,
				paletteStyles[avatarPaletteKey(name)],
				sizeStyles[size],
				style,
			)}
			aria-hidden="true"
		>
			<span {...stylex.props(styles.initials)}>{initials(name)}</span>
		</span>
	)
}
