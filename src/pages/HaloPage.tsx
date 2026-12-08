import * as stylex from "@stylexjs/stylex"
import type { Editor as TiptapEditor } from "@tiptap/react"
import { useEffect, useRef, useState } from "react"
import { useHover } from "react-aria"
import { Button } from "../components/Button"
import { Drawer } from "../components/Drawer"
import { MarkdownEditor } from "../components/MarkdownEditor"
import { Text } from "../components/Text"
import { Flex, Spacer } from "../components/Utils"
import {
	ArrowUp,
	Check,
	Close,
	FileText,
	Folder,
	Menu,
	Paperclip,
	Plus,
} from "../icons"
import { elevationStyles, focusRingStyles } from "../styles/presets"
import { colors, radiusStatic, space } from "../tokens/tokens.stylex"

const styles = stylex.create({
	shell: {
		display: "flex",
		flexDirection: "column",
		height: "100dvh",
		backgroundColor: colors.bgApp,
		overflow: "hidden",
	},
	header: {
		display: "flex",
		alignItems: "center",
		gap: space.s2,
		paddingTop: "max(4px, env(safe-area-inset-top))",
		paddingRight: 8,
		paddingBottom: 4,
		paddingLeft: 8,
		backgroundColor: colors.bgElement,
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.outline,
		flexShrink: 0,
	},
	column: {
		width: "100%",
		maxWidth: "72ch",
		marginLeft: "auto",
		marginRight: "auto",
		paddingLeft: 16,
		paddingRight: 16,
	},
	documentColumn: {
		overflowY: "auto",
		paddingTop: 24,
		paddingBottom: 24,
	},
	feedColumn: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minHeight: 0,
		overflowY: "auto",
		paddingTop: 24,
		paddingBottom: 24,
	},
	composerColumn: {
		paddingTop: 8,
		paddingBottom: "max(16px, env(safe-area-inset-bottom))",
		flexShrink: 0,
	},
	composerScroll: {
		maxHeight: "25dvh",
		overflowY: "auto",
		minHeight: 52,
	},
	bubble: {
		alignSelf: "flex-end",
		maxWidth: "85%",
		paddingTop: space.s4,
		paddingRight: space.s4,
		paddingBottom: space.s4,
		paddingLeft: space.s4,
		backgroundColor: colors.gray3,
		borderRadius: 12,
	},
	composer: {
		backgroundColor: colors.bgElement,
		borderRadius: 16,
		paddingTop: 12,
		paddingRight: 16,
		paddingBottom: 12,
		paddingLeft: 16,
	},
	navItem: {
		display: "flex",
		alignItems: "center",
		gap: space.s3,
		minHeight: 44,
		width: "100%",
		paddingTop: 8,
		paddingRight: 8,
		paddingBottom: 8,
		paddingLeft: 8,
		borderWidth: 0,
		borderRadius: 4,
		color: colors.gray12,
		backgroundColor: "transparent",
		textAlign: "left",
		overflowWrap: "anywhere",
	},
	navItemHovered: {
		backgroundImage: colors.hoverLayer,
	},
	navItemCurrent: {
		backgroundColor: colors.selectedWash,
		color: colors.accent11,
	},
	navItemTitle: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
	},
	tabPill: {
		minWidth: 0,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		maxWidth: 320,
		paddingLeft: space.s3,
	},
	tabTitle: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
	},
	drawerBody: {
		height: "100%",
		paddingTop: "max(16px, env(safe-area-inset-top))",
	},
	drawerScroll: {
		overflowY: "auto",
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
	},
	messageText: {
		whiteSpace: "pre-wrap",
		overflowWrap: "anywhere",
		display: "block",
	},
	anywhere: {
		overflowWrap: "anywhere",
	},
	fileLabel: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		overflowWrap: "anywhere",
	},
	sendButton: {
		borderRadius: radiusStatic.circle,
		backgroundColor: colors.gray3,
	},
	disclaimer: {
		display: "block",
		textAlign: "center",
		marginTop: 8,
	},
})

type Message = { role: "user" | "assistant"; text: string; files?: string[] }
type Session = { id: number; title: string; messages: Message[] }

const initialSessions: Session[] = [
	{
		id: 1,
		title: "Workspace overview",
		messages: [
			{
				role: "user",
				text: "Give me a quick overview of this workspace.",
				files: ["README.md"],
			},
			{
				role: "assistant",
				text: "Here’s how your Halo workspace is organized.\n\nSessions keep your conversations and ongoing work together.\n\nDocuments hold the files you can open, edit, and share with Halo.\n\nExtensions add capabilities, with routines for scheduled work.\n\nOpen the sidebar to explore, or tell me what you’d like to work on next.",
			},
		],
	},
]

const documents: Record<string, string> = {
	"README.md":
		"# My workspace\n\nA place for conversations, documents, and work with Halo.\n\n## Getting started\n\nOpen a session to start a conversation. Attach a document to give Halo more context.\n\nThis is a local prototype with sample data, not a connected Halo workspace.",
	"notes.md":
		"# Notes\n\n- Explore the workspace\n- Review documents\n- Start a new session\n\nThese are sample notes for the mobile prototype.",
}

/** Standalone, local-only prototype of Halo's mobile workspace. */
function HaloNavItem(props: {
	current?: boolean
	onClick: () => void
	children: React.ReactNode
}) {
	const { hoverProps, isHovered } = useHover({})
	return (
		<button
			{...hoverProps}
			{...stylex.props(
				focusRingStyles.focusVisible,
				styles.navItem,
				props.current && styles.navItemCurrent,
				isHovered && styles.navItemHovered,
			)}
			aria-current={props.current ? "page" : undefined}
			onClick={props.onClick}
		>
			{props.children}
		</button>
	)
}

export function HaloPage() {
	const [navOpen, setNavOpen] = useState(false)
	const [sessions, setSessions] = useState(initialSessions)
	const [activeId, setActiveId] = useState(1)
	const [documentName, setDocumentName] = useState<string | null>(null)
	const [draft, setDraft] = useState("")
	const composerRef = useRef<TiptapEditor | null>(null)
	const [files, setFiles] = useState<string[]>([])
	const fileInput = useRef<HTMLInputElement>(null)
	const feed = useRef<HTMLDivElement>(null)
	const scrollToReply = useRef(false)
	const nextId = useRef(2)
	const active = sessions.find((session) => session.id === activeId)!
	const title = documentName ?? active.title

	useEffect(() => {
		if (feed.current) {
			feed.current.scrollTop = scrollToReply.current
				? feed.current.scrollHeight
				: 0
		}
		scrollToReply.current = false
	}, [active.messages.length, activeId, documentName])

	function clearDraft() {
		composerRef.current?.commands.clearContent(false)
		setDraft("")
	}

	function newSession() {
		const id = nextId.current++
		setSessions((current) => [
			...current,
			{ id, title: "New session", messages: [] },
		])
		setActiveId(id)
		setDocumentName(null)
		clearDraft()
		setFiles([])
		setNavOpen(false)
	}

	function send() {
		if (!draft.trim() && !files.length) return
		scrollToReply.current = true
		setSessions((current) =>
			current.map((session) =>
				session.id !== activeId
					? session
					: {
							...session,
							title: session.messages.length
								? session.title
								: draft.trim().slice(0, 32) || "Attached documents",
							messages: [
								...session.messages,
								{ role: "user", text: draft.trim(), files },
								{
									role: "assistant",
									text: "Your message is added to this demo session. In Halo, this is where the agent would respond and work with your documents. This prototype runs locally—no message or attachment has been uploaded.",
								},
							],
						},
			),
		)
		clearDraft()
		setFiles([])
	}

	function closeSession() {
		if (documentName) {
			setDocumentName(null)
			return
		}
		const remaining = sessions.filter((session) => session.id !== activeId)
		if (remaining.length) {
			setSessions(remaining)
			setActiveId(remaining[remaining.length - 1]!.id)
			clearDraft()
			setFiles([])
		} else {
			setSessions([{ id: activeId, title: "New session", messages: [] }])
			clearDraft()
			setFiles([])
		}
	}

	return (
		<main {...stylex.props(styles.shell)} aria-label="Halo prototype">
			<header {...stylex.props(styles.header)}>
				<Button
					variant="quiet"
					aria-label="Open sidebar"
					onPress={() => setNavOpen(true)}
				>
					<Menu />
				</Button>
				<Flex
					row
					alignItems="center"
					gap={2}
					background="app"
					radius="sm"
					style={styles.tabPill}
				>
					<Text size="sm" fontWeight={500} style={styles.tabTitle}>
						{title}
					</Text>
					<Button
						variant="quiet"
						aria-label={`Close ${title}`}
						onPress={closeSession}
					>
						<Close size="xs" />
					</Button>
				</Flex>
				<Button variant="quiet" aria-label="New session" onPress={newSession}>
					<Plus />
				</Button>
			</header>

			<Drawer
				isOpen={navOpen}
				onOpenChange={setNavOpen}
				aria-label="Workspace navigation"
			>
				<Flex column gap={8} p={6} style={styles.drawerBody}>
					<Flex row alignItems="center" justifyContent="between">
						<Text fontWeight={600}>Halo</Text>
						<Button
							variant="quiet"
							aria-label="Close sidebar"
							onPress={() => setNavOpen(false)}
						>
							<Close />
						</Button>
					</Flex>
					<Flex column gap={8} style={styles.drawerScroll}>
						<Flex column gap={3}>
							<Text size="xs" color="lowContrast" fontWeight={500}>
								Extensions
							</Text>
							<Text size="sm" color="lowContrast">
								No extensions installed.
							</Text>
						</Flex>
						<Flex column gap={2}>
							<Text size="xs" color="lowContrast" fontWeight={500}>
								Documents
							</Text>
							<Flex row gap={2} alignItems="center" py={2}>
								<Folder size="sm" />
								<Text size="sm">Workspace</Text>
							</Flex>
							{Object.keys(documents).map((name) => (
								<HaloNavItem
									key={name}
									onClick={() => {
										setDocumentName(name)
										setNavOpen(false)
									}}
								>
									<FileText size="sm" />
									{name}
								</HaloNavItem>
							))}
						</Flex>
						<Flex column gap={2}>
							<Flex row alignItems="center" justifyContent="between">
								<Text size="xs" color="lowContrast" fontWeight={500}>
									Sessions
								</Text>
								<Button
									variant="quiet"
									aria-label="Create session"
									onPress={newSession}
								>
									<Plus size="xs" />
								</Button>
							</Flex>
							{sessions.map((session) => {
								const isCurrent = !documentName && activeId === session.id
								return (
									<HaloNavItem
										key={session.id}
										current={isCurrent}
										onClick={() => {
											setActiveId(session.id)
											setDocumentName(null)
											clearDraft()
											setFiles([])
											setNavOpen(false)
										}}
									>
										<span {...stylex.props(styles.navItemTitle)}>
											{session.title}
										</span>
										{activeId === session.id && <Check size="xs" />}
									</HaloNavItem>
								)
							})}
						</Flex>
					</Flex>
					<Flex column gap={2}>
						<Text size="xs" color="lowContrast">
							Halo · Mobile prototype
						</Text>
						<Text size="xs" color="lowContrast">
							Sample data · No server connection
						</Text>
					</Flex>
				</Flex>
			</Drawer>

			{documentName ? (
				<div {...stylex.props(styles.column, styles.documentColumn)}>
					<MarkdownEditor
						key={documentName}
						initialContent={documents[documentName]}
						editable={false}
						aria-label={documentName}
					/>
				</div>
			) : (
				<>
					<div
						ref={feed}
						role="log"
						aria-label="Conversation"
						{...stylex.props(styles.column, styles.feedColumn)}
					>
						<Flex column gap={12}>
							{active.messages.map((message, index) => (
								<div
									key={index}
									{...(message.role === "user"
										? stylex.props(styles.bubble)
										: undefined)}
								>
									<Text size="md" style={styles.messageText}>
										{message.text}
									</Text>
									{message.files?.map((name, i) => (
										<Flex key={i} row gap={2} alignItems="center" pt={3}>
											<FileText size="xs" />
											<Text
												size="xs"
												color="lowContrast"
												style={styles.anywhere}
											>
												{name}
											</Text>
										</Flex>
									))}
								</div>
							))}
						</Flex>
					</div>
					<div {...stylex.props(styles.column, styles.composerColumn)}>
						<div {...stylex.props(elevationStyles.subtle, styles.composer)}>
							{files.map((name, index) => (
								<Flex key={index} row gap={2} alignItems="center">
									<FileText size="xs" />
									<Text size="xs" style={styles.fileLabel}>
										{name}
									</Text>
									<Button
										variant="quiet"
										aria-label={`Remove ${name}`}
										onPress={() =>
											setFiles((current) =>
												current.filter((_, i) => i !== index),
											)
										}
									>
										<Close size="xs" />
									</Button>
								</Flex>
							))}
							<div {...stylex.props(styles.composerScroll)}>
								<MarkdownEditor
									ref={composerRef}
									initialContent={draft}
									onChange={setDraft}
									onSubmit={send}
									placeholder="Message Halo"
									aria-label="Message Halo"
								/>
							</div>
							<Flex row alignItems="center">
								<input
									ref={fileInput}
									type="file"
									multiple
									hidden
									onChange={(event) => {
										setFiles((current) => [
											...current,
											...Array.from(
												event.target.files ?? [],
												(file) => file.name,
											),
										])
										event.target.value = ""
									}}
								/>
								<Button
									variant="quiet"
									aria-label="Add attachments"
									onPress={() => fileInput.current?.click()}
								>
									<Paperclip />
								</Button>
								<Spacer />
								<Button
									variant="quiet"
									aria-label="Send message"
									isDisabled={!draft.trim() && !files.length}
									onPress={send}
									style={styles.sendButton}
								>
									<ArrowUp />
								</Button>
							</Flex>
						</div>
						<Text size="2xs" color="lowContrast" style={styles.disclaimer}>
							Local prototype · Messages aren’t sent to a server
						</Text>
					</div>
				</>
			)}
		</main>
	)
}
