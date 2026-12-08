import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type PointerEvent as ReactPointerEvent,
	type ReactNode,
} from "react"
import {
	Dialog as AriaDialog,
	Heading,
	Modal,
	ModalOverlay,
} from "react-aria-components"
import { useLocale } from "react-aria"
import {
	animate,
	motion,
	useMotionTemplate,
	useMotionValue,
	useReducedMotion,
	useTransform,
} from "motion/react"
import { dragSpring, motionTransition } from "../styles/motion"
import { visuallyHiddenStyles } from "../styles/presets"
import { colors } from "../tokens/tokens.stylex"
import { drawerDialogMarker } from "./markers.stylex"

export type DrawerSide = "start" | "end"

export type DrawerProps = {
	children: ReactNode
	isOpen?: boolean
	defaultOpen?: boolean
	onOpenChange?: (isOpen: boolean) => void
	/** Logical edge. `useLocale` maps start/end to a physical side. */
	side?: DrawerSide
	/** Tap scrim, swipe toward the edge, and RAC outside-dismiss. Default true. */
	isDismissable?: boolean
	"aria-label"?: string
	"aria-labelledby"?: string
	style?: StyleXStyles
}

const PANEL_WIDTH_PX = 240
const PANEL_MAX_VW = 85
const SCRIM_ALPHA = 0.32
const DISMISS_OFFSET_RATIO = 0.35
const DISMISS_VELOCITY = 500
const AXIS_INTENT_PX = 10

const MotionModalOverlay = motion.create(ModalOverlay)
const panelSpring = dragSpring
const reducedMotionTransition = motionTransition("fast", "out")

const snapBackTransition = {
	type: "inertia" as const,
	bounceStiffness: 300,
	bounceDamping: 40,
	timeConstant: 300,
}

function measurePanelWidth() {
	if (typeof window === "undefined") {
		return PANEL_WIDTH_PX
	}
	return Math.min(PANEL_WIDTH_PX, (window.innerWidth * PANEL_MAX_VW) / 100)
}

const styles = stylex.create({
	overlay: {
		position: "fixed",
		inset: 0,
		zIndex: 1100,
		overflow: "hidden",
		overscrollBehavior: "none",
	},
	reducedMotionScrim: {
		backgroundColor: "rgb(0 0 0 / 0.32)",
	},
	modal: {
		position: "absolute",
		top: 0,
		bottom: 0,
		width: "min(240px, 85vw)",
		maxWidth: "85vw",
		height: "100%",
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		outline: "none",
		overflow: "visible",
		backgroundColor: "transparent",
		boxShadow: "none",
	},
	modalStart: {
		insetInlineStart: 0,
	},
	modalEnd: {
		insetInlineEnd: 0,
	},
	panel: {
		backgroundColor: colors.bgElement,
		width: "100%",
		height: "100%",
		display: "flex",
		flexDirection: "column",
		overflow: "hidden",
		borderRadius: 0,
		willChange: "transform",
		touchAction: "pan-y",
		userSelect: "none",
		boxShadow: `0 0 0 1px ${colors.outline}`,
	},
	dialog: {
		height: "100%",
		minHeight: 0,
		overflowY: "auto",
		overscrollBehavior: "contain",
		touchAction: "pan-y",
		outline: "none",
		display: "flex",
		flexDirection: "column",
	},
})

/** Static StyleX parts for `Drawer`. Pass to `stylex.props(...)`. */
export const drawerStyles = {
	overlay: styles.overlay,
	reducedMotionScrim: styles.reducedMotionScrim,
	modal: styles.modal,
	modalStart: styles.modalStart,
	modalEnd: styles.modalEnd,
	panel: styles.panel,
	dialog: [styles.dialog, drawerDialogMarker] as const,
	title: visuallyHiddenStyles.root,
} as const

export function Drawer({
	children,
	isOpen: isOpenProp,
	defaultOpen = false,
	onOpenChange,
	side = "start",
	isDismissable = true,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledby,
	style,
}: DrawerProps) {
	const isControlled = isOpenProp !== undefined
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
	const isOpen = isControlled ? isOpenProp : uncontrolledOpen

	const setOpen = useCallback(
		(next: boolean) => {
			if (!isControlled) {
				setUncontrolledOpen(next)
			}
			onOpenChange?.(next)
		},
		[isControlled, onOpenChange],
	)

	if (!isOpen) {
		return null
	}

	return (
		<DrawerLayer
			side={side}
			isDismissable={isDismissable}
			ariaLabel={ariaLabel}
			ariaLabelledby={ariaLabelledby}
			style={style}
			onOpenChange={setOpen}
		>
			{children}
		</DrawerLayer>
	)
}

function DrawerLayer({
	children,
	side,
	isDismissable,
	ariaLabel,
	ariaLabelledby,
	style,
	onOpenChange,
}: {
	children: ReactNode
	side: DrawerSide
	isDismissable: boolean
	ariaLabel?: string
	ariaLabelledby?: string
	style?: StyleXStyles
	onOpenChange: (isOpen: boolean) => void
}) {
	const { direction } = useLocale()
	const reduceMotion = Boolean(useReducedMotion())
	const overlaySx = stylex.props(
		styles.overlay,
		reduceMotion && styles.reducedMotionScrim,
	)
	const modalSx = stylex.props(
		styles.modal,
		side === "end" ? styles.modalEnd : styles.modalStart,
	)
	const panelSx = stylex.props(styles.panel, style)
	const dialogSx = stylex.props(styles.dialog, drawerDialogMarker)
	const titleSx = stylex.props(visuallyHiddenStyles.root)

	const closing = useRef(false)
	const panelRef = useRef<HTMLDivElement | null>(null)
	const suppressClick = useRef(false)
	const axisLock = useRef<"pending" | "x" | "y" | null>(null)
	const activePointer = useRef<number | null>(null)
	const pointerOrigin = useRef({ x: 0, y: 0, startX: 0 })
	const lastMove = useRef({ x: 0, t: 0, v: 0 })
	const enterAnimation = useRef<ReturnType<typeof animate> | null>(null)

	const panelWidth = measurePanelWidth()
	const closesToNegativeX =
		(side === "start" && direction !== "rtl") ||
		(side === "end" && direction === "rtl")
	const closedX = closesToNegativeX ? -panelWidth : panelWidth
	const x = useMotionValue(reduceMotion ? 0 : closedX)
	const overlayOpacity = useMotionValue(reduceMotion ? 0 : 1)
	const progress = useTransform(x, [closedX, 0], [0, 1])
	const scrimBackground = useMotionTemplate`rgb(0 0 0 / calc(${SCRIM_ALPHA} * ${progress}))`
	const canDrag = isDismissable && !reduceMotion
	const dismissOffset = panelWidth * DISMISS_OFFSET_RATIO

	useEffect(() => {
		if (reduceMotion) {
			overlayOpacity.set(0)
			void animate(overlayOpacity, 1, reducedMotionTransition)
			return
		}
		x.set(closedX)
		enterAnimation.current = animate(x, 0, panelSpring())
		return () => {
			enterAnimation.current?.stop()
			enterAnimation.current = null
		}
	}, [closedX, overlayOpacity, reduceMotion, x])

	useEffect(() => {
		const node = panelRef.current
		if (!node) {
			return
		}
		const preventNativeDrag = (event: DragEvent) => {
			event.preventDefault()
		}
		node.addEventListener("dragstart", preventNativeDrag)
		return () => node.removeEventListener("dragstart", preventNativeDrag)
	}, [])

	const requestOpenChange = useCallback(
		(next: boolean, releaseVelocity?: number) => {
			if (next) {
				onOpenChange(true)
				return
			}
			if (closing.current) {
				return
			}
			closing.current = true
			enterAnimation.current?.stop()
			if (reduceMotion) {
				void animate(overlayOpacity, 0, reducedMotionTransition).then(() => {
					onOpenChange(false)
				})
				return
			}
			void animate(x, closedX, panelSpring(releaseVelocity)).then(() => {
				onOpenChange(false)
			})
		},
		[closedX, onOpenChange, overlayOpacity, reduceMotion, x],
	)

	const clampDragX = useCallback(
		(next: number) => {
			return closesToNegativeX
				? Math.min(0, Math.max(closedX, next))
				: Math.max(0, Math.min(closedX, next))
		},
		[closedX, closesToNegativeX],
	)

	const finishDrag = useCallback(() => {
		const offset = x.get()
		const velocity = lastMove.current.v
		const shouldClose =
			isDismissable &&
			(closesToNegativeX
				? offset < -dismissOffset || velocity < -DISMISS_VELOCITY
				: offset > dismissOffset || velocity > DISMISS_VELOCITY)
		if (shouldClose) {
			suppressClick.current = true
			const exitVelocity = closesToNegativeX
				? Math.min(velocity, 0)
				: Math.max(velocity, 0)
			requestOpenChange(false, exitVelocity)
			return
		}
		void animate(x, 0, { ...snapBackTransition, min: 0, max: 0 })
	}, [closesToNegativeX, dismissOffset, isDismissable, requestOpenChange, x])

	const onPointerDown = useCallback(
		(event: ReactPointerEvent<HTMLDivElement>) => {
			suppressClick.current = false
			const target = event.target
			if (target instanceof Element) {
				const link = target.closest("a")
				if (link instanceof HTMLElement) {
					link.draggable = false
				}
			}
			if (!canDrag || event.button !== 0 || activePointer.current !== null) {
				return
			}
			activePointer.current = event.pointerId
			axisLock.current = "pending"
			pointerOrigin.current = {
				x: event.clientX,
				y: event.clientY,
				startX: x.get(),
			}
			lastMove.current = { x: event.clientX, t: event.timeStamp, v: 0 }
		},
		[canDrag, x],
	)

	const onPointerMove = useCallback(
		(event: PointerEvent) => {
			if (
				!canDrag ||
				axisLock.current == null ||
				event.pointerId !== activePointer.current
			) {
				return
			}
			const dx = event.clientX - pointerOrigin.current.x
			const dy = event.clientY - pointerOrigin.current.y
			if (axisLock.current === "pending") {
				if (Math.abs(dx) < AXIS_INTENT_PX && Math.abs(dy) < AXIS_INTENT_PX) {
					return
				}
				if (Math.abs(dx) > Math.abs(dy)) {
					axisLock.current = "x"
					enterAnimation.current?.stop()
					try {
						panelRef.current?.setPointerCapture(event.pointerId)
					} catch {
						// Safari can reject capture. The window listeners remain the fallback.
					}
				} else {
					axisLock.current = "y"
					return
				}
			}
			if (axisLock.current !== "x") {
				return
			}
			event.preventDefault()
			const dt = event.timeStamp - lastMove.current.t
			if (dt > 0) {
				lastMove.current.v = ((event.clientX - lastMove.current.x) / dt) * 1000
			}
			lastMove.current = {
				x: event.clientX,
				t: event.timeStamp,
				v: lastMove.current.v,
			}
			const next = clampDragX(pointerOrigin.current.startX + dx)
			if (Math.abs(next) > 8) {
				suppressClick.current = true
			}
			x.set(next)
		},
		[canDrag, clampDragX, x],
	)

	const onPointerUp = useCallback(
		(event: PointerEvent) => {
			if (event.pointerId !== activePointer.current) {
				return
			}
			if (axisLock.current === "x") {
				try {
					if (panelRef.current?.hasPointerCapture(event.pointerId)) {
						panelRef.current.releasePointerCapture(event.pointerId)
					}
				} catch {
					// The pointer may already be cancelled or released by Safari.
				}
				finishDrag()
			}
			axisLock.current = null
			activePointer.current = null
		},
		[finishDrag],
	)

	useEffect(() => {
		if (!canDrag) {
			return
		}
		window.addEventListener("pointermove", onPointerMove, { passive: false })
		window.addEventListener("pointerup", onPointerUp)
		window.addEventListener("pointercancel", onPointerUp)
		return () => {
			window.removeEventListener("pointermove", onPointerMove)
			window.removeEventListener("pointerup", onPointerUp)
			window.removeEventListener("pointercancel", onPointerUp)
		}
	}, [canDrag, onPointerMove, onPointerUp])

	return (
		<MotionModalOverlay
			isOpen
			onOpenChange={requestOpenChange}
			isDismissable={isDismissable}
			className={overlaySx.className ?? ""}
			style={
				reduceMotion
					? { opacity: overlayOpacity }
					: { backgroundColor: scrimBackground }
			}
		>
			<Modal className={modalSx.className ?? ""} data-side={side}>
				<motion.div
					ref={panelRef}
					className={panelSx.className}
					data-side={side}
					style={
						reduceMotion
							? panelSx.style
							: {
									...panelSx.style,
									x,
									touchAction: canDrag ? "pan-y" : "auto",
								}
					}
					initial={reduceMotion ? false : { x: closedX }}
					onPointerDownCapture={onPointerDown}
					onClickCapture={(event) => {
						if (!suppressClick.current) {
							return
						}
						event.preventDefault()
						event.stopPropagation()
						suppressClick.current = false
					}}
				>
					<AriaDialog
						className={dialogSx.className ?? ""}
						aria-label={ariaLabel}
						aria-labelledby={ariaLabelledby}
					>
						{ariaLabel && !ariaLabelledby ? (
							<Heading slot="title" className={titleSx.className ?? ""}>
								{ariaLabel}
							</Heading>
						) : null}
						{children}
					</AriaDialog>
				</motion.div>
			</Modal>
		</MotionModalOverlay>
	)
}
