import * as stylex from "@stylexjs/stylex"
import { useState } from "react"
import { H2, H3 } from "../../components/Typography"
import { InboxMultiLine } from "../../patterns/Inbox"
import { Message, MessageList } from "../../patterns/MessageList"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	shadows,
	space,
} from "../../tokens/tokens.stylex"
import { emailInbox, emailThreads, getThreadMessages } from "./data"

const styles = stylex.create({
	shell: {
		borderRadius: radius.lg,
		boxShadow: shadows.subtle,
		display: "grid",
		gridTemplateColumns: "240px minmax(0, 1fr)",
		minHeight: 640,
		overflow: "hidden",
		backgroundColor: colors.bgApp,
	},
	inboxPane: {
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
		paddingTop: space.s2,
		paddingRight: space.s2,
		paddingBottom: space.s2,
		paddingLeft: space.s2,
		minWidth: 0,
		minHeight: 0,
		overflow: "hidden",
	},
	inboxBrand: {
		paddingTop: space.s6,
		paddingInline: space.s4,
	},
	inboxList: {
		flexGrow: 1,
		minHeight: 0,
		overflowY: "auto",
	},
	inboxListReset: {
		marginTop: 0,
	},
	readingPane: {
		paddingInline: space.s16,
		paddingBlock: space.s8,
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
		minWidth: 0,
		minHeight: 0,
		overflowY: "auto",
	},
	threadHeader: {
		minWidth: 0,
	},
	emptyState: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
})

export function EmailClient() {
	const [selectedThreadId, setSelectedThreadId] = useState(emailInbox[0].id)
	const selectedThread = emailInbox.find(
		(thread) => thread.id === selectedThreadId,
	)
	const messages = getThreadMessages(selectedThreadId)

	return (
		<div {...stylex.props(styles.shell)}>
			<section {...stylex.props(styles.inboxPane)} aria-label="Inbox">
				<header {...stylex.props(styles.inboxBrand)}>
					<H3>Inbox</H3>
				</header>

				<div {...stylex.props(styles.inboxList)}>
					<InboxMultiLine
						threads={emailThreads}
						selectedId={selectedThreadId}
						onSelectThread={setSelectedThreadId}
						style={styles.inboxListReset}
					/>
				</div>
			</section>

			<section {...stylex.props(styles.readingPane)} aria-label="Message thread">
				{selectedThread ? (
					<>
						<header {...stylex.props(styles.threadHeader)}>
							<H2>{selectedThread.subject}</H2>
						</header>

						<MessageList aria-label={`${selectedThread.subject} thread`}>
							{messages.map((message) => (
								<Message
									key={message.id}
									sender={message.sender}
									timestamp={message.timestamp}
									edited={message.edited}
								>
									{message.body}
								</Message>
							))}
						</MessageList>
					</>
				) : (
					<p {...stylex.props(styles.emptyState)}>
						Select a thread to read messages.
					</p>
				)}
			</section>
		</div>
	)
}
