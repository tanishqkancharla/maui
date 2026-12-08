import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import { Avatar } from "../components/Avatar"
import { Prose } from "../components/Prose"
import { P } from "../components/Typography"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"

type MessageListProps = Omit<
	React.ComponentPropsWithoutRef<"div">,
	"className" | "style"
> & {
	"aria-label"?: string
	style?: StyleXStyles
}

const styles = stylex.create({
	messageList: {
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
		maxWidth: 760,
	},
	message: {
		borderRadius: radius.lg,
		boxShadow: shadows.subtle,
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
		display: "flex",
		flexDirection: "column",
		gap: space.s4,
		backgroundColor: colors.bgElement,
		minWidth: 0,
	},
	messageHeader: {
		display: "flex",
		alignItems: "center",
		gap: space.s2,
		flexWrap: "wrap",
	},
	senderName: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 500,
		color: colors.textHighContrast,
	},
	messageMeta: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	editedLabel: {
		fontStyle: "italic",
	},
	body: {
		minWidth: 0,
	},
})

export function MessageList({
	style,
	children,
	"aria-label": ariaLabel = "Message thread",
	...props
}: MessageListProps) {
	return (
		<div
			{...props}
			{...stylex.props(styles.messageList, style)}
			role="feed"
			aria-label={ariaLabel}
		>
			{children}
		</div>
	)
}

type MessageProps = {
	sender: string
	timestamp: string
	edited?: boolean
	children: React.ReactNode
	style?: StyleXStyles
}

export function Message({
	sender,
	timestamp,
	edited,
	children,
	style,
}: MessageProps) {
	return (
		<article {...stylex.props(styles.message, style)}>
			<header {...stylex.props(styles.messageHeader)}>
				<Avatar name={sender} size="sm" />
				<span {...stylex.props(styles.senderName)}>{sender}</span>
				<time {...stylex.props(styles.messageMeta)} dateTime={timestamp}>
					{timestamp}
				</time>
				{edited ? (
					<span {...stylex.props(styles.messageMeta, styles.editedLabel)}>
						(edited)
					</span>
				) : null}
			</header>

			<Prose style={styles.body}>{children}</Prose>
		</article>
	)
}

const emailThreadMessages = [
	{
		sender: "Maya Chen",
		timestamp: "Jul 1",
		body: (
			<>
				<P>Hi team,</P>
				<P>
					I've attached the draft Q3 roadmap for review. The main themes are
					platform reliability, onboarding improvements, and the new billing
					workflow. Please leave comments inline by Friday so we can lock scope
					for the sprint planning session next week.
				</P>
				<P>Thanks,</P>
				<P>Maya</P>
			</>
		),
	},
	{
		sender: "James Ortiz",
		timestamp: "Jul 1",
		body: (
			<>
				<P>Thanks Maya — this looks solid overall.</P>
				<P>
					One concern on the migration timeline: can we push the auth rework to
					August? The SSO changes are still blocked on the vendor sandbox, and
					I'd rather not commit eng capacity until that's unblocked.
				</P>
				<P>— James</P>
			</>
		),
	},
	{
		sender: "Priya Sharma",
		timestamp: "Jul 1",
		edited: true,
		body: (
			<>
				<P>
					+1 on deferring auth. I'll update the timeline section and add a note
					about the vendor dependency.
				</P>
				<P>
					Also dropped a revised version of the roadmap doc with the August
					slide and a clearer cut line for v1 vs. stretch goals.
				</P>
			</>
		),
	},
	{
		sender: "Maya Chen",
		timestamp: "Jul 1",
		body: (
			<P>
				Perfect — I'll circulate this version to leadership and use it as the
				agenda doc for Monday's planning meeting.
			</P>
		),
	},
] as const

export function EmailMessageThread() {
	return (
		<MessageList aria-label="Q3 product roadmap email thread">
			{emailThreadMessages.map((message) => (
				<Message
					key={`${message.sender}-${message.timestamp}`}
					sender={message.sender}
					timestamp={message.timestamp}
					edited={"edited" in message ? message.edited : undefined}
				>
					{message.body}
				</Message>
			))}
		</MessageList>
	)
}
