import * as stylex from "@stylexjs/stylex"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
	colors as colorTokens,
	controlSize as controlSizeTokens,
	radiusStatic,
	shadows,
} from "../../tokens/tokens.stylex"
import { flushSync } from "react-dom"
import type { Editor } from "@tiptap/react"
import { style, useStyles } from "purse-styles"
import { Button } from "../../components/Button"
import { MarkdownEditor } from "../../components/MarkdownEditor"
import { Thinking } from "../../components/Thinking"
import { ArrowUp } from "../../icons"
import { AssistantMessage } from "../../patterns/AssistantMessage"
import { useTheme } from "../../theme/ThemeContext"
import { backgroundColor } from "../../tokens/background"
import { colors } from "../../tokens/colors"
import { focusRing } from "../../tokens/focusRing"
import { motionEasing, motionDuration } from "../../tokens/motion"
import { prose } from "../../tokens/prose"
import { radius } from "../../tokens/radius"
import { shadow } from "../../tokens/shadow"
import { controlSize } from "../../tokens/sizing"
import { visuallyHidden } from "../../tokens/visuallyHidden"
import { RocketBlueprint } from "./RocketBlueprint"

type ChatMessage =
	| { id: string; role: "user"; content: string }
	| { id: string; role: "assistant"; content: string; streaming?: boolean }

const chatWordsAnimate = {
	animation: "fadeIn" as const,
	duration: motionDuration.fast,
}
const STREAM_TICK_MS = 38

const AGENT_REPLIES = [
	`> "Less, but better." — **Dieter Rams**

It pushes back on minimalism for its own sake. Removing things isn't the goal — keeping only what earns its place so every remaining piece can be done with real care is why I keep coming back to it.`,
	`> "Creators need an immediate connection to what they're creating." — **Bret Victor**

Long feedback loops quietly kill curiosity. When you can tweak a timing curve or spacing token and see it respond right away, you explore ten times more ideas than you would behind a slow build step.`,
	`> "The details are not the details. They make the design." — **Charles Eames**

People rarely point at a 2px tail offset or a 2% press compression and name it, yet those quiet touches are the exact difference between software that feels considered and software that feels assembled.`,
	`> "What I cannot create, I do not understand." — **Richard Feynman**

Building a small working version exposes every hand-wavy assumption you didn't realize you were carrying. Even a tiny prototype teaches more than ten pages of speculation:

\`\`\`ts
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const quad = (p0: number, p1: number, p2: number, t: number) =>
  lerp(lerp(p0, p1, t), lerp(p1, p2, t), t)
\`\`\``,
	`> "Simple things should be simple, complex things should be possible." — **Alan Kay**

A great tool meets you without ceremony on the common path, then stays out of your way when you need real depth. That balance is harder than either extreme, which is why good APIs age so well.`,
	`> "Simplicity is prerequisite for reliability." — **Edsger Dijkstra**

Every extra layer of indirection is another place for state to drift out of sync. Keeping the core state machine small makes edge cases obvious instead of surprising:

\`\`\`ts
type Phase = "idle" | "armed" | "flying" | "streaming"
const canSend = (phase: Phase, text: string) =>
  phase === "idle" && text.trim().length > 0
\`\`\``,
	`> "Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away." — **Antoine de Saint-Exupéry**

The first version of almost anything is noisy because you're still figuring out what it's about. I love this line because it frames editing — cutting controls, words, and states — as the real craft.`,
	`> "It is good to have an end to journey toward; but it is the journey that matters, in the end." — **Ursula K. Le Guin**

Goals give you a compass, not the whole meaning of the work. The part you actually remember is the back-and-forth of shaping something until it clicks.`,
	`> "Simplicity is about subtracting the obvious and adding the meaningful." — **John Maeda**

Pure subtraction can leave an interface cold and sterile. What makes a product memorable is clearing away visual clutter so one thoughtful touch — a motion curve, a crisp surface, a subtle glow — actually has room to breathe.`,
]

function createReplyPicker(pool: string[]) {
	let bag: string[] = []
	let last = ""
	return () => {
		if (bag.length === 0) {
			bag = [...pool]
			for (let i = bag.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1))
				const tmp = bag[i]!
				bag[i] = bag[j]!
				bag[j] = tmp
			}
			if (bag.length > 1 && bag[bag.length - 1] === last) {
				const tmp = bag[0]!
				bag[0] = bag[bag.length - 1]!
				bag[bag.length - 1] = tmp
			}
		}
		last = bag.pop()!
		return last
	}
}

function isReducedMotion() {
	return (
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	)
}

const tailPath =
	"M 0 4 L 0 8 L 1.6 8 C 4.4 8, 7.6 11.2, 11.0 13.3 C 12.1 13.9, 12.8 13.2, 12.3 12.1 C 11.0 9.8, 11.4 7.7, 14.2 5.3 C 15.0 4.6, 14.5 3.6, 13.5 3.6 L 0 3.6 Z"

function BubbleTail({
	className,
	active,
	durationMs,
}: {
	className: string
	active: boolean
	durationMs: number
}) {
	return (
		<svg
			className={className}
			viewBox="0 0 18 14"
			aria-hidden="true"
			data-tail={active ? "active" : "retracted"}
			style={{
				transform: active
					? "translate(0px, 0px) scale(1)"
					: "translate(-4px, -6px) scale(0.25)",
				opacity: active ? 1 : 0,
				transition:
					durationMs > 0
						? `transform ${durationMs}ms ${motionEasing.out}, opacity ${durationMs}ms ${motionEasing.out}`
						: "none",
			}}
		>
			<path d={tailPath} fill="currentColor" />
		</svg>
	)
}

/**
 * Label-less thinking indicator that smoothly FLIP-animates downward
 * whenever newly streamed lines push it to a lower Y coordinate.
 */
function SmoothThinking({
	className,
	contentLength,
}: {
	className: string
	contentLength: number
}) {
	const elRef = useRef<HTMLSpanElement | null>(null)
	const prevTopRef = useRef<number | null>(null)
	const pushAnimRef = useRef<Animation | null>(null)

	useLayoutEffect(() => {
		const el = elRef.current
		if (!el) return
		const reduced = isReducedMotion()

		// Capture current rendered Y (including any in-progress FLIP transform)
		const currentVisualTop = el.getBoundingClientRect().top
		pushAnimRef.current?.cancel()
		pushAnimRef.current = null

		const nextTop = el.getBoundingClientRect().top
		const prevTop = prevTopRef.current
		prevTopRef.current = nextTop

		if (prevTop === null) {
			if (!reduced) {
				el.animate([{ opacity: 0 }, { opacity: 1 }], {
					duration: motionDuration.fast,
					easing: motionEasing.out,
				})
			}
			return
		}

		// When layout pushed this node down (or up), animate smoothly from its last visual Y
		const dy = currentVisualTop - nextTop
		if (!reduced && Math.abs(dy) >= 1) {
			pushAnimRef.current = el.animate(
				[{ transform: `translateY(${dy}px)` }, { transform: "translateY(0px)" }],
				{ duration: motionDuration.fast, easing: motionEasing.inOut },
			)
		}
	}, [contentLength])

	return (
		<span
			ref={elRef}
			className={className}
			role="status"
			aria-label="Thinking"
			data-thinking-indicator
		>
			<Thinking size="0.65em" variant="muted" />
		</span>
	)
}

/**
 * AI chat interface built from Maui's MarkdownEditor, Button, Thinking, and
 * AssistantMessage (`@pierre/words`).
 */
export function AiChat() {
	const { resolvedTheme } = useTheme()
	const [draft, setDraft] = useState("")
	const [messages, setMessages] = useState<ChatMessage[]>([])
	const [busy, setBusy] = useState(false)
	const [multiline, setMultiline] = useState(false)
	const [retractingTail, setRetractingTail] = useState(false)
	const [status, setStatus] = useState("")

	const editor = useRef<Editor | null>(null)
	const composer = useRef<HTMLDivElement | null>(null)
	const sendBtnRef = useRef<HTMLButtonElement | null>(null)
	const feed = useRef<HTMLDivElement | null>(null)
	const frameRef = useRef<HTMLDivElement | null>(null)
	const sending = useRef(false)
	const armedBy = useRef<"enter" | "button" | null>(null)
	const compressAnim = useRef<Animation | null>(null)
	const prevComposerH = useRef<number | null>(null)
	const heightAnim = useRef<Animation | null>(null)
	const pickReply = useRef(createReplyPicker(AGENT_REPLIES))
	const msgSeq = useRef(0)
	const activeReply = useRef<{
		id: string
		fullText: string
		hasStarted: boolean
		cancel: () => void
	} | null>(null)
	const sendRef = useRef<() => void>(() => {})
	const cancelRef = useRef<() => void>(() => {})

	const c = {
		shell: useStyles(shellStyle),
		frame: useStyles(frameStyle),
		feed: useStyles(feedStyle),
		empty: useStyles(emptyStyle),
		bubble: useStyles(bubbleStyle),
		tail: useStyles(tailStyle),
		assistantRow: useStyles(assistantRowStyle),
		assistantMessage: useStyles(assistantMessageStyle),
		thinking: useStyles(thinkingStyle),
		composer: useStyles(composerStyle, multiline ? composerStackedStyle : undefined),
		editorWrap: useStyles(
			editorWrapStyle,
			multiline ? editorWrapStackedStyle : undefined,
		),
		status: useStyles(visuallyHidden),
	}

	function flushPendingReply() {
		const pending = activeReply.current
		if (!pending) return
		pending.cancel()
		activeReply.current = null
		flushSync(() => {
			setMessages((prev) =>
				pending.hasStarted
					? prev.map((m) =>
							m.id === pending.id
								? { ...m, content: pending.fullText, streaming: false }
								: m,
						)
					: prev.filter((m) => m.id !== pending.id),
			)
		})
	}

	function startAgentReply(reduced: boolean) {
		const replyId = `assistant-${++msgSeq.current}`
		const fullText = pickReply.current()

		if (reduced) {
			setMessages((prev) => [
				...prev,
				{ id: replyId, role: "assistant", content: fullText, streaming: false },
			])
			return
		}

		let cancelled = false
		let timer = 0
		const entry = {
			id: replyId,
			fullText,
			hasStarted: false,
			cancel: () => {
				cancelled = true
				window.clearTimeout(timer)
			},
		}
		activeReply.current = entry

		const wordTokens = fullText.match(/\S+\s*|\n+/g) ?? [fullText]
		let cursor = 0

		const tick = () => {
			if (cancelled) return
			entry.hasStarted = true
			const step = 1 + (Math.random() < 0.3 ? 1 : 0)
			cursor = Math.min(wordTokens.length, cursor + step)
			const chunk = wordTokens.slice(0, cursor).join("")
			const done = cursor >= wordTokens.length

			setMessages((prev) =>
				prev.map((m) =>
					m.id === replyId ? { ...m, content: chunk, streaming: !done } : m,
				),
			)
			if (feed.current) feed.current.scrollTop = feed.current.scrollHeight

			if (done) {
				if (activeReply.current === entry) activeReply.current = null
				return
			}
			const jitter = Math.round(STREAM_TICK_MS * 0.35 * (Math.random() - 0.5))
			timer = window.setTimeout(tick, Math.max(8, STREAM_TICK_MS + jitter))
		}

		timer = window.setTimeout(() => {
			if (cancelled) return
			setMessages((prev) => [
				...prev,
				{ id: replyId, role: "assistant", content: "", streaming: true },
			])
			if (feed.current) feed.current.scrollTop = feed.current.scrollHeight
			timer = window.setTimeout(tick, 450 + Math.floor(Math.random() * 320))
		}, 300)
	}

	useEffect(() => () => activeReply.current?.cancel(), [])

	function armComposer(sourceKind: "enter" | "button") {
		if (!draft.trim() || sending.current || armedBy.current) return
		armedBy.current = sourceKind
		if (isReducedMotion() || !composer.current) return
		const currentScale =
			new DOMMatrix(getComputedStyle(composer.current).transform).a || 1
		composer.current.getAnimations().forEach((a) => a.cancel())
		compressAnim.current = composer.current.animate(
			[{ transform: `scale(${currentScale})` }, { transform: "scale(.98)" }],
			{ duration: 90, fill: "forwards", easing: motionEasing.out },
		)
	}

	function cancelPress() {
		if (!armedBy.current) return
		armedBy.current = null
		compressAnim.current = null
		if (!composer.current) return
		const currentScale =
			new DOMMatrix(getComputedStyle(composer.current).transform).a || 1
		composer.current.getAnimations().forEach((a) => a.cancel())
		if (isReducedMotion() || Math.abs(currentScale - 1) < 0.001) return
		const anim = composer.current.animate(
			[{ transform: `scale(${currentScale})` }, { transform: "scale(1)" }],
			{ duration: motionDuration.fast, easing: motionEasing.out },
		)
		anim.finished.then(
			() => anim.cancel(),
			() => {},
		)
	}

	async function send() {
		if (!draft.trim() || sending.current) return
		const wasArmed = armedBy.current !== null
		const pendingCompress = compressAnim.current
		armedBy.current = null
		compressAnim.current = null
		sending.current = true
		flushPendingReply()
		flushSync(() => setBusy(true))

		const content = draft.trim()
		const userId = `user-${++msgSeq.current}`
		const source = composer.current!.querySelector(".tiptap") as HTMLElement
		const first = source.querySelector("p") || source
		const host = frameRef.current!.getBoundingClientRect()
		const reduced = isReducedMotion()

		const destination = document.createElement("div")
		destination.className = c.bubble
		destination.textContent = content
		destination.style.visibility = "hidden"
		destination.dataset.landing = "true"
		feed.current!.append(destination)
		feed.current!.scrollTop = feed.current!.scrollHeight
		const end = destination.getBoundingClientRect()

		if (!reduced) {
			composer.current!.style.height = `${composer.current!.offsetHeight}px`
			setStatus("Sending message.")
			if (wasArmed && pendingCompress) {
				await pendingCompress.finished.catch(() => {})
			} else {
				await composer.current!.animate(
					[{ transform: "scale(1)" }, { transform: "scale(.98)" }],
					{ duration: 90, fill: "forwards", easing: motionEasing.out },
				).finished
			}
			await source.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 70,
				fill: "forwards",
			}).finished
			source.style.opacity = "0"
			source.getAnimations().forEach((a) => a.cancel())
		}

		const startRange = document.createRange()
		startRange.selectNodeContents(first)
		const startText =
			startRange.getClientRects()[0] || first.getBoundingClientRect()
		const sourceFont = getComputedStyle(first).font
		editor.current?.commands.clearContent(false)
		setDraft("")

		if (!reduced) {
			const ghost = document.createElement("div")
			ghost.textContent = content
			ghost.className = c.bubble
			ghost.dataset.flight = "true"
			ghost.setAttribute("aria-hidden", "true")
			const x1 = end.left - host.left - frameRef.current!.clientLeft
			const y1 = end.top - host.top - frameRef.current!.clientTop
			Object.assign(ghost.style, {
				position: "absolute",
				left: "0px",
				top: "0px",
				zIndex: "1",
				pointerEvents: "none",
				width: `${end.width}px`,
				margin: "0",
				font: sourceFont,
				transformOrigin: "top left",
				transform: "scale(.98)",
			})
			frameRef.current!.append(ghost)
			const ghostRange = document.createRange()
			ghostRange.selectNodeContents(ghost)
			const ghostText =
				ghostRange.getClientRects()[0] || ghost.getBoundingClientRect()
			const x0 = startText.left - ghostText.left
			const y0 = startText.top - ghostText.top
			ghost.style.left = `${x0}px`
			ghost.style.top = `${y0}px`

			const ghostTail = document.createElementNS(
				"http://www.w3.org/2000/svg",
				"svg",
			)
			ghostTail.setAttribute("class", c.tail)
			ghostTail.setAttribute("viewBox", "0 0 18 14")
			ghostTail.setAttribute("aria-hidden", "true")
			const ghostTailPath = document.createElementNS(
				"http://www.w3.org/2000/svg",
				"path",
			)
			ghostTailPath.setAttribute("d", tailPath)
			ghostTailPath.setAttribute("fill", "currentColor")
			ghostTail.append(ghostTailPath)
			ghostTail.style.transformOrigin = "6px 3px"
			ghost.append(ghostTail)
			ghostTail.animate(
				[
					{ opacity: 0, transform: "translate(-4px, -6px) scale(0.25)" },
					{
						opacity: 0,
						transform: "translate(-4px, -6px) scale(0.25)",
						offset: 0.25,
					},
					{ opacity: 1, transform: "translate(0px, 0px) scale(1)", offset: 0.7 },
					{ opacity: 1, transform: "translate(0px, 0px) scale(1)" },
				],
				{
					duration: motionDuration.base,
					easing: motionEasing.out,
					fill: "forwards",
				},
			)

			setRetractingTail(true)
			const frames = Array.from({ length: 61 }, (_, i) => {
				const t = i / 60
				const u = 1 - t
				const x = u * u * x0 + 2 * u * t * (x0 + (x1 - x0) * 0.85) + t * t * x1
				const y = u * u * y0 + 2 * u * t * (y0 + 28) + t * t * y1
				return {
					transform: `translate(${x - x0}px, ${y - y0}px) scale(${0.98 + 0.02 * t})`,
					offset: t,
				}
			})
			composer.current!.animate(
				[{ transform: "scale(.98)" }, { transform: "scale(1)" }],
				{
					duration: motionDuration.base,
					fill: "forwards",
					easing: motionEasing.out,
				},
			)
			source.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: motionDuration.fast,
				fill: "forwards",
				easing: motionEasing.out,
			})
			await ghost.animate(frames, {
				duration: motionDuration.base,
				easing: motionEasing.inOut,
				fill: "forwards",
			}).finished

			flushSync(() => {
				setMessages((prev) => [...prev, { id: userId, role: "user", content }])
				setRetractingTail(false)
			})
			ghost.remove()
		} else {
			flushSync(() =>
				setMessages((prev) => [...prev, { id: userId, role: "user", content }]),
			)
		}

		destination.remove()
		composer.current!.getAnimations().forEach((a) => a.cancel())
		source.getAnimations().forEach((a) => a.cancel())
		source.style.opacity = ""
		const landedH = composer.current!.offsetHeight
		composer.current!.style.height = ""
		setStatus("Message sent.")
		prevComposerH.current = landedH
		sending.current = false
		flushSync(() => {
			setMultiline(false)
			setBusy(false)
		})
		editor.current?.commands.focus()
		startAgentReply(reduced)
	}

	// Detect single-line vs multiline with hysteresis so wrapping near Send never oscillates
	useLayoutEffect(() => {
		if (sending.current || !composer.current) return
		const source = composer.current.querySelector(".tiptap") as HTMLElement | null
		if (!source) return
		let next = multiline
		if (!draft.trim()) {
			next = false
		} else if (
			draft.includes("\n") ||
			source.querySelectorAll("p, li, pre, blockquote").length > 1
		) {
			next = true
		} else if (!multiline) {
			if (source.scrollHeight > 20) next = true
		} else {
			const p = source.querySelector("p")
			if (p) {
				const range = document.createRange()
				range.selectNodeContents(p)
				const rects = range.getClientRects()
				if (rects.length <= 1 && (rects[0]?.width ?? 0) < source.clientWidth - 44) {
					next = false
				}
			}
		}
		if (next !== multiline) {
			prevComposerH.current = composer.current.getBoundingClientRect().height
			setMultiline(next)
		}
	}, [draft, multiline])

	// Smoothly animate composer height changes; Send stays pinned to bottom: 4px; right: 4px
	useLayoutEffect(() => {
		const el = composer.current
		if (!el || sending.current) return
		heightAnim.current?.cancel()
		heightAnim.current = null
		const nextH = el.offsetHeight
		const prevH = prevComposerH.current
		prevComposerH.current = nextH
		if (prevH === null || Math.abs(nextH - prevH) < 1 || isReducedMotion()) return
		heightAnim.current = el.animate(
			[{ height: `${prevH}px` }, { height: `${nextH}px` }],
			{ duration: motionDuration.base, easing: motionEasing.inOut },
		)
	}, [draft, multiline, busy])

	sendRef.current = () => {
		void send()
	}
	cancelRef.current = cancelPress

	useEffect(() => {
		const onKeyUp = (e: KeyboardEvent) => {
			if (e.key === "Enter" && armedBy.current === "enter") {
				e.preventDefault()
				sendRef.current()
			}
		}
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape" && armedBy.current === "enter") {
				e.preventDefault()
				cancelRef.current()
			}
		}
		const onBlur = () => cancelRef.current()
		window.addEventListener("keyup", onKeyUp, true)
		window.addEventListener("keydown", onKeyDown, true)
		window.addEventListener("blur", onBlur)
		return () => {
			window.removeEventListener("keyup", onKeyUp, true)
			window.removeEventListener("keydown", onKeyDown, true)
			window.removeEventListener("blur", onBlur)
		}
	}, [])

	function focusComposerFromPoint(clientX: number, clientY: number) {
		const ed = editor.current
		const tiptap = composer.current?.querySelector(".tiptap") as HTMLElement | null
		if (!ed) return
		const maxPos = Math.max(1, ed.state.doc.content.size - 1)
		let targetPos: number | "start" | "end" = "end"
		if (tiptap) {
			const r = tiptap.getBoundingClientRect()
			if (clientY > r.bottom) {
				targetPos = "end"
			} else if (clientX < r.left) {
				targetPos = "start"
			} else if (clientX > r.right) {
				targetPos = "end"
			} else {
				const left = Math.min(Math.max(clientX, r.left + 1), r.right - 1)
				const top = Math.min(Math.max(clientY, r.top + 1), r.bottom - 1)
				const hit = ed.view.posAtCoords({ left, top })
				if (hit && hit.pos >= 1) targetPos = Math.min(hit.pos, maxPos)
			}
		}
		ed.view.focus()
		ed.commands.focus(targetPos)
	}

	return (
		<div className={c.shell}>
			<div className={c.frame} ref={frameRef}>
				<div className={c.feed} ref={feed} role="log" aria-label="Conversation">
					{messages.length === 0 && !busy ? (
						<div className={c.empty} data-empty>
							<RocketBlueprint theme={resolvedTheme} />
						</div>
					) : null}
					{messages.map((m, i) =>
						m.role === "user" ? (
							<div className={c.bubble} key={m.id}>
								{m.content}
								<BubbleTail
									className={c.tail}
									active={
										messages[i + 1]?.role !== "user" &&
										!(retractingTail && i === messages.length - 1)
									}
									durationMs={isReducedMotion() ? 0 : motionDuration.fast}
								/>
							</div>
						) : (
							<div className={c.assistantRow} key={m.id} data-assistant-message>
								{m.content ? (
									<AssistantMessage
										size="sm"
										className={c.assistantMessage}
										isAnimating={Boolean(m.streaming)}
										animated={chatWordsAnimate}
									>
										{m.content}
									</AssistantMessage>
								) : null}
								{m.streaming ? (
									<SmoothThinking
										className={c.thinking}
										contentLength={m.content.length}
									/>
								) : null}
							</div>
						),
					)}
				</div>

				<div
					className={c.composer}
					data-composer
					data-multiline={multiline ? "true" : undefined}
					ref={composer}
					onMouseDown={(e) => {
						if (busy || sending.current) return
						const target = e.target as Node
						if (sendBtnRef.current?.contains(target)) return
						const tiptap = composer.current?.querySelector(".tiptap")
						if (tiptap?.contains(target)) return
						e.preventDefault()
						focusComposerFromPoint(e.clientX, e.clientY)
					}}
					onClick={(e) => {
						if (busy || sending.current || editor.current?.isFocused) return
						const target = e.target as Node
						if (sendBtnRef.current?.contains(target)) return
						const tiptap = composer.current?.querySelector(".tiptap")
						if (tiptap?.contains(target)) return
						focusComposerFromPoint(e.clientX, e.clientY)
					}}
					onKeyDownCapture={(e) => {
						if (e.key !== "Enter" || e.nativeEvent.isComposing || e.shiftKey) {
							return
						}
						e.preventDefault()
						e.stopPropagation()
						if (!e.repeat) armComposer("enter")
					}}
				>
					<div className={c.editorWrap} inert={busy}>
						<MarkdownEditor
							ref={editor}
							onChange={setDraft}
							size="sm"
							aria-label="Message"
							placeholder="Message the assistant…"
						/>
					</div>
					<Button
						ref={sendBtnRef}
						variant="primary"
						style={aiChatSx.send}
						aria-label="Send"
						isDisabled={busy || !draft.trim()}
						onPressStart={() => armComposer("button")}
						onPress={() => {
							void send()
						}}
						onPressEnd={() => {
							queueMicrotask(() => {
								if (!sending.current && armedBy.current === "button") {
									cancelPress()
								}
							})
						}}
					>
						<ArrowUp size="sm" />
					</Button>
				</div>
			</div>
			<span role="status" className={c.status}>
				{status}
			</span>
		</div>
	)
}

const composerPad = 12
const composerMinH = 36
const composerRadius = composerMinH / 2
const bubblePad = 12
const bubbleRadius = composerRadius

// Matches Maui's primary Button diagonal gradient (`primaryButtonGradient(colors.accent[9])`).
const primaryAccentCorner = `oklch(from ${colors.accent[9]} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8))`
const primaryAccentGradient = `linear-gradient(to top left, ${primaryAccentCorner}, ${colors.accent[9]})`

const shellStyle = style({
	height: "100%",
	width: "100%",
	minHeight: 0,
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	overflow: "hidden",
})

const frameStyle = style({
	position: "relative",
	flex: 1,
	minHeight: 0,
	width: "100%",
	maxWidth: "740px",
	display: "flex",
	flexDirection: "column",
	overflow: "hidden",
})

const feedStyle = style({
	flex: 1,
	minHeight: 0,
	overflowY: "auto",
	padding: "28px 20px 20px",
	display: "flex",
	flexDirection: "column",
	gap: "10px",
})

const emptyStyle = style({
	flex: 1,
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	justifyContent: "center",
	textAlign: "center",
	padding: "24px",
})

const bubbleStyle = style(prose("sm").paragraph, {
	position: "relative",
	backgroundColor: colors.accent[9],
	backgroundImage: primaryAccentGradient,
	color: "white",
	padding: `${bubblePad}px`,
	borderRadius: `${bubbleRadius}px`,
	textBox: "trim-both cap alphabetic",
	maxWidth: "80%",
	alignSelf: "flex-end",
	whiteSpace: "pre-wrap",
	overflowWrap: "anywhere",
})

const tailStyle = style({
	position: "absolute",
	right: "2px",
	bottom: "-5.5px",
	width: "18px",
	height: "14px",
	// Matches the bottom-right corner stop of `primaryAccentGradient`.
	color: primaryAccentCorner,
	pointerEvents: "none",
	overflow: "visible",
	transformOrigin: "6px 3px",
})

const assistantRowStyle = style({
	width: "100%",
	alignSelf: "stretch",
	display: "flex",
	flexDirection: "column",
	gap: "8px",
	padding: "4px 0 8px",
})

const assistantMessageStyle = style({
	maxWidth: "none",
	width: "100%",
	lineHeight: 1.55,
})

const thinkingStyle = style({
	display: "inline-flex",
	alignItems: "center",
	alignSelf: "flex-start",
	paddingTop: "2px",
})

const composerStyle = style(shadow.subtle, {
	position: "relative",
	zIndex: 2,
	display: "flex",
	alignItems: "center",
	minHeight: `${composerMinH}px`,
	boxSizing: "border-box",
	backgroundColor: backgroundColor.element,
	borderRadius: `${composerRadius}px`,
	padding: `${composerPad}px`,
	margin: "0 20px 24px",
	overflow: "hidden",
	cursor: "text",
	caretColor: colors.accent[9],
	transformOrigin: "center bottom",
	"& .ProseMirror": { minHeight: "auto", caretColor: colors.accent[9] },
	"& .tiptap > p": {
		position: "relative",
		textBox: "trim-both cap alphabetic",
	},
	"& .tiptap > p.is-editor-empty:first-child::before": {
		float: "none",
		position: "absolute",
		top: 0,
		left: 0,
		height: "auto",
		textBox: "trim-both cap alphabetic",
	},
})

const composerStackedStyle = style({
	alignItems: "flex-start",
	padding: `${composerPad}px ${composerPad}px 44px ${composerPad}px`,
})

const editorWrapStyle = style({
	flex: 1,
	minWidth: 0,
	paddingRight: "32px",
})

const editorWrapStackedStyle = style({
	flex: 1,
	minWidth: 0,
	paddingRight: 0,
})

const aiChatSx = stylex.create({
	send: {
		borderRadius: radiusStatic.circle,
		position: "absolute",
		right: 4,
		bottom: 4,
		width: controlSizeTokens.height,
		height: controlSizeTokens.height,
		minWidth: controlSizeTokens.height,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		boxShadow: {
			default: "none",
			":focus-visible": shadows.focusRing,
			":disabled": "none",
		},
		cursor: {
			default: "pointer",
			":disabled": "default",
		},
		opacity: {
			default: null,
			":disabled": 0.8,
		},
		color: {
			default: null,
			":disabled": "white",
		},
		backgroundColor: {
			default: null,
			":disabled": colorTokens.accent9,
		},
		backgroundImage: {
			default: null,
			":disabled": `linear-gradient(to top left, oklch(from ${colorTokens.accent9} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8)), ${colorTokens.accent9})`,
		},
	},
})
