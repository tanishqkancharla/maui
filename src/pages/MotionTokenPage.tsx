import { useState } from "react"
import { style, useStyles } from "purse-styles"
import { Button } from "../components/Button"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../components/Table"
import { H2, H3, P } from "../components/Typography"
import { borderColor } from "../tokens/borders"
import { colors } from "../tokens/colors"
import {
	motion,
	motionDuration,
	motionEasing,
} from "../tokens/motion"
import { shadowVars } from "../tokens/shadow"
import { Panel } from "./Panel"

const moveCardClass = style(
	motion.move("base", "transform", "box-shadow", "background", "border-color"),
	{
		border: "1px solid",
		borderRadius: "4px",
		padding: "8px 12px",
		width: "fit-content",
	},
)

const appearCardClass = style(
	motion.base("opacity", "transform"),
	{
		border: "1px solid",
		borderRadius: "4px",
		padding: "8px 12px",
		width: "fit-content",
	},
)

export function MotionTokenPage() {
	const [isMoved, setIsMoved] = useState(false)
	const [isShown, setIsShown] = useState(true)
	const moveCardClassName = useStyles(moveCardClass)
	const appearCardClassName = useStyles(appearCardClass)

	return (
		<Prose style={pageStyles.prose}>
			<H2>Motion</H2>
			<P>
				Maui uses two non-overshooting soft-close curves and three speeds,
				plus a velocity-driven drag spring for drawers. Use <Code>out</Code>{" "}
				when something appears or disappears, and <Code>inOut</Code> when
				something already on screen moves from one place to another.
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
			<CodeBlock lang="tsx">{`import { motion, motionTransition } from "@tanishqkancharla/maui"

// Appear / disappear (CSS)
const checkmark = style(motion.fast("opacity", "transform"))

// Move on screen (CSS)
const thumb = style(motion.move("fast", "transform"))

// Overlays and layout shifts (motion/react)
const dialogEnter = motionTransition("base", "out")
const buttonPending = motionTransition("base", "inOut")`}</CodeBlock>

			<Panel
				style={{
					marginTop: "16px",
					display: "flex",
					flexDirection: "column",
					gap: "16px",
				}}
			>
				<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
					<Button onClick={() => setIsMoved((value) => !value)}>
						Move (base · inOut)
					</Button>
					<Button onClick={() => setIsShown((value) => !value)}>
						{isShown ? "Hide" : "Show"} (base · out)
					</Button>
				</div>
				<div
					className={moveCardClassName}
					style={{
						background: isMoved ? colors.accentAlpha[4] : colors.gray[3],
						borderColor: isMoved ? colors.accent[8] : borderColor.outline,
						boxShadow: isMoved ? shadowVars.medium : shadowVars.subtle,
						transform: isMoved ? "translateX(96px)" : "translateX(0)",
					}}
				>
					On-screen move ({motionDuration.base}ms inOut)
				</div>
				<div
					className={appearCardClassName}
					style={{
						background: colors.gray[3],
						borderColor: borderColor.outline,
						boxShadow: shadowVars.subtle,
						opacity: isShown ? 1 : 0,
						transform: isShown ? "scale(1)" : "scale(0.96)",
					}}
				>
					Appear / disappear ({motionDuration.base}ms out)
				</div>
			</Panel>
		</Prose>
	)
}

const motionRecipes = [
	{
		name: "motionEasing.out",
		value: motionEasing.out,
		use: "Appear and disappear: Tooltip, Dialog, Crossfade, Checkbox, Radio, fades.",
	},
	{
		name: "motionEasing.inOut",
		value: motionEasing.inOut,
		use: "Move on screen: Switch thumb, Select chevron, Button pending, AI chat send.",
	},
	{
		name: "motionDuration.fast",
		value: `${motionDuration.fast}ms (~80ms feel)`,
		use: "Controls, overlay exits, streaming token fades, reduced motion.",
	},
	{
		name: "motionDuration.base",
		value: `${motionDuration.base}ms (~200ms feel)`,
		use: "Tooltip and Dialog enter, Crossfade enter, Button pending, AI chat send.",
	},
	{
		name: "motionDuration.slow",
		value: `${motionDuration.slow}ms (~400ms feel)`,
		use: "Deliberate long-travel inOut choreography.",
	},
	{
		name: "motion.fast / motion.base / motion.move",
		value: 'motion.move("fast", "transform")',
		use: "Purse-styles CSS transition helpers.",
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
