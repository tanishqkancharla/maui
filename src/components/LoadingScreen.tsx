import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { motionTransition } from "../styles/motion"
import { textStyles } from "../styles/presets"
import { radius, space } from "../tokens/tokens.stylex"
import { ActivityIndicator } from "./ActivityIndicator"
import { Crossfade } from "./Crossfade"
import { Text } from "./Text"

const INDICATOR_DELAY_MS = 2000

export type LoadingScreenProps = {
	progressLabel?: string
	style?: StyleXStyles
}

function resolvedLabel(progressLabel: string | undefined) {
	const trimmed = progressLabel?.trim()
	return trimmed ? trimmed : undefined
}

const styles = stylex.create({
	root: {
		borderRadius: radius.lg,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		width: "100%",
		height: "100%",
		minWidth: 0,
		minHeight: 0,
		overflow: "hidden",
	},
	stack: {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		minWidth: 0,
	},
	labelSlot: {
		overflow: "hidden",
		width: "100%",
	},
	label: {
		paddingTop: space.s12,
		textAlign: "center",
		maxWidth: "36ch",
	},
})

/**
 * Full-size loading state. A `progressLabel` on the first render fades the
 * activity indicator and label in together. Without a label, the indicator
 * waits 2s before fading in; a label that arrives later animates in and
 * shifts the indicator so the pair stays centered.
 */
export function LoadingScreen({ progressLabel, style }: LoadingScreenProps) {
	const label = resolvedLabel(progressLabel)
	const [hadLabelAtStart] = useState(() => label !== undefined)
	const [showIndicator, setShowIndicator] = useState(hadLabelAtStart)
	const [showLabel, setShowLabel] = useState(hadLabelAtStart)
	const reduceMotion = useReducedMotion()
	const transition = motionTransition("fast", "out")

	useEffect(() => {
		if (hadLabelAtStart) {
			setShowLabel(label !== undefined)
			return
		}

		if (label !== undefined) {
			setShowIndicator(true)
			setShowLabel(true)
			return
		}

		if (showIndicator) return

		const timeoutId = window.setTimeout(() => {
			setShowIndicator(true)
		}, INDICATOR_DELAY_MS)

		return () => window.clearTimeout(timeoutId)
	}, [hadLabelAtStart, label, showIndicator])

	return (
		<div
			{...stylex.props(styles.root, style)}
			role="status"
			aria-live="polite"
			aria-busy="true"
		>
			<AnimatePresence>
				{showIndicator ? (
					<motion.div
						{...stylex.props(textStyles.base, styles.stack)}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={transition}
					>
						<ActivityIndicator
							size="1.25em"
							aria-label={label ?? "Loading"}
						/>
						<AnimatePresence initial={false}>
							{showLabel && label ? (
								<motion.div
									{...stylex.props(styles.labelSlot)}
									initial={
										reduceMotion
											? { opacity: 0 }
											: { opacity: 0, height: 0 }
									}
									animate={
										reduceMotion
											? { opacity: 1 }
											: { opacity: 1, height: "auto" }
									}
									exit={
										reduceMotion
											? { opacity: 0 }
											: { opacity: 0, height: 0 }
									}
									transition={transition}
								>
									<div {...stylex.props(styles.label)}>
										<Crossfade direction="up" contentKey={label}>
											<Text size="sm" fontWeight={500} color="accent">
												{label}
											</Text>
										</Crossfade>
									</div>
								</motion.div>
							) : null}
						</AnimatePresence>
					</motion.div>
				) : null}
			</AnimatePresence>
		</div>
	)
}
