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
	radius,
	radiusStatic,
	space,
} from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
		display: "flex",
		alignItems: "center",
		gap: space.s6,
		flexWrap: "wrap",
	},
	swatch: {
		width: 72,
		height: 40,
		backgroundColor: colors.gray3,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
	},
})

const swatchRadiusStyles = stylex.create({
	"2xs": { borderRadius: radius["2xs"] },
	sm: { borderRadius: radius.sm },
	md: { borderRadius: radius.md },
	lg: { borderRadius: radius.lg },
	xl: { borderRadius: radius.xl },
	pill: { borderRadius: radiusStatic.pill },
})

export function CornerRadiusTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Corner radius</H2>
			<P>
				Radius tokens capture component shape. The goal is to avoid scattered
				literal radii while keeping names tied to real UI roles. Import{" "}
				<Code>radius</Code> and <Code>radiusStatic</Code> from{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code>.
			</P>
			<P>
				Rounded corners on <Code>radius</Code> increase with the Large platform
				scale, selected automatically for coarse pointers in System mode.
				Square, pill, and circular shapes live on <Code>radiusStatic</Code> and
				stay unchanged. Examples follow the selected scale.
			</P>

			<H3>Values</H3>
			<Table aria-label="Corner radius tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Medium / Large</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>radiusStatic.none</Code>
						</TableCell>
						<TableCell>
							<Code>0px</Code>
						</TableCell>
						<TableCell>Joined controls and edge-to-edge elements.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius["2xs"]</Code>
						</TableCell>
						<TableCell>
							<Code>2px / 3px</Code>
						</TableCell>
						<TableCell>Checkboxes and small selected indicators.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius.xs</Code>
						</TableCell>
						<TableCell>
							<Code>3px / 4px</Code>
						</TableCell>
						<TableCell>Color swatches and tiny previews.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius.sm</Code>
						</TableCell>
						<TableCell>
							<Code>4px / 6px</Code>
						</TableCell>
						<TableCell>Buttons, inputs, and most controls.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius.md</Code>
						</TableCell>
						<TableCell>
							<Code>6px / 8px</Code>
						</TableCell>
						<TableCell>Cards, popovers, dialogs, and examples.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius.lg</Code>
						</TableCell>
						<TableCell>
							<Code>8px / 12px</Code>
						</TableCell>
						<TableCell>Switch tracks.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radius.xl</Code>
						</TableCell>
						<TableCell>
							<Code>12px / 16px</Code>
						</TableCell>
						<TableCell>App shells and large preview frames.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radiusStatic.pill</Code>
						</TableCell>
						<TableCell>
							<Code>999px</Code>
						</TableCell>
						<TableCell>Sliders, badges, and pill controls.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>radiusStatic.circle</Code>
						</TableCell>
						<TableCell>
							<Code>100%</Code>
						</TableCell>
						<TableCell>Radio dots, knobs, and circular icons.</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Example</H3>
			<CodeBlock lang="typescript">{`import * as stylex from "@stylexjs/stylex"
import {
	radius,
	radiusStatic,
	space,
} from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	input: {
		borderRadius: radius.sm,
	},
	dialog: {
		borderRadius: radius.md,
		paddingTop: space.s12,
		paddingRight: space.s12,
		paddingBottom: space.s12,
		paddingLeft: space.s12,
	},
	shell: {
		borderRadius: radius.xl,
	},
	badge: {
		borderRadius: radiusStatic.pill,
	},
})`}</CodeBlock>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.swatch, swatchRadiusStyles["2xs"])} />
				<div {...stylex.props(styles.swatch, swatchRadiusStyles.sm)} />
				<div {...stylex.props(styles.swatch, swatchRadiusStyles.md)} />
				<div {...stylex.props(styles.swatch, swatchRadiusStyles.lg)} />
				<div {...stylex.props(styles.swatch, swatchRadiusStyles.xl)} />
				<div {...stylex.props(styles.swatch, swatchRadiusStyles.pill)} />
			</Panel>
		</Prose>
	)
}
