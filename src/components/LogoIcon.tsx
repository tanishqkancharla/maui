import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type { IconSize } from "../icons/createIcon"
import { iconSize } from "../tokens/tokens.stylex"

export type LogoIconProps = {
	src: string
	size?: IconSize
	alt?: string
	style?: StyleXStyles
}

const styles = stylex.create({
	logo: {
		display: "block",
		boxSizing: "border-box",
		objectFit: "contain",
		flexShrink: 0,
	},
})

const sizeStyles = stylex.create({
	"2xs": {
		width: iconSize["2xs"],
		height: iconSize["2xs"],
		paddingTop: `calc(${iconSize["2xs"]} / 9)`,
		paddingRight: `calc(${iconSize["2xs"]} / 9)`,
		paddingBottom: `calc(${iconSize["2xs"]} / 9)`,
		paddingLeft: `calc(${iconSize["2xs"]} / 9)`,
	},
	xs: {
		width: iconSize.xs,
		height: iconSize.xs,
		paddingTop: `calc(${iconSize.xs} / 9)`,
		paddingRight: `calc(${iconSize.xs} / 9)`,
		paddingBottom: `calc(${iconSize.xs} / 9)`,
		paddingLeft: `calc(${iconSize.xs} / 9)`,
	},
	sm: {
		width: iconSize.sm,
		height: iconSize.sm,
		paddingTop: `calc(${iconSize.sm} / 9)`,
		paddingRight: `calc(${iconSize.sm} / 9)`,
		paddingBottom: `calc(${iconSize.sm} / 9)`,
		paddingLeft: `calc(${iconSize.sm} / 9)`,
	},
	md: {
		width: iconSize.md,
		height: iconSize.md,
		paddingTop: `calc(${iconSize.md} / 9)`,
		paddingRight: `calc(${iconSize.md} / 9)`,
		paddingBottom: `calc(${iconSize.md} / 9)`,
		paddingLeft: `calc(${iconSize.md} / 9)`,
	},
	lg: {
		width: iconSize.lg,
		height: iconSize.lg,
		paddingTop: `calc(${iconSize.lg} / 9)`,
		paddingRight: `calc(${iconSize.lg} / 9)`,
		paddingBottom: `calc(${iconSize.lg} / 9)`,
		paddingLeft: `calc(${iconSize.lg} / 9)`,
	},
	xl: {
		width: iconSize.xl,
		height: iconSize.xl,
		paddingTop: `calc(${iconSize.xl} / 9)`,
		paddingRight: `calc(${iconSize.xl} / 9)`,
		paddingBottom: `calc(${iconSize.xl} / 9)`,
		paddingLeft: `calc(${iconSize.xl} / 9)`,
	},
})

/**
 * Brand artwork in an icon-sized box. Defaults to md (18px, or 24px at Large
 * scale). Padding is included in the box and scales with it: 2px at 18px.
 * An empty alt makes the logo decorative; provide alt for standalone images.
 */
export function LogoIcon({
	src,
	size = "md",
	alt = "",
	style,
}: LogoIconProps) {
	return (
		<img
			src={src}
			alt={alt}
			aria-hidden={alt === "" ? true : undefined}
			{...stylex.props(styles.logo, sizeStyles[size], style)}
		/>
	)
}
