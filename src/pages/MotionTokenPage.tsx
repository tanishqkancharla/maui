import * as stylex from "@stylexjs/stylex"
import { useState } from "react"
import { Button } from "../components/Button"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Prose } from "../components/Prose"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../components/Table"
import { H2, H3, P } from "../components/Typography"
import { motionDuration, motionEasing } from "../styles/motion"
import {
	colors,
	motion,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
	},
	controls: {
		display: "flex",
		gap: space.s4,
		flexWrap: "wrap",
	},
	card: {
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.sm,
		paddingTop: space.s4,
		paddingRight: space.s6,
		paddingBottom: space.s4,
		paddingLeft: space.s6,
		width: "fit-content",
		backgroundColor: colors.gray3,
		boxShadow: shadows.subtle,
	},
	moveCard: {
		transform: "translateX(0)",
		transitionProperty: "transform, box-shadow, background-color, border-color",
		transitionDuration: motion.base,
		transitionTimingFunction: motion.easeInOut,
	},
	moveCardMoved: {
		backgroundColor: colors.accentA4,
		borderColor: colors.accent8,
		boxShadow: shadows.medium,
		transform: "translateX(96px)",
	},
	appearCard: {
		opacity: 1,
		transform: "scale(1)",
		transitionProperty: "opacity, transform",
		transitionDuration: motion.base,
		transitionTimingFunction: motion.easeOut,
	},
	appearCardHidden: {
		opacity: 0,
		transform: "scale(0.96)",
	},
})

export function MotionTokenPage() {
	const [isMoved, setIsMoved] = useState(false)
	const [isShown, setIsShown] = useState(true)

	return (
		<Prose style={pageStyles.prose}>
			<H2>Motion</H2>
			<P>
				Maui uses two non-overshooting soft-close curves and three speeds, plus
				a velocity-driven drag spring for drawers. Use <Code>easeOut</Code> /{" "}
				<Code>out</Code> when something appears or disappears, and{" "}
				<Code>easeInOut</Code> / <Code>inOut</Code> when something already on
				screen moves from one place to another. Use <Code>motion.*</Code>{" "}
				constants from <Code>@tanishqkancharla/maui/tokens.stylex</Code> inside{" "}
				<Code>stylex.create</Code>, and <Code>motionTransition</Code> /{" "}
				<Code>dragSpring</Code> from <Code>@tanishqkancharla/maui</Code> for{" "}
				<Code>motion/react</Code>.
			</P>

			<H3>Values</H3>
			<Table aria-label="Motion tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					{motionRecipes.map((recipe) => (
						<TableRow key={recipe.name}>
							<TableCell>
								<Code>{recipe.name}</Code>
							</TableCell>
							<TableCell>
								<Code>{recipe.value}</Code>
							</TableCell>
							<TableCell>{recipe.use}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<H3>Example</H3>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { motionTransition } from "@tanishqkancharla/maui"
import { motion } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	// Appear / disappear (CSS)
	checkmark: {
		transitionProperty: "opacity, transform",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeOut,
	},
	// Move on screen (CSS)
	thumb: {
		transitionProperty: "transform",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeInOut,
	},
})

// Overlays and layout shifts (motion/react)
const dialogEnter = motionTransition("base", "out")
const buttonPending = motionTransition("base", "inOut")`}</CodeBlock>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.controls)}>
					<Button onClick={() => setIsMoved((value) => !value)}>
						Move (base · inOut)
					</Button>
					<Button onClick={() => setIsShown((value) => !value)}>
						{isShown ? "Hide" : "Show"} (base · out)
					</Button>
				</div>
				<div
					{...stylex.props(
						styles.card,
						styles.moveCard,
						isMoved && styles.moveCardMoved,
					)}
				>
					On-screen move ({motionDuration.base}ms inOut)
				</div>
				<div
					{...stylex.props(
						styles.card,
						styles.appearCard,
						!isShown && styles.appearCardHidden,
					)}
				>
					Appear / disappear ({motionDuration.base}ms out)
				</div>
			</Panel>
		</Prose>
	)
}

const motionRecipes = [
	{
		name: "motion.easeOut / motionEasing.out",
		value: motionEasing.out,
		use: "Appear and disappear: Tooltip, Dialog, Crossfade, Checkbox, Radio, fades.",
	},
	{
		name: "motion.easeInOut / motionEasing.inOut",
		value: motionEasing.inOut,
		use: "Move on screen: Switch thumb, Select chevron, Button pending, AI chat send.",
	},
	{
		name: "motion.fast / motionDuration.fast",
		value: `${motionDuration.fast}ms (~80ms feel)`,
		use: "Controls, overlay exits, streaming token fades, reduced motion.",
	},
	{
		name: "motion.base / motionDuration.base",
		value: `${motionDuration.base}ms (~200ms feel)`,
		use: "Tooltip and Dialog enter, Crossfade enter, Button pending, AI chat send.",
	},
	{
		name: "motion.slow / motionDuration.slow",
		value: `${motionDuration.slow}ms (~400ms feel)`,
		use: "Deliberate long-travel inOut choreography.",
	},
	{
		name: "motionTransition(speed, ease)",
		value: 'motionTransition("base", "out")',
		use: "Shared motion/react transition object.",
	},
	{
		name: "dragSpring(velocity)",
		value: "stiffness 500, damping 45",
		use: "Critically damped spring reserved for velocity-driven Drawer drag release.",
	},
] as const
