import * as stylex from "@stylexjs/stylex"
import type React from "react"
import { Button } from "../components/Button"
import { Prose } from "../components/Prose"
import { Tooltip } from "../components/Tooltip"
import { H2, H3, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import {
	Archive,
	Clock,
	DotsHorizontal,
	Envelope,
	Pin,
	Search,
	Star,
	Trash,
} from "../icons"
import { elevationStyles } from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"

const styles = stylex.create({
	toolbar: {
		borderRadius: radius.sm,
		display: "flex",
		alignItems: "center",
		gap: space.s1,
		paddingTop: space.s1,
		paddingRight: space.s1,
		paddingBottom: space.s1,
		paddingLeft: space.s1,
		backgroundColor: colors.bgElement,
		width: "fit-content",
	},
	toolbarDivider: {
		width: 1,
		height: 18,
		marginLeft: 4,
		marginRight: 4,
		backgroundColor: colors.gray6,
	},
})

export function TooltipPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Tooltip</H2>
			<P>
				Tooltips show after a short warmup delay on hover, or immediately on
				keyboard focus. Press Escape to dismiss.
			</P>
			<Flex row alignItems="center" gap={4}>
				<Tooltip content="Shown above the trigger" placement="top">
					<Button>Top</Button>
				</Tooltip>
				<Tooltip content="Shown below the trigger" placement="bottom">
					<Button>Bottom</Button>
				</Tooltip>
				<Tooltip content="Shown to the left" placement="left">
					<Button>Left</Button>
				</Tooltip>
				<Tooltip content="Shown to the right" placement="right">
					<Button>Right</Button>
				</Tooltip>
				<Tooltip content="No warmup delay" delay={0}>
					<Button>Instant</Button>
				</Tooltip>
				<Tooltip
					content="Tooltips can hold longer descriptions, and they wrap once they hit the max width."
					placement="bottom"
				>
					<Button>Long content</Button>
				</Tooltip>
			</Flex>

			<H3>Toolbar of actions</H3>
			<P>
				Icon-only actions rely on tooltips to explain themselves. Once one
				tooltip is open, moving across the bar shows the rest immediately. Tab
				through the toolbar to see tooltips appear instantly on keyboard focus.
			</P>
			<Toolbar />
		</Prose>
	)
}

type ToolbarAction = {
	label: string
	icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}

const messageActions: ToolbarAction[] = [
	{ label: "Star thread", icon: Star },
	{ label: "Archive thread", icon: Archive },
	{ label: "Delete thread", icon: Trash },
	{ label: "Mark unread", icon: Envelope },
	{ label: "Snooze thread", icon: Clock },
]

const utilityActions: ToolbarAction[] = [
	{ label: "Pin thread", icon: Pin },
	{ label: "Search in thread", icon: Search },
	{ label: "More actions", icon: DotsHorizontal },
]

function Toolbar() {
	return (
		<div
			role="toolbar"
			aria-label="Thread actions"
			{...stylex.props(elevationStyles.subtle, styles.toolbar)}
		>
			{messageActions.map((action) => (
				<ToolbarButton key={action.label} action={action} />
			))}
			<span {...stylex.props(styles.toolbarDivider)} aria-hidden="true" />
			{utilityActions.map((action) => (
				<ToolbarButton key={action.label} action={action} />
			))}
		</div>
	)
}

function ToolbarButton(props: { action: ToolbarAction }) {
	const { label, icon: Icon } = props.action

	return (
		<Tooltip content={label} placement="bottom" delay={400}>
			<Button variant="quiet" aria-label={label}>
				<Icon />
			</Button>
		</Tooltip>
	)
}
