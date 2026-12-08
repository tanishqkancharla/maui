import * as stylex from "@stylexjs/stylex"
import { JsxEditor } from "../apps/JsxEditor/JsxEditor"
import { useMauiDesignSystem } from "../apps/JsxEditor/mauiDesignSystem"
import { Kbd } from "../components/Code"
import { Text } from "../components/Text"
import { space } from "../tokens/tokens.stylex"

const styles = stylex.create({
	hint: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s2,
		flexShrink: 0,
		flexWrap: "wrap",
	},
	page: {
		display: "flex",
		flexDirection: "column",
		gap: space.s4,
		height: "100%",
		minHeight: 0,
		overflow: "hidden",
		paddingBottom: space.s4,
	},
})

export function JsxEditorPage() {
	const designSystem = useMauiDesignSystem()

	return (
		<div {...stylex.props(styles.page)}>
			<div {...stylex.props(styles.hint)}>
				<Text size="sm" color="lowContrast">
					Live JSX preview. Maui components are in scope — type {"<"} for
					autocomplete. Press <Kbd>⌘</Kbd> <Kbd>S</Kbd> to format.
				</Text>
			</div>
			<JsxEditor designSystem={designSystem} />
		</div>
	)
}
