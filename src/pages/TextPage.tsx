import * as stylex from "@stylexjs/stylex"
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
import { Text } from "../components/Text"
import { H2, H3, H4, Link, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import type {
	TextColor,
	TextSize,
	TextWeight,
} from "../styles/typographyScale"
import { colors } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const textPageStyles = stylex.create({
	panelTop: {
		marginTop: 16,
	},
	onAccentChip: {
		backgroundColor: colors.accent9,
		paddingBlock: 2,
		paddingInline: 6,
	},
})

export function TextPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Text</H2>
			<P>
				<Code>Text</Code> is a <Code>span</Code> whose type styles are set as
				attributes. It uses Maui&apos;s StyleX typography tokens (
				<Code>fontSize</Code>, <Code>lineHeight</Code>, <Code>fonts</Code>) —
				the same scale documented on the Text token page.
			</P>

			<H3>Attributes</H3>
			<Table aria-label="Text attributes">
				<TableHeader>
					<TableHead isRowHeader>Attribute</TableHead>
					<TableHead>Values</TableHead>
					<TableHead>Default</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>size</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"`}
							</Code>
						</TableCell>
						<TableCell>
							<Code>md</Code>
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>fontWeight</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>{`400 | 500 | 600 | 700`}</Code>
						</TableCell>
						<TableCell>
							<Code>400</Code>
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>color</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"lowContrast" | "highContrast" | "accent" | "onAccent"`}
							</Code>
						</TableCell>
						<TableCell>
							<Code>highContrast</Code>
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>monospace</Code>
						</TableCell>
						<TableCell>
							<Code>boolean</Code>
						</TableCell>
						<TableCell>
							<Code>false</Code>
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>tabular</Code>
						</TableCell>
						<TableCell>
							<Code>boolean</Code>
						</TableCell>
						<TableCell>
							<Code>false</Code>
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<H4>Default</H4>
			<CodeBlock lang="tsx">{`<Text>Readable body copy</Text>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Text>Readable body copy</Text>
			</Panel>

			<H4>Sizes</H4>
			<CodeBlock lang="tsx">{`<Text size="xs">Caption</Text>
<Text size="lg" fontWeight={600}>Title</Text>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Flex column gap={4}>
					{sizes.map((size) => (
						<Text key={size} size={size}>
							{`${size} · Computers started as room-sized machines.`}
						</Text>
					))}
				</Flex>
			</Panel>

			<H4>Weight</H4>
			<CodeBlock lang="tsx">{`<Text fontWeight={600}>Semibold label</Text>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Flex column gap={2}>
					{weights.map((fontWeight) => (
						<Text key={fontWeight} fontWeight={fontWeight}>
							{`${fontWeight} · Readable heading`}
						</Text>
					))}
				</Flex>
			</Panel>

			<H4>Color</H4>
			<CodeBlock lang="tsx">{`<Text color="lowContrast">Secondary</Text>
<Text color="accent" fontWeight={500}>Selected</Text>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Flex column gap={2}>
					{colorsExamples.map((color) => (
						<Text
							key={color}
							color={color}
							style={
								color === "onAccent" ? textPageStyles.onAccentChip : undefined
							}
						>
							{color}
						</Text>
					))}
				</Flex>
			</Panel>

			<H4>Tabular</H4>
			<P>
				<Code>tabular</Code> sets{" "}
				<Code>font-variant-numeric: tabular-nums</Code> so digits keep a fixed
				advance. NumberField, TableHead, and TableCell turn this on by default.
				Body copy and Prose stay off.
			</P>
			<CodeBlock lang="tsx">{`<Text tabular>111,111.00</Text>
<Text tabular>888,888.00</Text>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Flex row gap={8}>
					<Flex column gap={1}>
						<Text size="xs" color="lowContrast">
							proportional
						</Text>
						<Text>111,111.00</Text>
						<Text>888,888.00</Text>
					</Flex>
					<Flex column gap={1}>
						<Text size="xs" color="lowContrast">
							tabular
						</Text>
						<Text tabular>111,111.00</Text>
						<Text tabular>888,888.00</Text>
					</Flex>
				</Flex>
			</Panel>

			<H4>Monospace</H4>
			<P>
				<Code>monospace</Code> switches to{" "}
				<Link href="https://commitmono.com/">Commit Mono</Link> with tabular
				numerals and smart kerning (OpenType <Code>ss05</Code>), matching{" "}
				<Code>textStyles.mono</Code>.
			</P>
			<CodeBlock lang="tsx">{`<Text size="lg" monospace>
	Commit Mono: Normal programming typeface
</Text>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Flex column gap={4}>
					<Text size="lg" monospace>
						Commit Mono: Normal programming typeface
					</Text>
					<Text size="xs" monospace>
						const greeting = "hello"
					</Text>
				</Flex>
			</Panel>

			<H4>Inline</H4>
			<P>
				Because <Code>Text</Code> is a span, it can emphasize a run inside
				another sentence.
			</P>
			<CodeBlock lang="tsx">{`<P>
	Use <Text fontWeight={600}>semibold</Text> or{" "}
	<Text color="accent">accent</Text> on a word.
</P>`}</CodeBlock>
			<Panel style={textPageStyles.panelTop}>
				<Text>
					Use <Text fontWeight={600}>semibold</Text> or{" "}
					<Text color="accent">accent</Text> on a word without breaking the
					line.
				</Text>
			</Panel>
		</Prose>
	)
}

const sizes: TextSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"]
const weights: TextWeight[] = [400, 500, 600, 700]
const colorsExamples: TextColor[] = [
	"lowContrast",
	"highContrast",
	"accent",
	"onAccent",
]
