import * as stylex from "@stylexjs/stylex"
import { Prose } from "../components/Prose"
import { H2, P } from "../components/Typography"
import { Calendar } from "../apps/Calendar/Calendar"
import { space } from "../tokens/tokens.stylex"

const styles = stylex.create({
	page: {
		paddingBottom: space.s16,
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		width: "100%",
		maxWidth: "100%",
		minWidth: 0,
	},
})

export function CalendarPage() {
	return (
		<div {...stylex.props(styles.page)}>
			<Prose>
				<H2>Calendar</H2>
				<P>
					A sample schedule app with a mini month, multi-day time grid, and
					event details. Built from Maui buttons, fields, select, avatar, and
					color tokens.
				</P>
			</Prose>
			<Calendar />
		</div>
	)
}
