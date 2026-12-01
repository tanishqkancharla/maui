import { style } from "purse-styles"
import { memoize } from "../utils/memoize"

/**
 * Maui motion curves (non-overshooting soft close):
 * - `out`: elements appearing or disappearing (Tooltip, Dialog, Crossfade, Checkbox, Radio, fades)
 * - `inOut`: elements already visible on screen moving from A to B (Switch, Select, Button pending, AiChat send)
 */
const easingTuple = {
	out: [0.2, 0.8, 0, 1] as const,
	inOut: [0.15, 0.55, 0, 1] as const,
} as const

export const motionDuration = {
	/** ~80ms perceived: controls, exits, fades, reduced motion. */
	fast: 160,
	/** ~200ms perceived: overlays, Crossfade, Button pending, AiChat send. */
	base: 400,
	/** ~400ms perceived: deliberate long-travel inOut moves. */
	slow: 800,
} as const

export type MotionSpeed = keyof typeof motionDuration
export type MotionEase = keyof typeof easingTuple

export const motionEasing = {
	out: `cubic-bezier(${easingTuple.out.join(", ")})`,
	inOut: `cubic-bezier(${easingTuple.inOut.join(", ")})`,
} as const

/** Framer Motion (`motion/react`) transition helper using Maui's shared curves and speeds. */
export function motionTransition(
	speed: MotionSpeed = "fast",
	ease: MotionEase = "out",
) {
	return {
		duration: motionDuration[speed] / 1000,
		ease: easingTuple[ease],
	} as const
}

/** Critically damped physics spring reserved for velocity-driven drag release (Drawer). */
export function dragSpring(velocity = 0) {
	return {
		type: "spring" as const,
		stiffness: 500,
		damping: 45,
		mass: 1,
		velocity,
		restDelta: 0.5,
		restSpeed: 15,
	}
}

export const motion = {
	/** Fast appear/disappear CSS transition (`160ms out`). */
	fast: memoize((...properties: string[]) =>
		style({
			transition: properties
				.map(
					(property) =>
						`${property} ${motionDuration.fast}ms ${motionEasing.out}`,
				)
				.join(", "),
		}),
	),
	/** Base appear/disappear CSS transition (`400ms out`). */
	base: memoize((...properties: string[]) =>
		style({
			transition: properties
				.map(
					(property) =>
						`${property} ${motionDuration.base}ms ${motionEasing.out}`,
				)
				.join(", "),
		}),
	),
	/** On-screen A->B move CSS transition (`inOut` at chosen speed). */
	move: memoize((speed: MotionSpeed, ...properties: string[]) =>
		style({
			transition: properties
				.map(
					(property) =>
						`${property} ${motionDuration[speed]}ms ${motionEasing.inOut}`,
				)
				.join(", "),
		}),
	),
} as const
