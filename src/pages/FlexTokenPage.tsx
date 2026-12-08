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
import { Flex } from "../components/Utils"
import { colors, radius, radiusStatic } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	centerBox: { height: 112 },
	panelTop: { marginTop: 16 },
	actionText: { color: colors.accent11 },
	pill: {
		backgroundColor: colors.gray4,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radiusStatic.pill,
		paddingBlock: 4,
		paddingInline: 8,
	},
	exampleCard: {
		backgroundColor: colors.gray3,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.md,
		paddingTop: 12,
		paddingRight: 12,
		paddingBottom: 12,
		paddingLeft: 12,
	},
	sampleTitle: {
		color: colors.gray12,
		fontWeight: 600,
		marginTop: 20,
		marginBottom: 8,
	},
})

export function FlexTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Flex</H2>
			<P>
				<Code>Flex</Code> is a small layout wrapper around the spacing scale.
				Pass <Code>row</Code> or <Code>column</Code>, and use scale steps for{" "}
				<Code>gap</Code> and padding (<Code>padding</Code> / <Code>p</Code>,{" "}
				<Code>px</Code>, <Code>py</Code>, <Code>pt</Code>, <Code>pr</Code>,{" "}
				<Code>pb</Code>, <Code>pl</Code>) (not raw pixels). Optional{" "}
				<Code>justifyContent</Code>, <Code>background</Code>,{" "}
				<Code>border</Code>, <Code>shadow</Code>, and <Code>radius</Code> turn
				it into a layout surface. Shadows already include a 1px ring, so{" "}
				<Code>border</Code> is ignored when <Code>shadow</Code> is set. For
				custom layouts, colocate <Code>stylex.create</Code> with{" "}
				<Code>space</Code> from <Code>@tanishqkancharla/maui/tokens.stylex</Code>
				.
			</P>

			<H3>Values</H3>
			<Table aria-label="Flex attributes">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>row</Code>
						</TableCell>
						<TableCell>
							<Code>flex-direction: row</Code>
						</TableCell>
						<TableCell>Horizontal groups and toolbars.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>column</Code>
						</TableCell>
						<TableCell>
							<Code>flex-direction: column</Code>
						</TableCell>
						<TableCell>Vertical forms and stacked content.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>gap</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`1
| 2
| 3
| 4
| 6
| 8
| 12
| 16`}
							</Code>
						</TableCell>
						<TableCell>
							Space between children from the spacing scale.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>alignItems</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"start"
| "center"
| "end"
| "stretch"
| "baseline"`}
							</Code>
						</TableCell>
						<TableCell>Cross-axis alignment.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>justifyContent</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"start"
| "center"
| "end"
| "between"
| "around"
| "evenly"`}
							</Code>
						</TableCell>
						<TableCell>Main-axis alignment.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>background</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"app"
| "element"
| "elementHover"
| "elementActive"
| "accent"
| "accentHover"`}
							</Code>
						</TableCell>
						<TableCell>Semantic surface background.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>padding</Code> / <Code>p</Code>, <Code>px</Code>,{" "}
							<Code>py</Code>, <Code>pt</Code>, <Code>pr</Code>,{" "}
							<Code>pb</Code>, <Code>pl</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`1
| 2
| 3
| 4
| 6
| 8
| 12
| 16`}
							</Code>
						</TableCell>
						<TableCell>
							Padding from the spacing scale. <Code>padding</Code> is an alias
							of <Code>p</Code>. More specific axes win (<Code>pt</Code> over{" "}
							<Code>py</Code> over <Code>p</Code>).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>border</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`true
| "border"
| "outline"
| "accent"`}
							</Code>
						</TableCell>
						<TableCell>
							1px ring. <Code>true</Code> is <Code>outline</Code>. Skipped when{" "}
							<Code>shadow</Code> is set.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>shadow</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"subtle"
| "medium"
| "strong"`}
							</Code>
						</TableCell>
						<TableCell>
							Elevation token. Already includes a 1px ring.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius</Code>
						</TableCell>
						<TableCell>
							<Code style={pageStyles.unionCode}>
								{`"none"
| "2xs"
| "xs"
| "sm"
| "md"
| "lg"
| "xl"
| "pill"
| "circle"`}
							</Code>
						</TableCell>
						<TableCell>Corner radius token.</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<div {...stylex.props(styles.sampleTitle)}>Row</div>
			<CodeBlock lang="tsx">{`<Flex row alignItems="center" gap={4}>
	…
</Flex>`}</CodeBlock>
			<Panel style={styles.panelTop}>
				<div {...stylex.props(styles.exampleCard)}>
					<Flex row alignItems="center" gap={4}>
						<Pill>One</Pill>
						<Pill>Two</Pill>
						<Pill>Three</Pill>
					</Flex>
				</div>
			</Panel>

			<div {...stylex.props(styles.sampleTitle)}>Column</div>
			<CodeBlock lang="tsx">{`<Flex column gap={4}>
	…
</Flex>`}</CodeBlock>
			<Panel style={styles.panelTop}>
				<div {...stylex.props(styles.exampleCard)}>
					<Flex column gap={4}>
						<Pill>First</Pill>
						<Pill>Second</Pill>
						<Pill>Third</Pill>
					</Flex>
				</div>
			</Panel>

			<div {...stylex.props(styles.sampleTitle)}>Centered</div>
			<CodeBlock lang="tsx">{`const styles = stylex.create({
	centerBox: { height: 112 },
})

<Flex row alignItems="center" justifyContent="center" style={styles.centerBox}>
	…
</Flex>`}</CodeBlock>
			<Panel style={styles.panelTop}>
				<div {...stylex.props(styles.exampleCard)}>
					<Flex
						row
						alignItems="center"
						justifyContent="center"
						style={styles.centerBox}
					>
						<Pill>center</Pill>
					</Flex>
				</div>
			</Panel>

			<div {...stylex.props(styles.sampleTitle)}>Surface</div>
			<CodeBlock lang="tsx">{`<Flex column gap={4} p={6} background="element" shadow="subtle" radius="lg">
	…
</Flex>`}</CodeBlock>
			<Panel style={styles.panelTop}>
				<Flex
					column
					gap={4}
					p={6}
					background="element"
					shadow="subtle"
					radius="lg"
				>
					<Pill>Card</Pill>
					<Pill>With shadow</Pill>
				</Flex>
			</Panel>

			<div {...stylex.props(styles.sampleTitle)}>Border</div>
			<CodeBlock lang="tsx">{`<Flex row alignItems="center" gap={4} px={4} py={3} border="outline" radius="md">
	…
</Flex>`}</CodeBlock>
			<Panel style={styles.panelTop}>
				<Flex
					row
					alignItems="center"
					gap={4}
					px={4}
					py={3}
					border="outline"
					radius="md"
				>
					<Pill>Outlined</Pill>
					<Pill>Group</Pill>
				</Flex>
			</Panel>

			<div {...stylex.props(styles.sampleTitle)}>Between</div>
			<CodeBlock lang="tsx">{`<Flex row alignItems="center" justifyContent="between">
	<span>between</span>
	<span>Action</span>
</Flex>`}</CodeBlock>
			<Panel style={styles.panelTop}>
				<div {...stylex.props(styles.exampleCard)}>
					<Flex row alignItems="center" justifyContent="between">
						<span>between</span>
						<span {...stylex.props(styles.actionText)}>Action</span>
					</Flex>
				</div>
			</Panel>
		</Prose>
	)
}

function Pill(props: { children: string }) {
	return <span {...stylex.props(styles.pill)}>{props.children}</span>
}
