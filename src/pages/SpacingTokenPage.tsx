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
import { colors, radius, space } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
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
	gapRow: {
		display: "flex",
		alignItems: "center",
		gap: space.s4,
	},
	paddingRow: {
		display: "flex",
		gap: space.s6,
		alignItems: "center",
	},
	demoBlock: {
		width: 32,
		height: 20,
		backgroundColor: colors.accent9,
		borderRadius: radius.sm,
	},
	chip: {
		minWidth: 32,
		minHeight: 20,
		backgroundColor: colors.accent9,
		borderRadius: radius.sm,
	},
	chipSmall: {
		paddingTop: space.s3,
		paddingRight: space.s3,
		paddingBottom: space.s3,
		paddingLeft: space.s3,
	},
	chipMedium: {
		paddingBlock: space.s4,
		paddingInline: space.s6,
	},
	chipLarge: {
		paddingBlock: space.s6,
		paddingInline: space.s12,
	},
})

export function SpacingTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Spacing</H2>
			<P>
				Spacing tokens live on <Code>space</Code> in{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code>. Keep this layer
				small: use <Code>gap</Code> for space between children and longhand{" "}
				<Code>paddingTop</Code> / <Code>paddingInline</Code> /{" "}
				<Code>paddingBlock</Code> properties for space inside a box. In JSX,{" "}
				<Code>Flex</Code> accepts the same numeric steps on <Code>gap</Code>,{" "}
				<Code>p</Code>, <Code>px</Code>, and <Code>py</Code>.
			</P>

			<H3>Values</H3>
			<P>
				Values show medium / large platform scales. Use the Scale picker to
				preview them.
			</P>
			<Table aria-label="Spacing tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					{spacingScale.map((token) => (
						<TableRow key={token.name}>
							<TableCell>
								<Code>{token.name}</Code>
							</TableCell>
							<TableCell>
								<Code>{token.value}</Code>
							</TableCell>
							<TableCell>{token.use}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<H4>Gap</H4>
			<CodeBlock lang="typescript">{`import * as stylex from "@stylexjs/stylex"
import { space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	row: {
		display: "flex",
		alignItems: "center",
		gap: space.s4,
	},
})`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.exampleCard)}>
					<div {...stylex.props(styles.gapRow)}>
						<div {...stylex.props(styles.demoBlock)} />
						<div {...stylex.props(styles.demoBlock)} />
						<div {...stylex.props(styles.demoBlock)} />
					</div>
				</div>
			</Panel>

			<H4>Padding</H4>
			<CodeBlock lang="typescript">{`import * as stylex from "@stylexjs/stylex"
import { colors, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	panel: {
		backgroundColor: colors.bgElement,
		paddingTop: space.s12,
		paddingRight: space.s12,
		paddingBottom: space.s12,
		paddingLeft: space.s12,
	},
	button: {
		paddingBlock: space.s4,
		paddingInline: space.s6,
	},
})`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.exampleCard)}>
					<div {...stylex.props(styles.paddingRow)}>
						<div {...stylex.props(styles.chip, styles.chipSmall)} />
						<div {...stylex.props(styles.chip, styles.chipMedium)} />
						<div {...stylex.props(styles.chip, styles.chipLarge)} />
					</div>
				</div>
			</Panel>
		</Prose>
	)
}

const spacingScale = [
	{
		name: "space.s0",
		value: "0px",
		use: "Zero spacing reset.",
	},
	{
		name: "space.s1",
		value: "2px / 3px",
		use: "Tiny separation or padding.",
	},
	{
		name: "space.s2",
		value: "4px / 5px",
		use: "Tight separation or padding.",
	},
	{
		name: "space.s3",
		value: "6px / 8px",
		use: "Compact control whitespace.",
	},
	{
		name: "space.s4",
		value: "9px / 12px",
		use: "Default small whitespace.",
	},
	{
		name: "space.s6",
		value: "12px / 16px",
		use: "Default comfortable whitespace.",
	},
	{
		name: "space.s8",
		value: "16px / 20px",
		use: "Related group whitespace.",
	},
	{
		name: "space.s12",
		value: "24px / 30px",
		use: "Panel or section whitespace.",
	},
	{
		name: "space.s16",
		value: "32px / 40px",
		use: "Major region whitespace.",
	},
] as const
