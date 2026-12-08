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

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
		display: "grid",
		gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
		gap: space.s6,
	},
	swatch: {
		borderRadius: radius.md,
		paddingTop: space.s6,
		paddingRight: space.s6,
		paddingBottom: space.s6,
		paddingLeft: space.s6,
	},
	outlined: {
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
	},
	app: {
		backgroundColor: colors.bgApp,
	},
	element: {
		backgroundColor: colors.bgElement,
	},
	accent: {
		backgroundColor: colors.accent9,
		color: colors.textOnAccent,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
	},
})

export function BackgroundColorTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Background color</H2>
			<P>
				Background tokens describe surfaces and states. They should make it
				clear whether a component is sitting on the app canvas, raised as a
				control, active as a selected element, or using accent color for solid
				fills. Import <Code>colors</Code> from{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code> or pass{" "}
				<Code>background</Code> on <Code>Flex</Code>.
			</P>

			<H3>Values</H3>
			<Table aria-label="Background color tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>colors.bgApp</Code>
						</TableCell>
						<TableCell>
							<Code>#fcfcfc</Code> / <Code>#111111</Code> (<Code>colors.gray1</Code>)
						</TableCell>
						<TableCell>
							App/page canvas background (gray 1 in both light and dark themes).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.bgElement</Code>
						</TableCell>
						<TableCell>
							<Code>#ffffff</Code> / <Code>#222222</Code> (<Code>colors.gray3</Code> in dark)
						</TableCell>
						<TableCell>
							Inputs and slightly raised controls. Crisp white in light; two
							steps lighter than the canvas in dark.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.bgPanel</Code>
						</TableCell>
						<TableCell>
							<Code>#ffffff</Code> / <Code>#191919</Code>
						</TableCell>
						<TableCell>
							Secondary panes beside the canvas: Sidebar, Drawer, Calendar side
							panes, message cards. One step lighter than the canvas in dark.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.hoverLayer</Code>
						</TableCell>
						<TableCell>
							<Code>gray12 at 3.5%</Code>, as a <Code>backgroundImage</Code>
						</TableCell>
						<TableCell>
							The one hover treatment. Drawn over whatever fill the element has,
							applied from React Aria's <Code>isHovered</Code>.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.selectedWash</Code>
						</TableCell>
						<TableCell>
							<Code>gray12 at 12%</Code> / <Code>18%</Code>, transparent
						</TableCell>
						<TableCell>
							Selected row tint, such as the open Inbox thread. Works over any
							pane.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.accent9</Code>
						</TableCell>
						<TableCell>
							<Code>#12a594</Code> / <Code>#6e56cf</Code>
						</TableCell>
						<TableCell>Primary fills and selected indicators.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>colors.accent10</Code>
						</TableCell>
						<TableCell>
							<Code>#0d9b8a</Code> / <Code>#7d66d9</Code>
						</TableCell>
						<TableCell>Hovered solid accent background.</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Example</H3>
			<CodeBlock lang="typescript">{`import * as stylex from "@stylexjs/stylex"
import {
	colors,
	fontSize,
	lineHeight,
	radius,
} from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	panel: {
		backgroundColor: colors.bgElement,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.md,
	},
	primary: {
		backgroundColor: colors.accent9,
		color: colors.textOnAccent,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
	},
})`}</CodeBlock>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.swatch, styles.outlined, styles.app)}>
					App
				</div>
				<div {...stylex.props(styles.swatch, styles.outlined, styles.element)}>
					Raised
				</div>
				<div {...stylex.props(styles.swatch, styles.accent)}>Accent</div>
			</Panel>
		</Prose>
	)
}
