import { style, useStyles } from "purse-styles"
import { Table, TableBody, TableCell, TableHead,
	TableHeader, TableRow } from "../components/Table"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, H4, P } from "../components/Typography"
import { flex, flexItem, grid, gridItem } from "../tokens/layout"

import { colors } from "../tokens/colors"
import { borderColor } from "../tokens/borders"
const flexExampleClass = style(flex({ alignItems: "center", gap: 4 }))
const flexFillItemClass = style(flexItem({ size: "fill" }))
const gridExampleClass = style(grid({ columns: "sidebarContent", gap: 8 }))
const gridSidebarClass = style(gridItem({ area: "sidebar" }))
const gridContentClass = style(gridItem({ area: "content" }))
const gridFullClass = style(gridItem({ span: "full" }))

export function LayoutTokenPage() {
	const flexExampleClassName = useStyles(flexExampleClass)
	const flexFillItemClassName = useStyles(flexFillItemClass)
	const gridExampleClassName = useStyles(gridExampleClass)
	const gridSidebarClassName = useStyles(gridSidebarClass)
	const gridContentClassName = useStyles(gridContentClass)
	const gridFullClassName = useStyles(gridFullClass)

	return (
		<Prose style={pageStyles.prose}>
			<H2>Layout</H2>
			<P>
				Layout tokens are semantic style-object builders for structure. Use flex
				and grid for containers, then flexItem and gridItem for child behavior.
			</P>

			<H3>Values</H3>
			<Table aria-label="Layout tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Arguments</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>flex(options)</Code>
						</TableCell>
						<TableCell>
							<Code>direction, alignItems, justifyContent, gap, wrap</Code>
						</TableCell>
						<TableCell>Rows, columns, toolbars, and stacks.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>flexItem(options)</Code>
						</TableCell>
						<TableCell>
							<Code>size, alignSelf, order</Code>
						</TableCell>
						<TableCell>
							Child sizing and alignment inside a flex container.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>grid(options)</Code>
						</TableCell>
						<TableCell>
							<Code>columns, alignItems, justifyContent, gap</Code>
						</TableCell>
						<TableCell>
							Equal columns, responsive grids, and sidebar/content shells.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>gridItem(options)</Code>
						</TableCell>
						<TableCell>
							<Code>area, span, alignSelf, justifySelf</Code>
						</TableCell>
						<TableCell>
							Named areas, full-width spans, and child placement.
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<H4>Flex container and item</H4>
			<CodeBlock lang="typescript">{`const toolbar = style(flex({ alignItems: "center", gap: 4 }))
const flexibleItem = style(flexItem({ size: "fill" }))`}</CodeBlock>
			<Panel style={{ marginTop: "16px" }}>
				<div style={exampleCardStyle}>
					<div className={flexExampleClassName}>
						<Pill>Left</Pill>
						<div className={flexFillItemClassName}>
							<div style={fillTrackStyle} />
						</div>
						<Pill>Action</Pill>
					</div>
				</div>
			</Panel>

			<H4>Grid container and items</H4>
			<CodeBlock lang="typescript">{`const shell = style(grid({ columns: "sidebarContent", gap: 8 }))
const sidebar = style(gridItem({ area: "sidebar" }))
const content = style(gridItem({ area: "content" }))
const footer = style(gridItem({ span: "full" }))`}</CodeBlock>
			<Panel style={{ marginTop: "16px" }}>
				<div className={gridExampleClassName}>
					<div className={gridSidebarClassName} style={exampleCardStyle}>
						Sidebar
					</div>
					<div className={gridContentClassName} style={exampleCardStyle}>
						Content
					</div>
					<div className={gridFullClassName} style={exampleCardStyle}>
						Full-width item
					</div>
				</div>
			</Panel>
		</Prose>
	)
}

function Pill(props: { children: string }) {
	return <span style={pillStyle}>{props.children}</span>
}

const pillStyle = {
	background: colors.gray[4],
	border: `1px solid ${borderColor.outline}`,
	borderRadius: "999px",
	padding: "4px 8px",
} as const

const fillTrackStyle = {
	height: "1px",
	background: colors.gray[8],
} as const

const exampleCardStyle = {
	background: colors.gray[3],
	border: `1px solid ${borderColor.outline}`,
	borderRadius: "6px",
	padding: "12px",
} as const

