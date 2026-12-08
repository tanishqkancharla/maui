import * as stylex from "@stylexjs/stylex"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { Thinking } from "../components/Thinking"
import { H2, H3, P } from "../components/Typography"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	space,
} from "../tokens/tokens.stylex"

const styles = stylex.create({
	row: {
		display: "flex",
		alignItems: "center",
		gap: space.s6,
	},
	column: {
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
	},
	inlineExample: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textHighContrast,
		display: "flex",
		alignItems: "center",
		gap: 6,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
})

export function ThinkingPage() {
	return (
		<Prose style={pageStyles.proseWide}>
			<H2>Thinking</H2>
			<P>
				A tiny 3x3 dot grid, sized to sit inline with text. Each dot starts in a
				random orientation and steps forward using Conway&apos;s Game of Life
				rules. Since a 3x3 board dies out or freezes within a few generations, the
				grid reseeds itself with a new random pattern whenever it goes extinct
				or falls into a repeating loop, so it never stops animating.
			</P>

			<H3>Variants</H3>
			<Panel style={styles.column}>
				<p {...stylex.props(styles.inlineExample)}>
					<Thinking
						size="0.8em"
						variant="primary"
						aria-label="Thinking, primary"
					/>
					Drafting a reply.
				</p>
				<p {...stylex.props(styles.inlineExample)}>
					<Thinking
						size="0.8em"
						variant="accent"
						aria-label="Thinking, accent"
					/>
					Working through the next step.
				</p>
				<p {...stylex.props(styles.inlineExample)}>
					<Thinking size="0.8em" variant="muted" aria-label="Thinking, muted" />
					Considering the request.
				</p>
			</Panel>

			<H3>Sizes</H3>
			<Panel style={styles.row}>
				<Thinking size="0.8em" aria-label="Thinking, small" />
				<Thinking size="1.4em" aria-label="Thinking, default" />
			</Panel>

			<H3>Inline with text</H3>
			<Panel>
				<p {...stylex.props(styles.inlineExample)}>
					<Thinking size="0.8em" /> Thinking
				</p>
			</Panel>
		</Prose>
	)
}
