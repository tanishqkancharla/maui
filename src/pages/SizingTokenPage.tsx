import * as stylex from "@stylexjs/stylex"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Prose, proseMaxWidth } from "../components/Prose"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../components/Table"
import { H2, H3, H4, P } from "../components/Typography"
import { layoutStyles } from "../styles/presets"
import { colors, controlSize, radius, space } from "../tokens/tokens.stylex"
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
		display: "grid",
		gap: space.s3,
	},
	fullWidthBar: {
		height: controlSize.height,
		backgroundColor: colors.accent9,
		borderRadius: radius.sm,
	},
	contentWidthBar: {
		height: controlSize.height,
		backgroundColor: colors.gray4,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.sm,
	},
})

export function SizingTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Sizing</H2>
			<P>
				Sizing tokens cover full-width layout, readable content measure, shared
				control heights, and icon boxes. Compose <Code>layoutStyles</Code> from{" "}
				<Code>@tanishqkancharla/maui</Code> or read <Code>controlSize.*</Code>,{" "}
				<Code>iconSize.*</Code>, and <Code>layout.proseMaxWidth</Code> from{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code>. On icons, pass the
				size directly: <Code>{`<Icons.Search size="sm" />`}</Code>.
			</P>

			<H3>Values</H3>
			<Table aria-label="Sizing tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>layoutStyles.fullWidth</Code>
						</TableCell>
						<TableCell>
							<Code>width: 100%</Code>
						</TableCell>
						<TableCell>Fill the available container width.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>layoutStyles.contentWidth</Code>
						</TableCell>
						<TableCell>
							<Code>max-width: {proseMaxWidth}</Code> (<Code>layout.proseMaxWidth</Code>)
						</TableCell>
						<TableCell>Readable prose and content measure.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>controlSize.height</Code> / <Code>controlSize.smHeight</Code>
						</TableCell>
						<TableCell>
							<Code>28px / 40px</Code> and <Code>24px / 40px</Code>
						</TableCell>
						<TableCell>
							Standard and compact control heights (Medium / Large scale).
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>controlSize.minTarget</Code>
						</TableCell>
						<TableCell>
							<Code>0px / 40px</Code>
						</TableCell>
						<TableCell>
							Minimum touch target size on coarse pointers / Large scale.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>iconSize["2xs"]</Code> – <Code>iconSize.xl</Code>
						</TableCell>
						<TableCell>
							<Code>12px–24px</Code> / <Code>16px–30px</Code>
						</TableCell>
						<TableCell>
							Icon box sizes paired with the text scale (Medium / Large).
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Examples</H3>
			<H4>Full width</H4>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { layoutStyles } from "@tanishqkancharla/maui"
import { colors, controlSize } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	field: {
		height: controlSize.height,
		backgroundColor: colors.bgElement,
	},
})

<div {...stylex.props(layoutStyles.fullWidth, styles.field)} />`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.exampleCard)}>
					<div {...stylex.props(layoutStyles.fullWidth, styles.fullWidthBar)} />
				</div>
			</Panel>

			<H4>Content width</H4>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { layoutStyles, textStyles } from "@tanishqkancharla/maui"

<div {...stylex.props(layoutStyles.contentWidth, textStyles.base)} />`}</CodeBlock>
			<Panel style={styles.panel}>
				<div {...stylex.props(styles.exampleCard)}>
					<div
						{...stylex.props(layoutStyles.contentWidth, styles.contentWidthBar)}
					/>
				</div>
			</Panel>
		</Prose>
	)
}
