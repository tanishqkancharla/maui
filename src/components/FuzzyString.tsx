import * as stylex from "@stylexjs/stylex"
import type { FuzzyMatch } from "../utils/fuzzyMatch"
import { colors } from "../tokens/tokens.stylex"

const styles = stylex.create({
	match: {
		color: colors.accent11,
	},
})

export function FuzzyString(props: { match: FuzzyMatch }) {
	const { match } = props

	return (
		<>
			{match.map((item, i) => {
				if ("match" in item) {
					return (
						<span {...stylex.props(styles.match)} key={i}>
							{item.match}
						</span>
					)
				}
				return <span key={i}>{item.skip}</span>
			})}
		</>
	)
}
