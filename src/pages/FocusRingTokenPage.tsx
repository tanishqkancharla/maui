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
import { focusRingStyles } from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: space.s8,
		display: "flex",
		gap: space.s6,
		alignItems: "center",
	},
	focusedControl: {
		backgroundColor: colors.gray3,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.sm,
		paddingTop: space.s4,
		paddingRight: space.s6,
		paddingBottom: space.s4,
		paddingLeft: space.s6,
	},
})

export function FocusRingTokenPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Focus ring</H2>
			<P>
				Focus tokens standardize keyboard-visible states. Maui uses a single
				blue shadow treatment for every component, including slider thumbs. Per
				the Radix scale, focus rings use step 8. Compose{" "}
				<Code>focusRingStyles</Code> from <Code>@tanishqkancharla/maui</Code>{" "}
				inside <Code>stylex.props(...)</Code>, or read raw{" "}
				<Code>shadows.focusRing</Code> / <Code>shadows.focusRingControl</Code>{" "}
				from <Code>@tanishqkancharla/maui/tokens.stylex</Code>.
			</P>

			<H3>Values</H3>
			<Table aria-label="Focus ring tokens">
				<TableHeader>
					<TableHead isRowHeader>Name</TableHead>
					<TableHead>Value</TableHead>
					<TableHead>Use</TableHead>
				</TableHeader>
				<TableBody>
					<TableRow>
						<TableCell>
							<Code>focusRingStyles.base</Code>
						</TableCell>
						<TableCell>
							<Code>
								box-shadow: shadows.focusRing; position: relative; z-index: 1;
								outline: none
							</Code>
						</TableCell>
						<TableCell>
							Unconditional focus ring — compose with React Aria&apos;s{" "}
							<Code>isFocusVisible</Code>.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>focusRingStyles.control</Code>
						</TableCell>
						<TableCell>
							<Code>box-shadow: shadows.focusRingControl</Code>
						</TableCell>
						<TableCell>
							Unconditional focus ring that preserves Maui&apos;s control
							elevation shadow.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>focusRingStyles.focusVisible</Code>
						</TableCell>
						<TableCell>
							<Code>:focus-visible → shadows.focusRing</Code>
						</TableCell>
						<TableCell>
							Native <Code>:focus-visible</Code> ring for plain HTML elements.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>focusRingStyles.controlFocusVisible</Code>
						</TableCell>
						<TableCell>
							<Code>:focus-visible → shadows.focusRingControl</Code>
						</TableCell>
						<TableCell>
							Native <Code>:focus-visible</Code> ring retaining control
							elevation shadow.
						</TableCell>
					</TableRow>
					<TableRow>
						<TableCell>
							<Code>shadows.focusRing</Code>
						</TableCell>
						<TableCell>
							<Code>0 0 0 1px blueA8, 0 0 6px blueA5</Code>
						</TableCell>
						<TableCell>
							Raw shadow variable for custom focus compositions.
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Example</H3>
			<CodeBlock lang="tsx">{`import * as stylex from "@stylexjs/stylex"
import { focusRingStyles } from "@tanishqkancharla/maui"
import { colors, radius, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	control: {
		backgroundColor: colors.gray3,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.sm,
		paddingTop: space.s4,
		paddingRight: space.s6,
		paddingBottom: space.s4,
		paddingLeft: space.s6,
	},
})

function FocusableControl({ isFocusVisible }: { isFocusVisible: boolean }) {
	return (
		<div {...stylex.props(styles.control, isFocusVisible && focusRingStyles.base)}>
			Standard focus ring
		</div>
	)
}`}</CodeBlock>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.focusedControl, focusRingStyles.base)}>
					Standard focus ring
				</div>
			</Panel>
		</Prose>
	)
}
