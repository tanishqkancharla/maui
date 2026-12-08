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
import { Flex } from "../components/Utils"
import {
	colors,
	layout,
	radius,
	radiusStatic,
	space,
} from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
	},
	flexFillItem: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
	},
	gridShell: {
		display: "grid",
		gridTemplateColumns: "180px minmax(0, 1fr)",
		gridTemplateAreas: '"sidebar content"',
		gap: space.s8,
	},
	gridSidebar: {
		gridArea: "sidebar",
	},
	gridContent: {
		gridArea: "content",
	},
	gridFull: {
		gridColumnStart: 1,
		gridColumnEnd: -1,
	},
	pill: {
		backgroundColor: colors.gray4,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radiusStatic.pill,
		paddingTop: space.s2,
		paddingRight: space.s4,
		paddingBottom: space.s2,
		paddingLeft: space.s4,
	},
	fillTrack: {
		height: 1,
		backgroundColor: colors.gray8,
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

export function LayoutTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Layout</H2>
			<P>
				Use <Code>Flex</Code> from <Code>@tanishqkancharla/maui</Code> for
				common rows, columns, toolbars, and stacks on the spacing scale. For
				custom grids, child placement, or component-local structure, colocate{" "}
				<Code>stylex.create</Code> rules with <Code>space.s*</Code> and{" "}
				<Code>layout</Code> tokens from{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code>.
			</P>

			<H3>Primitives</H3>
			<Table aria-label="Layout primitives">
				<TableHeader>
					<TableHead isRowHeader>Primitive</TableHead>
					<TableHead>API / Properties</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>{"<Flex row|column>"}</Code>
						</TableCell>
						<TableCell>
							<Code>gap, alignItems, justifyContent, p/px/py</Code>
						</TableCell>
						<TableCell>Rows, columns, toolbars, and stacks.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>stylex.create</Code> (flex child)
						</TableCell>
						<TableCell>
							<Code>flexGrow, flexShrink, flexBasis, alignSelf</Code>
						</TableCell>
						<TableCell>
							Child sizing and alignment inside a flex container.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>stylex.create</Code> (grid)
						</TableCell>
						<TableCell>
							<Code>display: "grid", gridTemplateColumns, gap: space.s*</Code>
						</TableCell>
						<TableCell>
							Equal columns, responsive grids, and sidebar/content shells.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>stylex.create</Code> (grid child)
						</TableCell>
						<TableCell>
							<Code>gridArea, gridColumnStart/End, alignSelf, justifySelf</Code>
						</TableCell>
						<TableCell>
							Named areas, full-width spans, and child placement.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>layout.proseMaxWidth</Code>
						</TableCell>
						<TableCell>
							<Code>{layout.proseMaxWidth}</Code>
						</TableCell>
						<TableCell>
							Readable prose and content measure (also exported as{" "}
							<Code>layoutStyles.contentWidth</Code>).
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<H4>Flex container and item</H4>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { Flex } from "@tanishqkancharla/maui"

const styles = stylex.create({
	fill: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
	},
})

<Flex row alignItems="center" gap={4}>
	<span>Left</span>
	<div {...stylex.props(styles.fill)} />
	<span>Action</span>
</Flex>`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.exampleCard)}>
					<Flex row alignItems="center" gap={4}>
						<Pill>Left</Pill>
						<div {...stylex.props(styles.flexFillItem)}>
							<div {...stylex.props(styles.fillTrack)} />
						</div>
						<Pill>Action</Pill>
					</Flex>
				</div>
			</Panel>

			<H4>Grid container and items</H4>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	shell: {
		display: "grid",
		gridTemplateColumns: "180px minmax(0, 1fr)",
		gridTemplateAreas: '"sidebar content"',
		gap: space.s8,
	},
	sidebar: { gridArea: "sidebar" },
	content: { gridArea: "content" },
	footer: { gridColumnStart: 1, gridColumnEnd: -1 },
})`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.gridShell)}>
					<div {...stylex.props(styles.gridSidebar, styles.exampleCard)}>
						Sidebar
					</div>
					<div {...stylex.props(styles.gridContent, styles.exampleCard)}>
						Content
					</div>
					<div {...stylex.props(styles.gridFull, styles.exampleCard)}>
						Full-width item
					</div>
				</div>
			</Panel>
		</Prose>
	)
}

function Pill(props: { children: string }) {
	return <span {...stylex.props(styles.pill)}>{props.children}</span>
}
