import { style, useStyles } from "purse-styles"
import { avatar } from "../tokens/avatar"
import { colors } from "../tokens/colors"
import { radius } from "../tokens/radius"
import { text } from "../tokens/text"
import { memoize } from "../utils/memoize"

export type AvatarSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl"

type AvatarProps = {
	name: string
	size?: AvatarSize
	className?: string
}

const avatarPalette = [
	{ background: colors.accent[4], color: colors.accent[11] },
	{
		background: avatar.green.background,
		color: avatar.green.foreground,
	},
	{
		background: avatar.orange.background,
		color: avatar.orange.foreground,
	},
	{
		background: avatar.pink.background,
		color: avatar.pink.foreground,
	},
] as const

// Avatar dimensions correspond to the text-size scale, so an avatar sits
// naturally next to text of the same size. "sm" is the common 18px size.
const avatarDimensions: Record<AvatarSize, string> = {
	"2xs": "14px",
	xs: "16px",
	sm: "18px",
	md: "20px",
	lg: "24px",
	xl: "32px",
}

// Initials sit well below the box size so they read as a compact monogram
// rather than filling the circle.
const avatarInitialsFontSize: Record<AvatarSize, string> = {
	"2xs": "6px",
	xs: "7px",
	sm: "8px",
	md: "9px",
	lg: "10px",
	xl: "13px",
}

function initials(name: string) {
	return name
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("")
}

function avatarColorIndex(seed: string) {
	let hash = 0
	for (let index = 0; index < seed.length; index += 1) {
		hash = seed.charCodeAt(index) + ((hash << 5) - hash)
	}
	return Math.abs(hash) % avatarPalette.length
}

function avatarPaletteForSeed(seed: string) {
	const index = avatarColorIndex(seed)
	if (index === 0) return avatarPalette[0]
	if (index === 1) return avatarPalette[1]
	if (index === 2) return avatarPalette[2]
	return avatarPalette[3]
}

const avatarClass = memoize((seed: string, size: AvatarSize) => {
	const palette = avatarPaletteForSeed(seed)

	return style(text({ size: "2xs", fontWeight: 600, color: "highContrast" }), radius.circle, {
		display: "grid",
		placeItems: "center",
		flexShrink: 0,
		width: avatarDimensions[size],
		height: avatarDimensions[size],
		fontSize: avatarInitialsFontSize[size],
		lineHeight: 1,
		backgroundColor: palette.background,
		color: palette.color,
	})
})

// The grid centers the line box, which includes the font's descent, so
// capitals rode high. Trimming to cap height centers the letters themselves.
// text-box applies to block containers, not to the grid itself.
const initialsClass = style({
	display: "block",
	textBox: "trim-both cap alphabetic",
})

/** `root` on the outer `<span>` (circle; colors seeded from `name`, dimensions from `size`, no state); `initials` on the inner `<span>` holding the letters. */
export const avatarStyles = {
	root: memoize(({ name, size = "sm" }: { name: string; size?: AvatarSize }) =>
		avatarClass(name, size),
	),
	initials: initialsClass,
} as const

export function Avatar({ name, size = "sm", className }: AvatarProps) {
	const avatarClassName = useStyles(avatarStyles.root({ name, size }))
	const initialsClassName = useStyles(avatarStyles.initials)

	return (
		<span
			className={joinClassNames(avatarClassName, className)}
			aria-hidden="true"
		>
			<span className={initialsClassName}>{initials(name)}</span>
		</span>
	)
}

function joinClassNames(...classNames: Array<string | undefined>) {
	return classNames.filter(Boolean).join(" ")
}
