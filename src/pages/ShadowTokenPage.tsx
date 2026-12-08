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
import { elevationStyles } from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const shadowExamples = ["control", "subtle", "medium", "strong"] as const

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
	},
	grid: {
		display: "grid",
		gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
		gap: space.s8,
	},
	card: {
		backgroundColor: colors.gray2,
		borderRadius: radius.lg,
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
		minHeight: 72,
	},
})

export function ShadowTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Shadows</H2>
			<P>
				Controls use a small drop over a 0.5px edge: gray A6 in light mode,
				near-black in dark mode, plus a top highlight in dark mode. Other
				surfaces use Craft&apos;s three-level elevation stack: a
				foreground-colored 1px ring plus progressively deeper black blur layers.
				Blur opacity is 0.06 in light mode and 0.12 in dark mode. Reference{" "}
				<Code>shadows.*</Code> from{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code> inside{" "}
				<Code>stylex.create</Code>, compose <Code>elevationStyles.*</Code> from{" "}
				<Code>@tanishqkancharla/maui</Code>, or pass <Code>shadow</Code> on{" "}
				<Code>Flex</Code>.
			</P>

			<H3>Values</H3>
			<Table aria-label="Shadow tokens">
				<TableHeader>
					<TableHead isRowHeader>Preset</TableHead>
					<TableHead>Token</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>elevationStyles.control</Code>
						</TableCell>
						<TableCell>
							<Code>shadows.control</Code>
						</TableCell>
						<TableCell>Buttons and form-control surfaces.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>elevationStyles.selectedControl</Code>
						</TableCell>
						<TableCell>
							<Code>shadows.selectedControl</Code>
						</TableCell>
						<TableCell>Accent-filled and selected controls.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>elevationStyles.subtle</Code>
						</TableCell>
						<TableCell>
							<Code>shadows.subtle</Code>
						</TableCell>
						<TableCell>Cards and ordinary low-elevation surfaces.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>elevationStyles.medium</Code>
						</TableCell>
						<TableCell>
							<Code>shadows.medium</Code>
						</TableCell>
						<TableCell>Tooltips and larger floating panels.</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>elevationStyles.strong</Code>
						</TableCell>
						<TableCell>
							<Code>shadows.strong</Code>
						</TableCell>
						<TableCell>Dropdowns, popovers, and dominant overlays.</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Example</H3>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { elevationStyles } from "@tanishqkancharla/maui"
import { colors, radius, shadows } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	control: {
		backgroundColor: colors.bgElement,
		borderRadius: radius.sm,
		boxShadow: shadows.control,
	},
	popover: {
		backgroundColor: colors.bgElement,
		borderRadius: radius.md,
	},
})

function PopoverSurface() {
	return <div {...stylex.props(styles.popover, elevationStyles.strong)} />
}`}</CodeBlock>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.grid)}>
					{shadowExamples.map((name) => (
						<div key={name} {...stylex.props(styles.card, elevationStyles[name])}>
							<Code>{name}</Code>
						</div>
					))}
				</div>
			</Panel>
		</Prose>
	)
}
