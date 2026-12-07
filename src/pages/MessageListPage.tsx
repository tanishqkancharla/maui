import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, P } from "../components/Typography"
import { EmailMessageThread } from "../patterns/MessageList"

export function MessageListPage() {
	return (
		<Prose style={pageStyles.proseWide}>
			<H2>Message list</H2>
			<P>
				A vertical message thread pattern for reading email conversations. Each
				message sits in its own panel with an avatar, sender, timestamp, and
				plain-text body.
			</P>

			<H3>Email thread</H3>
			<Panel>
				<EmailMessageThread />
			</Panel>
		</Prose>
	)
}
