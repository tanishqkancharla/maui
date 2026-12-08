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
import { H2, H3, H4, P } from "../components/Typography"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textStyles,
	textWeightStyleMap,
} from "../styles/presets"
import { textSizes, type TextSize } from "../styles/typographyScale"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
	},
	sizesGrid: {
		display: "grid",
		gap: space.s6,
	},
	sizeItem: {
		display: "grid",
		gap: space.s3,
	},
	metaCode: {
		color: colors.gray10,
	},
	exampleCard: {
		backgroundColor: colors.gray3,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.md,
		paddingTop: space.s6,
		paddingRight: space.s6,
		paddingBottom: space.s6,
		paddingLeft: space.s6,
	},
})

export function TextTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Text</H2>
			<P>
				Maui typography combines paired <Code>fontSize.*</Code> and{" "}
				<Code>lineHeight.*</Code> tokens, <Code>fonts.sans</Code> /{" "}
				<Code>fonts.mono</Code>, and semantic <Code>colors.text*</Code> tokens
				from <Code>@tanishqkancharla/maui/tokens.stylex</Code>, plus reusable
				presets on <Code>textStyles</Code> from{" "}
				<Code>@tanishqkancharla/maui</Code>. In JSX, the <Code>Text</Code>{" "}
				component applies the same scale through <Code>size</Code>,{" "}
				<Code>fontWeight</Code>, <Code>color</Code>, <Code>monospace</Code>, and{" "}
				<Code>tabular</Code> props.
			</P>

			<H3>Values</H3>
			<Table aria-label="Text token values">
				<TableHeader>
					<TableHead isRowHeader>Token / Prop</TableHead>
					<TableHead>Values</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>fontSize.*</Code> / <Code>lineHeight.*</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"2xs"
| "xs"
| "sm"
| "md"
| "lg"
| "xl"
| "2xl"
| "3xl"`}
							</Code>
						</TableCell>
						<TableCell>
							Paired T-shirt text size and line-height tokens (also{" "}
							<Code>{"<Text size />"}</Code>).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>fontWeight</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`400
| 500
| 600
| 700`}
							</Code>
						</TableCell>
						<TableCell>Regular, medium, semibold, and bold text.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.text*</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`textLowContrast
textHighContrast
textAccent
textOnAccent`}
							</Code>
						</TableCell>
						<TableCell>
							Semantic text colors (on <Code>Text</Code>:{" "}
							<Code>"lowContrast"</Code>, <Code>"highContrast"</Code>,{" "}
							<Code>"accent"</Code>, <Code>"onAccent"</Code>).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>fonts.sans</Code> / <Code>fonts.mono</Code>
						</TableCell>
						<TableCell>
							<Code>System UI sans / Commit Mono</Code>
						</TableCell>
						<TableCell>Font-family constants for StyleX rules.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>textStyles.mono</Code>
						</TableCell>
						<TableCell>
							<Code>fonts.mono + ss05 smart kerning + tabular-nums</Code>
						</TableCell>
						<TableCell>
							Switch to Commit Mono with smart kerning (or{" "}
							<Code>{"<Text monospace />"}</Code>).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>textStyles.tabular</Code>
						</TableCell>
						<TableCell>
							<Code>font-variant-numeric: tabular-nums</Code>
						</TableCell>
						<TableCell>
							Fixed-width digits (or <Code>{"<Text tabular />"}</Code>).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>textStyles.base</Code> / <Code>label</Code> /{" "}
							<Code>truncate</Code>
						</TableCell>
						<TableCell>
							<Code>Static StyleX recipes</Code>
						</TableCell>
						<TableCell>
							Reusable body copy, form labels, and single-line ellipsis
							truncation.
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<H4>Sizes</H4>
			<P>
				Preview sizes adapt to the Scale picker. Each pair below shows medium →
				large.
			</P>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { Text } from "@tanishqkancharla/maui"
import {
	colors,
	fontSize,
	fonts,
	lineHeight,
} from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	body: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textHighContrast,
	},
	display: {
		fontFamily: fonts.sans,
		fontSize: fontSize["3xl"],
		lineHeight: lineHeight["3xl"],
		fontWeight: 700,
		color: colors.textHighContrast,
	},
})

// Or directly in JSX:
<Text size="md">Body copy</Text>
<Text size="3xl" fontWeight={700}>Display heading</Text>`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.sizesGrid)}>
					{textSizes.map((size) => (
						<SizeExample key={size} size={size} />
					))}
				</div>
			</Panel>

			<H4>Weight</H4>
			<CodeBlock lang="tsx">{`<Text size="lg" fontWeight={600} color="highContrast">
	Readable heading
</Text>`}</CodeBlock>
			<Panel style={styles.panel}>
				<div
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap.lg,
						textWeightStyleMap[600],
						textColorStyleMap.highContrast,
						styles.exampleCard,
					)}
				>
					Readable heading
				</div>
			</Panel>

			<H4>Accent text</H4>
			<CodeBlock lang="tsx">{`<Text size="sm" fontWeight={500} color="accent">
	Selected navigation item
</Text>`}</CodeBlock>
			<Panel style={styles.panel}>
				<div
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap.sm,
						textWeightStyleMap[500],
						textColorStyleMap.accent,
						styles.exampleCard,
					)}
				>
					Selected navigation item
				</div>
			</Panel>

			<H4>Tabular</H4>
			<P>
				<Code>textStyles.tabular</Code> (and{" "}
				<Code>{"<Text tabular />"}</Code>) sets{" "}
				<Code>font-variant-numeric: tabular-nums</Code>. NumberField, TableHead,
				and TableCell turn this on by default. Body copy and Prose stay off.
			</P>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { Text, textStyles } from "@tanishqkancharla/maui"

<Text size="sm" tabular>111,111.00</Text>
<div {...stylex.props(textStyles.base, textStyles.tabular)}>888,888.00</div>`}</CodeBlock>
			<Panel style={styles.panel}>
				<div
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap.sm,
						textWeightStyleMap[400],
						textColorStyleMap.highContrast,
						textStyles.tabular,
						styles.exampleCard,
					)}
				>
					<div>111,111.00</div>
					<div>888,888.00</div>
				</div>
			</Panel>

			<H4>Monospace</H4>
			<P>
				<Code>textStyles.mono</Code> (and{" "}
				<Code>{"<Text monospace />"}</Code>) switches to Commit Mono with
				tabular numerals and smart kerning (OpenType <Code>ss05</Code>).
			</P>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { Text, textStyles } from "@tanishqkancharla/maui"

<Text size="lg" monospace>Commit Mono: Normal programming typeface</Text>
<div {...stylex.props(textStyles.base, textStyles.mono)}>0123456789</div>`}</CodeBlock>
			<Panel style={styles.panel}>
				<div
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap.lg,
						textWeightStyleMap[400],
						textColorStyleMap.highContrast,
						textStyles.mono,
						styles.exampleCard,
					)}
				>
					Commit Mono: Normal programming typeface
				</div>
			</Panel>
		</Prose>
	)
}

const textSizeDetails: Record<
	TextSize,
	{
		fontSize: string
		lineHeight: string
	}
> = {
	"2xs": { fontSize: "10 → 12px", lineHeight: "14 → 18px" },
	xs: { fontSize: "12 → 15px", lineHeight: "18 → 22px" },
	sm: { fontSize: "13 → 16px", lineHeight: "20 → 24px" },
	md: { fontSize: "14 → 17px", lineHeight: "22 → 26px" },
	lg: { fontSize: "16 → 20px", lineHeight: "26 → 32px" },
	xl: { fontSize: "22 → 28px", lineHeight: "30 → 36px" },
	"2xl": { fontSize: "30 → 36px", lineHeight: "36 → 43px" },
	"3xl": { fontSize: "48 → 58px", lineHeight: "48 → 58px" },
}

const sampleParagraph =
	"Computers started as room-sized machines. Today, they fit in pockets and help people write, draw, learn, and work together."

function SizeExample(props: { size: TextSize }) {
	return (
		<div {...stylex.props(styles.sizeItem)}>
			<Code style={styles.metaCode}>
				{props.size} · {textSizeDetails[props.size].fontSize} /{" "}
				{textSizeDetails[props.size].lineHeight}
			</Code>
			<div
				{...stylex.props(
					textSansStyles.root,
					textSizeStyleMap[props.size],
					textWeightStyleMap[400],
					textColorStyleMap.highContrast,
					styles.exampleCard,
				)}
			>
				{sampleParagraph}
			</div>
		</div>
	)
}
