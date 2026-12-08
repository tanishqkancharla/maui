import * as stylex from "@stylexjs/stylex"
import { useState } from "react"
import type { Selection } from "react-aria-components"
import { ListBox, ListBoxItem } from "../components/ListBox"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, P } from "../components/Typography"
import { radius, shadows, space } from "../tokens/tokens.stylex"

const styles = stylex.create({
	panel: {
		boxShadow: shadows.subtle,
		borderRadius: radius.md,
		paddingTop: space.s2,
		paddingRight: space.s2,
		paddingBottom: space.s2,
		paddingLeft: space.s2,
		maxWidth: 240,
	},
})

export function ListBoxPage() {
	const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set(["one"]))

	return (
		<Prose style={pageStyles.prose}>
			<H2>List box</H2>
			<P>A persistent list of options that supports selection.</P>
			<div {...stylex.props(styles.panel)}>
				<ListBox
					aria-label="Example list box"
					selectedKeys={selectedKeys}
					selectionMode="single"
					onSelectionChange={setSelectedKeys}
					disallowEmptySelection
				>
					<ListBoxItem id="one">Item 1</ListBoxItem>
					<ListBoxItem id="two">Item 2</ListBoxItem>
					<ListBoxItem id="three">Item 3</ListBoxItem>
					<ListBoxItem id="four">Item 4</ListBoxItem>
				</ListBox>
			</div>
		</Prose>
	)
}
