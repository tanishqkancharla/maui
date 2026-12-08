import * as stylex from "@stylexjs/stylex"
import { useState } from "react"
import { Button } from "../components/Button"
import { Crossfade } from "../components/Crossfade"
import { Prose } from "../components/Prose"
import { Text } from "../components/Text"
import { H2, H3, Link, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import { space } from "../tokens/tokens.stylex"
import { Panel } from "./Panel"

/*
  Dialkit studio (dormant). Uncomment the imports and CrossfadeStudioDials,
  then restore the nav item in Maui.tsx, to tune Crossfade live again.

  npm install dialkit  (already in devDependencies)

  import {
    DialRoot,
    DialStore,
    useDialKitController,
    type EasingConfig,
    type SpringConfig,
    type TransitionConfig,
  } from "dialkit"
  import "dialkit/styles.css"
  import type { Transition } from "motion/react"
  import { useTheme } from "../theme/ThemeContext"
  import { motionTransition } from "../styles/motion"
  import { type CrossfadeDirection } from "../components/Crossfade"

  Motion is internal to Crossfade now:
  enter base out (400ms), exit fast out (160ms),
  mode sync, offset spacing 6, clip.
*/

const slides = [
	{
		id: "inbox",
		title: "Inbox",
		body: "Unread mail waits in a single stream, newest first.",
	},
	{
		id: "calendar",
		title: "Calendar",
		body: "The week view keeps today pinned to the first column.",
	},
	{
		id: "notes",
		title: "Notes",
		body: "A quiet page for drafting, without extra chrome.",
	},
	{
		id: "search",
		title: "Search",
		body: "Jump to a person, file, or a recent thread.",
	},
] as const

const progressLabels = [
	"Connecting",
	"Fetching mail",
	"Decrypting",
	"Indexing",
] as const

const styles = stylex.create({
	page: {
		paddingBottom: space.s16,
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		width: "100%",
		maxWidth: "100%",
		minWidth: 0,
	},
	previewColumn: {
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		minWidth: 0,
	},
	card: {
		minHeight: 108,
	},
	progressLabel: {
		minHeight: 40,
		textAlign: "center",
		maxWidth: "36ch",
	},
})

export function CrossfadeStudioPage() {
	return (
		<div {...stylex.props(styles.page)}>
			<Prose>
				<H2>Crossfade studio</H2>
				<P>
					Dialkit is commented out. The timing that landed here is now
					the Crossfade component default — play with it on{" "}
					<Link href="/components/crossfade">the Crossfade page</Link>.
				</P>
			</Prose>
			<CrossfadeStudioPreview />
		</div>
	)
}

function CrossfadeStudioPreview() {
	const [index, setIndex] = useState(0)
	const [labelIndex, setLabelIndex] = useState(0)
	const slide = slides[index] ?? slides[0]
	const progressLabel = progressLabels[labelIndex] ?? progressLabels[0]

	return (
		<div {...stylex.props(styles.previewColumn)}>
			<H3>Preview</H3>
			<Panel>
				<Flex column gap={6}>
					<Flex row gap={4} alignItems="center">
						<Button
							onClick={() =>
								setIndex((current) => (current + 1) % slides.length)
							}
						>
							Next view
						</Button>
						<Text size="sm" color="lowContrast">
							{slide.title}
						</Text>
					</Flex>
					<Flex
						column
						p={6}
						shadow="subtle"
						radius="sm"
						style={styles.card}
					>
						<Crossfade contentKey={slide.id}>
							<Flex column gap={3}>
								<Text size="lg" fontWeight={600}>
									{slide.title}
								</Text>
								<Text color="lowContrast">{slide.body}</Text>
							</Flex>
						</Crossfade>
					</Flex>
				</Flex>
			</Panel>

			<H3>Progress labels</H3>
			<P>
				LoadingScreen uses Crossfade this way for status text. Empty
				until you start a load — here the first label is already on
				screen so you can feel the swap.
			</P>
			<Panel>
				<Flex column gap={6} alignItems="center">
					<Button
						onClick={() =>
							setLabelIndex(
								(current) => (current + 1) % progressLabels.length,
							)
						}
					>
						Next label
					</Button>
					<Flex column style={styles.progressLabel}>
						<Crossfade direction="up" contentKey={progressLabel}>
							<Text size="sm" color="lowContrast">
								{progressLabel}...
							</Text>
						</Crossfade>
					</Flex>
				</Flex>
			</Panel>
		</div>
	)
}
