import * as stylex from "@stylexjs/stylex"
import type React from "react"
import { iconSize } from "../tokens/tokens.stylex"
import { cls } from "../utils/cls"

/** Icon t-shirt scale (`2xs`–`xl`), pairing with the base `text` steps. */
export type IconSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl"

export type IconProps = React.SVGProps<SVGSVGElement> & {
	size?: IconSize
}

// Icons and controls can come from separately compiled package entries.
const MAUI_ICON = Symbol.for("@tanishqkancharla/maui.icon")

type MauiIconComponent = React.ComponentType<IconProps> & {
	[MAUI_ICON]?: true
}

export function isMauiIcon(type: unknown): type is MauiIconComponent {
	return (
		typeof type === "function" &&
		(type as MauiIconComponent)[MAUI_ICON] === true
	)
}

const styles = stylex.create({
	base: {
		flexShrink: 0,
	},
})

const sizeStyles = stylex.create({
	"2xs": { width: iconSize["2xs"], height: iconSize["2xs"] },
	xs: { width: iconSize.xs, height: iconSize.xs },
	sm: { width: iconSize.sm, height: iconSize.sm },
	md: { width: iconSize.md, height: iconSize.md },
	lg: { width: iconSize.lg, height: iconSize.lg },
	xl: { width: iconSize.xl, height: iconSize.xl },
})

export function createIcon(
	displayName: string,
	Svg: React.ComponentType<React.SVGProps<SVGSVGElement>>,
) {
	function Icon({
		size = "sm",
		width,
		height,
		className,
		style,
		...props
	}: IconProps) {
		const useTokenSize = width === undefined && height === undefined
		const sx = stylex.props(styles.base, useTokenSize && sizeStyles[size])
		return (
			<Svg
				{...props}
				width={width}
				height={height}
				className={cls(sx.className, className)}
				style={style ? { ...sx.style, ...style } : sx.style}
			/>
		)
	}
	Icon.displayName = displayName
	;(Icon as MauiIconComponent)[MAUI_ICON] = true
	return Icon
}
