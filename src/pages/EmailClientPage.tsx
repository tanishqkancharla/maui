import * as stylex from "@stylexjs/stylex"
import { EmailClient } from "../apps/EmailClient/EmailClient"
import { Prose } from "../components/Prose"
import { H2, P } from "../components/Typography"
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

export function EmailClientPage() {
	return (
		<div {...stylex.props(styles.page)}>
			<Prose>
				<H2>Email client</H2>
				<P>
					A sample inbox app composed from the Inbox and Message list patterns.
					Select a thread on the left to read its conversation on the right.
				</P>
			</Prose>
			<EmailClient />
		</div>
	)
}
