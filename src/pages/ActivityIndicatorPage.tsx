import * as stylex from "@stylexjs/stylex"
import { Panel } from "./Panel"
import { ActivityIndicator } from "../components/ActivityIndicator"
import { Button } from "../components/Button"
import { Code } from "../components/Code"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { Text } from "../components/Text"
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

export function ActivityIndicatorPage() {
	return (
		<Prose style={pageStyles.proseWide}>
			<H2>Activity indicator</H2>
			<P>
				An iOS-style spinner. Eight rounded spokes fade from the leading spoke
				to the tail, and the wheel rotates in 45° steps so the bright spoke hops
				clockwise. It is text-sized and accent-colored by default. Use it for
				loading; use Thinking when waiting on LLM inference.
			</P>

			<H3>Variants</H3>
			<Panel style={styles.column}>
				<p {...stylex.props(styles.inlineExample)}>
					<ActivityIndicator variant="accent" aria-label="Loading, accent" />
					Loading messages
				</p>
				<p {...stylex.props(styles.inlineExample)}>
					<ActivityIndicator variant="primary" aria-label="Loading, primary" />
					Syncing calendar
				</p>
				<p {...stylex.props(styles.inlineExample)}>
					<ActivityIndicator variant="muted" aria-label="Loading, muted" />
					Fetching attachments
				</p>
			</Panel>

			<H3>Sizes</H3>
			<P>
				Use the same t-shirt sizes as icons, from <Code>2xs</Code> to{" "}
				<Code>xl</Code>, or a custom CSS length. The default is 1em.
			</P>
			<Panel style={styles.row}>
				{(["2xs", "xs", "sm", "md", "lg", "xl"] as const).map((size) => (
					<div {...stylex.props(styles.column)} key={size}>
						<ActivityIndicator size={size} aria-label={`Loading, ${size}`} />
						<Text size="xs" color="lowContrast">
							{size}
						</Text>
					</div>
				))}
				<div {...stylex.props(styles.column)}>
					<ActivityIndicator size="37px" aria-label="Loading, custom size" />
					<Text size="xs" color="lowContrast">
						37px
					</Text>
				</div>
			</Panel>

			<H3>In a button</H3>
			<Panel style={styles.row}>
				<Button variant="primary" isPending>
					Saving
				</Button>
				<Button isPending>Refreshing</Button>
			</Panel>
		</Prose>
	)
}
