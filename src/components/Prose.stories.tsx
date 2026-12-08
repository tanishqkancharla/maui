import type { Meta, StoryObj } from "@storybook/react"
import { useState } from "react"
import { Button } from "./Button"
import { Code } from "./Code"
import { Prose } from "./Prose"
import { Text } from "./Text"
import { Blockquote, H1, H2, H3, Li, Link, Ol, P, Ul } from "./Typography"
import { Flex } from "./Utils"
import { proseSpacing, type ProseSize } from "../styles/typographyScale"

const meta: Meta<typeof Prose> = {
	title: "Typography/Prose",
	component: Prose,
}

export default meta
type Story = StoryObj<typeof Prose>

export const Default: Story = {
	name: "Prose (default md)",
	parameters: {
		docs: {
			description: {
				story:
					"Default md Prose uses the shared text scale (14/22px body, 22/30px H2, 30/36px H1) with 10px spacing between paragraphs, quotes, lists, and below headings.",
			},
		},
	},
	render: () => (
		<Prose size="md">
			<H1>Unified typography</H1>
			<P>
				Early computers were huge machines that filled entire rooms. Today,
				typography in <Code>Prose</Code> reads from the exact same{" "}
				<Code>text</Code> scale as standalone components.
			</P>
			<H2>One scale across UI and reading</H2>
			<P>
				Consecutive paragraphs now keep a clean 10px top margin instead of
				collapsing to 0px, with inline <Link href="#preview">links</Link>{" "}
				inheriting the active size.
			</P>
			<Blockquote>
				A blockquote keeps the same 10px spacing from neighboring paragraphs
				and lists, with its accent border flush to the reading column.
			</Blockquote>
			<H3>Shared rhythm</H3>
			<Ul>
				<Li>Bullet lists inherit the active Prose step and 10px block gap.</Li>
				<Li>
					Nested items stay compact using the size-scaled list item gap.
					<Ul>
						<Li>First sub-point</Li>
						<Li>Second sub-point</Li>
					</Ul>
				</Li>
			</Ul>
			<Ol>
				<Li>Pick sm, md, or lg on Prose to shift every element together.</Li>
				<Li>Override any single heading or paragraph with its size prop.</Li>
			</Ol>
		</Prose>
	),
}

export const Small: Story = {
	name: "size=\"sm\"",
	parameters: {
		docs: {
			description: {
				story: "Compact reading: sm body (13/20px), lg H2 (16/26px), 8px block gap.",
			},
		},
	},
	render: () => (
		<Prose size="sm">
			<H2>Compact reading</H2>
			<P>
				Small prose shifts down one step to <Code>sm</Code> (13/20px) with 8px
				block spacing for dense cards and sidebars.
			</P>
			<P>
				Heading bottom spacing matches paragraph spacing so sections feel tight
				and scannable.
			</P>
		</Prose>
	),
}

export const Medium: Story = {
	name: "size=\"md\" (default)",
	parameters: {
		docs: {
			description: {
				story:
					"Default reading: md body (14/22px), xl H2 (22/30px), 10px block gap — identical to standalone typography.",
			},
		},
	},
	render: () => (
		<Prose size="md">
			<H2>Standard reading</H2>
			<P>
				Medium uses the same <Code>md</Code> (14/22px) base as standalone
				typography, adding 80ch measure and 10px block rhythm.
			</P>
			<P>
				Moving a heading or paragraph in or out of default Prose no longer
				changes its font size or line height.
			</P>
		</Prose>
	),
}

export const Large: Story = {
	name: "size=\"lg\"",
	parameters: {
		docs: {
			description: {
				story:
					"Editorial reading: lg body (16/26px), 2xl H2 (30/36px), 16px block gap.",
			},
		},
	},
	render: () => (
		<Prose size="lg">
			<H2>Editorial reading</H2>
			<P>
				Large prose shifts up one step to <Code>lg</Code> (16/26px) with 16px
				block spacing for long-form articles.
			</P>
			<P>
				The 26px line height gives 16px body copy room to breathe across wider
				reading columns.
			</P>
		</Prose>
	),
}

export const LargeDark: Story = {
	name: "size=\"lg\" (dark)",
	parameters: {
		theme: "dark",
		docs: {
			description: {
				story: "Large editorial prose in dark mode (16/26px body, 30/36px H2, 16px block gap).",
			},
		},
	},
	render: () => (
		<Prose size="lg">
			<H2>Editorial reading</H2>
			<P>
				Large prose shifts up one step to <Code>lg</Code> (16/26px) with 16px
				block spacing for long-form articles.
			</P>
			<P>
				Heading bottom spacing matches paragraph spacing across light and dark
				themes.
			</P>
		</Prose>
	),
}

export const InteractiveSizes: Story = {
	name: "Interactive Prose switcher",
	parameters: {
		docs: {
			description: {
				story:
					"Click sm, md, or lg to compare scale stepping, 8/10/16px block gaps, and an explicit size override.",
			},
		},
	},
	render: function InteractiveProseDemo() {
		const [size, setSize] = useState<ProseSize>("md")
		const s = proseSpacing[size]

		return (
			<Flex column gap={4}>
				<Flex row gap={2} alignItems="center">
					{(["sm", "md", "lg"] as const).map((option) => (
						<Button
							key={option}
							size="sm"
							variant={size === option ? "primary" : "default"}
							onPress={() => setSize(option)}
						>
							{option}
						</Button>
					))}
					<Text size="xs" color="lowContrast">
						blockGap: {s.blockGap}px · H2 top: {s.headingMarginTop.h2}px
					</Text>
				</Flex>
				<Prose size={size}>
					<H1>Long-form article</H1>
					<P>
						This paragraph inherits <Code>size=&quot;{size}&quot;</Code> from{" "}
						<Code>Prose</Code> with {s.blockGap}px vertical rhythm.
					</P>
					<H2>Section break scales with size</H2>
					<P>
						Heading top margin grows across <Code>sm</Code> (24px),{" "}
						<Code>md</Code> (32px), and <Code>lg</Code> (40px), while bottom
						spacing matches the {s.blockGap}px paragraph gap.
					</P>
					<P size="xs">
						Explicit override: this caption sets size=&quot;xs&quot; directly on P.
					</P>
				</Prose>
			</Flex>
		)
	},
}

export const MarginRhythm: Story = {
	name: "Fixed margin rhythm",
	parameters: {
		docs: {
			description: {
				story:
					"Sibling H2, P, Blockquote, Ul, and Ol elements now keep 10px vertical rhythm (no class-level margin: 0 clobbering proseRhythm).",
			},
		},
	},
	render: () => (
		<Prose size="md">
			<H2>Sibling block spacing</H2>
			<P>First paragraph after heading (10px top margin).</P>
			<P>Second paragraph after paragraph (10px top margin — previously 0px).</P>
			<Blockquote>
				Blockquote after paragraph (10px top margin — previously 0px).
			</Blockquote>
			<Ul>
				<Li>Unordered list after blockquote (10px top margin — previously 0px).</Li>
				<Li>Second list item (6px list item gap).</Li>
			</Ul>
			<Ol>
				<Li>Ordered list after unordered list (10px top margin).</Li>
				<Li>Second ordered item (6px list item gap).</Li>
			</Ol>
		</Prose>
	),
}
