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
import { H2, H3, P } from "../components/Typography"
import {
	colors,
	fontSize,
	lineHeight,
	radius,
	space,
} from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

type BorderExampleVariant =
	| "border"
	| "outline"
	| "accent"
	| "bottom"
	| "leftAccent"

const borderExamples: ReadonlyArray<{
	label: string
	variant: BorderExampleVariant
	use: string
}> = [
	{
		label: "colors.border",
		variant: "border",
		use: "Section breaks, table rows, and pane dividers.",
	},
	{
		label: "colors.outline",
		variant: "outline",
		use: "Panels, inputs, cards, and example surfaces.",
	},
	{
		label: "colors.accent8",
		variant: "accent",
		use: "Active or focused control outlines.",
	},
	{
		label: "borderBottom (colors.border)",
		variant: "bottom",
		use: "Pane headers and horizontal section breaks.",
	},
	{
		label: "Clipped left accent",
		variant: "leftAccent",
		use: "Decorative emphasis on rounded surfaces.",
	},
]

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
	},
	grid: {
		display: "grid",
		gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
		gap: space.s8,
	},
	exampleCard: {
		position: "relative",
		overflow: "hidden",
		borderRadius: radius.md,
		backgroundColor: colors.gray2,
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
		textAlign: "center",
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		color: colors.gray11,
	},
	leftAccentStrip: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
		width: 2,
		backgroundColor: colors.accent8,
		pointerEvents: "none",
	},
	singleEdge: {
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
		backgroundColor: colors.gray2,
		color: colors.gray12,
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
	},
})

const borderVariantStyles = stylex.create({
	border: {
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.border,
	},
	outline: {
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
	},
	accent: {
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.accent8,
	},
	bottom: {
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
	},
	leftAccent: {},
})

export function BordersTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Borders</H2>
			<P>
				Border colors live on <Code>colors</Code> from{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code> and are composed in{" "}
				<Code>stylex.create</Code> with explicit longhand{" "}
				<Code>borderWidth</Code>, <Code>borderStyle</Code>, and{" "}
				<Code>borderColor</Code> properties (or per-side longhands like{" "}
				<Code>borderBottomWidth</Code>). Neutral border tokens are derived from
				the foreground color at fixed opacities, matching the Craft Agents
				approach. For common flexbox surfaces, <Code>Flex</Code> also accepts{" "}
				<Code>border</Code>.
			</P>

			<H3>Values</H3>
			<Table aria-label="Border token values">
				<TableHeader>
					<TableHead isRowHeader>Token</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>colors.border</Code>
						</TableCell>
						<TableCell>
							<Code>foreground at 5% opacity</Code>
						</TableCell>
						<TableCell>
							Subtle hairline dividers, table rows, and pane headers.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.outline</Code>
						</TableCell>
						<TableCell>
							<Code>foreground at 10% opacity</Code>
						</TableCell>
						<TableCell>
							Panels, inputs, cards, and example surfaces.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.accent8</Code>
						</TableCell>
						<TableCell>
							<Code>#53b9ab</Code> / <Code>#6958ad</Code>
						</TableCell>
						<TableCell>
							Active or focused control outlines and decorative accent edges.
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<Table aria-label="Border token examples">
				<TableHeader>
					<TableHead isRowHeader>Treatment</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					{borderExamples.map((example) => (
						<TableRow key={example.label}>
							<TableCell>
								<Code>{example.label}</Code>
							</TableCell>
							<TableCell>{example.use}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { Text } from "@tanishqkancharla/maui"
import { colors, radius, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	panel: {
		backgroundColor: colors.bgElement,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.md,
	},
	accentedSurface: {
		position: "relative",
		overflow: "hidden",
		borderRadius: radius.md,
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
		backgroundColor: colors.gray2,
	},
	strip: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
		width: 2,
		backgroundColor: colors.accent8,
		pointerEvents: "none",
	},
})

function DecoratedSurface() {
	return (
		<div {...stylex.props(styles.accentedSurface)}>
			<div aria-hidden="true" {...stylex.props(styles.strip)} />
			<Text>Surface content</Text>
		</div>
	)
}`}</CodeBlock>
			<P>
				For left-edge emphasis, clip a full-height rectangular accent inside the
				rounded container instead of using a left border. The container keeps
				its rounding without curling the accent inward. This is a composition
				recipe, not a change to existing component borders.
			</P>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.grid)}>
					{borderExamples.map((example) => (
						<BorderExample
							key={example.label}
							label={example.label}
							variant={example.variant}
						/>
					))}
				</div>
			</Panel>

			<H3>Single edge</H3>
			<CodeBlock lang="typescript">{`import * as stylex from "@stylexjs/stylex"
import { colors } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	header: {
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
	},
})`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.singleEdge)}>Section header</div>
			</Panel>
		</Prose>
	)
}

function BorderExample(props: {
	label: string
	variant: BorderExampleVariant
}) {
	return (
		<div>
			<div
				{...stylex.props(
					styles.exampleCard,
					borderVariantStyles[props.variant],
				)}
			>
				{props.variant === "leftAccent" && (
					<div aria-hidden="true" {...stylex.props(styles.leftAccentStrip)} />
				)}
				{props.label}
			</div>
		</div>
	)
}
