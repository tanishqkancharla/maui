import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { useEffect, useRef } from "react"
import type { IconSize } from "../icons/createIcon"
import { colors, iconSize } from "../tokens/tokens.stylex"

// Geometry is in a 24×24 viewBox. Spokes end this far from the center.
const VIEWBOX_CENTER = 12
const SPOKE_OUTER_RADIUS = 9.5
const SPOKE_COUNT = 8
const SPOKE_LENGTH = 2.75
const SPOKE_WIDTH = 2.5
const MIN_SPOKE_OPACITY = 0.15
const ROTATION_MS = 800

const SPOKE_TOP = VIEWBOX_CENTER - SPOKE_OUTER_RADIUS

// The top spoke leads; spokes counterclockwise from it fade toward the tail.
const spokes = Array.from({ length: SPOKE_COUNT }, (_, index) => {
	const distanceBehindHead = (SPOKE_COUNT - index) % SPOKE_COUNT
	return {
		angle: (index * 360) / SPOKE_COUNT,
		opacity:
			1 - (distanceBehindHead * (1 - MIN_SPOKE_OPACITY)) / (SPOKE_COUNT - 1),
	}
})

export type ActivityIndicatorVariant = "primary" | "accent" | "muted"

export type ActivityIndicatorProps = {
	/** Icon t-shirt size, or a custom CSS length. Defaults to 1em. */
	size?: IconSize | (string & {})
	variant?: ActivityIndicatorVariant
	style?: StyleXStyles
	"aria-label"?: string
}

const styles = stylex.create({
	root: {
		display: "inline-flex",
		verticalAlign: "-0.125em",
		flexShrink: 0,
	},
	customSize: (dimension: string) => ({
		width: dimension,
		height: dimension,
	}),
})

const variantStyles = stylex.create({
	primary: {
		color: "currentColor",
	},
	accent: {
		color: colors.accent10,
	},
	muted: {
		color: colors.gray11,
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

function isIconSize(value: string): value is IconSize {
	return Object.hasOwn(sizeStyles, value)
}

/**
 * iOS-style spinner: eight rounded spokes with a fading tail. The wheel
 * rotates in discrete 45° steps, like UIActivityIndicatorView, so the bright
 * spoke appears to hop clockwise.
 */
export function ActivityIndicator({
	size = "1em",
	variant = "accent",
	style,
	"aria-label": ariaLabel = "Loading",
}: ActivityIndicatorProps) {
	const svgRef = useRef<SVGSVGElement>(null)

	useEffect(() => {
		const animation = svgRef.current?.animate(
			[{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
			{
				duration: ROTATION_MS,
				iterations: Infinity,
				easing: `steps(${SPOKE_COUNT})`,
			},
		)
		return () => animation?.cancel()
	}, [])

	return (
		<span
			role="status"
			aria-label={ariaLabel}
			{...stylex.props(
				styles.root,
				variantStyles[variant],
				isIconSize(size) ? sizeStyles[size] : styles.customSize(size),
				style,
			)}
		>
			<svg
				ref={svgRef}
				aria-hidden="true"
				focusable="false"
				viewBox="0 0 24 24"
				width="100%"
				height="100%"
			>
				{spokes.map(({ angle, opacity }) => (
					<line
						key={angle}
						x1={VIEWBOX_CENTER}
						y1={SPOKE_TOP}
						x2={VIEWBOX_CENTER}
						y2={SPOKE_TOP + SPOKE_LENGTH}
						stroke="currentColor"
						strokeWidth={SPOKE_WIDTH}
						strokeLinecap="round"
						opacity={opacity}
						transform={`rotate(${angle} ${VIEWBOX_CENTER} ${VIEWBOX_CENTER})`}
					/>
				))}
			</svg>
		</span>
	)
}
