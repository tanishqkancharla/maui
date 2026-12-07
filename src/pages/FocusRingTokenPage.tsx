import { style, useStyles } from "purse-styles"
import { Table, TableBody, TableCell, TableHead,
	TableHeader, TableRow } from "../components/Table"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, P } from "../components/Typography"
import { focusRing } from "../tokens/focusRing"

import { colors } from "../tokens/colors"
import { borderColor } from "../tokens/borders"
const focusedControlClass = style(focusRing(), {
	background: colors.gray[3],
	border: `1px solid ${borderColor.outline}`,
	borderRadius: "4px",
	padding: "8px 12px",
})

export function FocusRingTokenPage() {
	const focusedControlClassName = useStyles(focusedControlClass)

	return (
		<Prose style={pageStyles.prose}>
			<H2>Focus ring</H2>
			<P>
				Focus tokens standardize keyboard-visible states. Maui uses a single
				blue shadow treatment for every component, including slider thumbs.
				Per the Radix scale, focus rings use step 8.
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
							<Code>focusRing()</Code>
						</TableCell>
						<TableCell>
							<Code>
								box-shadow: 0 0 0 1px blueAlpha[8], 0 0 6px
								blueAlpha[5]; position: relative; z-index: 1; outline: none
							</Code>
						</TableCell>
						<TableCell>
							The standard focus treatment for every focus-visible control.
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<H3>Example</H3>
			<CodeBlock lang="typescript">{`const focusedControl = style(
	focusRing(),
	{
		background: colors.gray[3],
		border: "1px solid ${borderColor.outline}",
		borderRadius: "4px",
		padding: "8px 12px",
	},
)`}</CodeBlock>

			<Panel
				style={{ marginTop: "16px", display: "flex", gap: "12px", alignItems: "center" }}
			>
				<div className={focusedControlClassName}>
					Standard focus ring
				</div>
			</Panel>
		</Prose>
	)
}
