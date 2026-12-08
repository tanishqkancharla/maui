import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import { useHover } from "react-aria"
import { Button } from "../components/Button"
import { Archive, Clock, Envelope, Star, Trash } from "../icons"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"

export type EmailThread = {
	id: string
	senders: string
	subject: string
	snippet: string
	time: string
	unread?: boolean
}

type InboxProps = {
	threads?: EmailThread[]
	selectedId?: string
	onSelectThread?: (id: string) => void
	style?: StyleXStyles
}

const defaultEmailThreads: EmailThread[] = [
	{
		id: "canopy-receipt",
		senders: "billing@canopy.space",
		subject: "Michael Kronovet Customer Receipt/Purchase Confirmation",
		snippet:
			"06/30/26 Dear Michael, Thank you for being a CANOPY member. Your payment of $425.00 has been processed.",
		time: "4:15 PM",
		unread: true,
	},
	{
		id: "anthem-eob",
		senders: "Anthem Blue Cross Communications",
		subject: "You have a new explanation of benefits",
		snippet:
			"Log in to review your claims details. View email in a browser Anthem Blue Cross and Blue Shield",
		time: "Jun 29",
		unread: true,
	},
	{
		id: "aside-weekly",
		senders: "Chanhee from Aside",
		subject: "This week in Aside: Pinned Tabs, New AI Providers, and more",
		snippet:
			"Tanishq, we shipped Pinned Tabs, added new AI providers, and improved memory search this week.",
		time: "Jun 29",
	},
	{
		id: "fathom-weekly",
		senders: "Team Fathom",
		subject: "Fathom Weekly Report",
		snippet:
			"Here is your weekly report for the sites below for Jun 22, 2026 to Jun 28, 2026. Total visits: 12,847.",
		time: "Jun 29",
		unread: true,
	},
	{
		id: "cal-receipt",
		senders: "Cal.com, Inc.",
		subject: "Your receipt from Cal.com, Inc. #2460-4809",
		snippet:
			"Receipt from Cal.com, Inc. Amount paid $12.00 Date paid Jun 28, 2026 Payment method Visa •••• 4242",
		time: "Jun 29",
	},
	{
		id: "github-pr",
		senders: "GitHub",
		subject: "[saffron-health/libretto] PR #412: Add workflow retry backoff",
		snippet:
			"@tanishqkancharla requested your review on saffron-health/libretto pull request #412.",
		time: "Jun 28",
		unread: true,
	},
	{
		id: "linear-issue",
		senders: "Linear",
		subject:
			"LIB-284 assigned to you: Fix session timeout on long-running jobs",
		snippet:
			"Karri assigned you a new issue in Libretto. Priority: High · Status: Todo · Project: Platform",
		time: "Jun 28",
	},
	{
		id: "stripe-payout",
		senders: "Stripe",
		subject: "Your Stripe payout for Jun 24–Jun 30 is on the way",
		snippet:
			"A payout of $3,842.17 is on its way to your bank account ending in 9876. Expected arrival: Jul 1.",
		time: "Jun 27",
	},
	{
		id: "notion-digest",
		senders: "Notion Team",
		subject: "Your weekly digest: 3 pages edited, 2 comments",
		snippet:
			"Product roadmap, Q3 planning, and Libretto launch checklist had activity in your workspace this week.",
		time: "Jun 27",
		unread: true,
	},
]

const styles = stylex.create({
	truncate: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	threadList: {
		display: "flex",
		flexDirection: "column",
		marginTop: 20,
		gap: 1,
	},
	threadRowSelected: {
		backgroundColor: colors.selectedWash,
	},
	rowHovered: {
		backgroundImage: colors.hoverLayer,
	},
	timeHidden: {
		opacity: 0,
	},
	toolbarShown: {
		opacity: 1,
		pointerEvents: "auto",
	},
	threadRow: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
		paddingInline: space.s3,
		borderRadius: radius.md,
		position: "relative",
		display: "grid",
		gridTemplateColumns: "minmax(180px, 24%) minmax(0, 1fr) 92px",
		alignItems: "center",
		minHeight: 40,
		userSelect: "none",
	},
	threadSender: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textHighContrast,
		display: "flex",
		alignItems: "center",
		gap: space.s3,
		minWidth: 0,
	},
	threadSenderText: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minWidth: 0,
	},
	unreadDot: {
		flexShrink: 0,
		width: 6,
		height: 6,
		borderRadius: "50%",
		backgroundColor: "transparent",
	},
	unreadDotActive: {
		backgroundColor: colors.accent9,
	},
	unreadDotAlignStart: {
		marginTop: 7,
	},
	threadContent: {
		display: "inline-flex",
		gap: space.s3,
		minWidth: 0,
		width: "100%",
		maxWidth: "100%",
		overflow: "hidden",
		paddingRight: 16,
	},
	threadSubject: {
		flexGrow: 0,
		flexShrink: 1,
		flexBasis: "auto",
		minWidth: 0,
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textHighContrast,
	},
	threadSnippet: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minWidth: 0,
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	threadTime: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
		justifySelf: "end",
	},
	threadToolbar: {
		boxShadow: shadows.subtle,
		borderRadius: radius.sm,
		display: "flex",
		alignItems: "center",
		gap: space.s1,
		paddingTop: space.s1,
		paddingRight: space.s1,
		paddingBottom: space.s1,
		paddingLeft: space.s1,
		position: "absolute",
		top: "50%",
		right: 6,
		zIndex: 1,
		backgroundColor: colors.bgElement,
		opacity: 0,
		pointerEvents: "none",
		transform: "translateY(-50%)",
	},
	compactList: {
		display: "flex",
		flexDirection: "column",
		marginTop: 20,
		gap: 1,
	},
	compactRow: {
		paddingBlock: space.s6,
		paddingInline: space.s4,
		display: "flex",
		gap: space.s3,
		borderRadius: radius.md,
		position: "relative",
		userSelect: "none",
	},
	compactBody: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		display: "flex",
		flexDirection: "column",
		gap: 4,
		minWidth: 0,
	},
	compactHeader: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: space.s6,
	},
	compactSender: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minWidth: 0,
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textHighContrast,
	},
	compactTime: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
		flexShrink: 0,
	},
	compactSnippet: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
		display: "-webkit-box",
		WebkitLineClamp: 2,
		WebkitBoxOrient: "vertical",
		whiteSpace: "normal",
	},
	compactToolbar: {
		top: 8,
		transform: "none",
	},
})

export function Inbox({
	threads = defaultEmailThreads,
	selectedId,
	onSelectThread,
	style,
}: InboxProps = {}) {
	return (
		<div {...stylex.props(styles.threadList, style)} aria-label="Email threads">
			{threads.map((thread) => (
				<EmailThreadRow
					key={thread.id}
					thread={thread}
					selected={thread.id === selectedId}
					onSelect={onSelectThread}
				/>
			))}
		</div>
	)
}

function EmailThreadRow(props: {
	thread: EmailThread
	selected?: boolean
	onSelect?: (id: string) => void
}) {
	const { hoverProps, isHovered } = useHover({})
	return (
		<article
			{...hoverProps}
			{...stylex.props(
				styles.threadRow,
				props.selected && styles.threadRowSelected,
				isHovered && styles.rowHovered,
			)}
			onClick={
				props.onSelect
					? () => {
							props.onSelect?.(props.thread.id)
						}
					: undefined
			}
			data-selected={props.selected ? true : undefined}
			aria-current={props.selected ? "true" : undefined}
		>
			<div {...stylex.props(styles.threadSender)}>
				<UnreadDot unread={props.thread.unread} />
				<span {...stylex.props(styles.truncate, styles.threadSenderText)}>
					{props.thread.senders}
				</span>
			</div>

			<div {...stylex.props(styles.threadContent)}>
				<span {...stylex.props(styles.truncate, styles.threadSubject)}>
					{props.thread.subject}
				</span>
				<span {...stylex.props(styles.truncate, styles.threadSnippet)}>
					{props.thread.snippet}
				</span>
			</div>

			<time
				{...stylex.props(styles.threadTime, isHovered && styles.timeHidden)}
			>
				{props.thread.time}
			</time>

			<ThreadHoverActions shown={isHovered} />
		</article>
	)
}

function ThreadHoverActions(props: { shown: boolean; style?: StyleXStyles }) {
	return (
		<div
			{...stylex.props(
				styles.threadToolbar,
				props.style,
				props.shown && styles.toolbarShown,
			)}
		>
			<ThreadAction label="Star thread">
				<Star size="md" />
			</ThreadAction>
			<ThreadAction label="Archive thread">
				<Archive size="md" />
			</ThreadAction>
			<ThreadAction label="Delete thread">
				<Trash size="md" />
			</ThreadAction>
			<ThreadAction label="Mark unread">
				<Envelope size="md" />
			</ThreadAction>
			<ThreadAction label="Snooze thread">
				<Clock size="md" />
			</ThreadAction>
		</div>
	)
}

function ThreadAction(props: { label: string; children: React.ReactNode }) {
	return (
		<Button
			variant="quiet"
			aria-label={props.label}
			onClick={(event) => {
				event.stopPropagation()
			}}
		>
			{props.children}
		</Button>
	)
}

function UnreadDot(props: { unread?: boolean; align?: "start" }) {
	return (
		<span
			{...stylex.props(
				styles.unreadDot,
				props.unread && styles.unreadDotActive,
				props.align === "start" && styles.unreadDotAlignStart,
			)}
			aria-hidden="true"
		/>
	)
}

export function InboxMultiLine({
	threads = defaultEmailThreads,
	selectedId,
	onSelectThread,
	style,
}: InboxProps = {}) {
	return (
		<div
			{...stylex.props(styles.compactList, style)}
			aria-label="Email threads (multi-line)"
		>
			{threads.map((thread) => (
				<CompactThreadRow
					key={thread.id}
					thread={thread}
					selected={thread.id === selectedId}
					onSelect={onSelectThread}
				/>
			))}
		</div>
	)
}

function CompactThreadRow(props: {
	thread: EmailThread
	selected?: boolean
	onSelect?: (id: string) => void
}) {
	const { hoverProps, isHovered } = useHover({})
	return (
		<article
			{...hoverProps}
			{...stylex.props(
				styles.compactRow,
				props.selected && styles.threadRowSelected,
				isHovered && styles.rowHovered,
			)}
			onClick={
				props.onSelect
					? () => {
							props.onSelect?.(props.thread.id)
						}
					: undefined
			}
			data-selected={props.selected ? true : undefined}
			aria-current={props.selected ? "true" : undefined}
		>
			<UnreadDot unread={props.thread.unread} align="start" />

			<div {...stylex.props(styles.compactBody)}>
				<div {...stylex.props(styles.compactHeader)}>
					<span {...stylex.props(styles.truncate, styles.compactSender)}>
						{props.thread.senders}
					</span>

					<time
						{...stylex.props(
							styles.compactTime,
							isHovered && styles.timeHidden,
						)}
					>
						{props.thread.time}
					</time>
				</div>

				<span {...stylex.props(styles.truncate, styles.threadSubject)}>
					{props.thread.subject}
				</span>
				<span {...stylex.props(styles.compactSnippet)}>
					{props.thread.snippet}
				</span>
			</div>

			<ThreadHoverActions shown={isHovered} style={styles.compactToolbar} />
		</article>
	)
}
