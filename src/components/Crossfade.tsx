import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type { Key, ReactNode } from "react"
import {
	AnimatePresence,
	motion,
	useReducedMotion,
	type Transition,
	type Variants,
} from "motion/react"
import { motionTransition } from "../styles/motion"

export type CrossfadeDirection = "up" | "down" | "left" | "right"

export type CrossfadeProps = {
	children: ReactNode
	/**
	 * Axis the outgoing view travels along as it fades out. Incoming view
	 * enters from the opposite side. Omit for an in-place opacity fade at
	 * the same position.
	 */
	direction?: CrossfadeDirection
	/**
	 * Identity of the current view. When this changes, the previous children
	 * fade out, then the new children fade in. Do not put `key` on
	 * `Crossfade` itself, which remounts the wrapper and skips the exit.
	 */
	contentKey: Key
	style?: StyleXStyles
}

// Animation travel stays fixed across platform scales.
const OFFSET_PX = 12

const enterTransition: Transition = motionTransition("base", "out")
const exitTransition: Transition = motionTransition("fast", "out")

function shift(
	direction: CrossfadeDirection,
	sign: 1 | -1,
): { x: number; y: number } {
	const distance = OFFSET_PX * sign
	switch (direction) {
		case "up":
			return { x: 0, y: -distance }
		case "down":
			return { x: 0, y: distance }
		case "left":
			return { x: -distance, y: 0 }
		case "right":
			return { x: distance, y: 0 }
	}
}

const travelVariants: Variants = {
	initial: (direction: CrossfadeDirection) => ({
		opacity: 0,
		...shift(direction, -1),
	}),
	animate: {
		opacity: 1,
		x: 0,
		y: 0,
	},
	exit: (direction: CrossfadeDirection) => ({
		opacity: 0,
		...shift(direction, 1),
		transition: exitTransition,
	}),
}

const fadeVariants: Variants = {
	initial: { opacity: 0, x: 0, y: 0 },
	animate: { opacity: 1, x: 0, y: 0 },
	exit: { opacity: 0, x: 0, y: 0, transition: exitTransition },
}

const styles = stylex.create({
	root: {
		position: "relative",
		display: "grid",
		overflow: "hidden",
	},
	layer: {
		gridRowStart: 1,
		gridColumnStart: 1,
		minWidth: 0,
	},
})

/**
 * When `contentKey` changes, fade the previous view out and the next in.
 * Omit `direction` for an in-place opacity fade. Pass a direction to slide
 * the outgoing view that way and enter the replacement from the opposite side.
 */
export function Crossfade({
	children,
	direction,
	contentKey,
	style,
}: CrossfadeProps) {
	const reduceMotion = useReducedMotion()
	const slide = Boolean(direction) && !reduceMotion
	const variants = slide ? travelVariants : fadeVariants

	return (
		<div {...stylex.props(styles.root, style)} data-direction={direction}>
			<AnimatePresence mode="sync" initial={false} custom={direction}>
				<motion.div
					key={contentKey}
					{...stylex.props(styles.layer)}
					custom={direction}
					variants={variants}
					initial="initial"
					animate="animate"
					exit="exit"
					transition={enterTransition}
				>
					{children}
				</motion.div>
			</AnimatePresence>
		</div>
	)
}
