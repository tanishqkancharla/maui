import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import {
	useCallback,
	useState,
	type ComponentPropsWithoutRef,
	type ReactNode,
} from "react"
import {
	AnimatePresence,
	motion,
	useReducedMotion,
	type Transition,
} from "motion/react"
import {
	Dialog as AriaDialog,
	Heading,
	Modal,
	ModalOverlay,
} from "react-aria-components"
import { motionTransition } from "../styles/motion"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textWeightStyleMap,
} from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"

export type DialogSize = "sm" | "md" | "lg"

export type DialogProps = {
	children: ReactNode
	isOpen?: boolean
	defaultOpen?: boolean
	onOpenChange?: (isOpen: boolean) => void
	/** Enables outside-click dismissal. Escape remains enabled by default. */
	isDismissable?: boolean
	isKeyboardDismissDisabled?: boolean
	size?: DialogSize
	role?: "dialog" | "alertdialog"
	"aria-label"?: string
	"aria-labelledby"?: string
	style?: StyleXStyles
}

const MotionModalOverlay = motion.create(ModalOverlay)
const MotionModal = motion.create(Modal)

const dialogEnterTransition: Transition = motionTransition("base", "out")
const dialogExitTransition: Transition = motionTransition("fast", "out")
const backdropTransition: Transition = motionTransition("fast", "out")
const reducedMotionTransition: Transition = motionTransition("fast", "out")

const styles = stylex.create({
	overlay: {
		position: "fixed",
		inset: 0,
		zIndex: 1200,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		boxSizing: "border-box",
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
		backgroundColor: "rgb(0 0 0 / 0.1)",
		overflow: "auto",
		overscrollBehavior: "contain",
	},
	modalBase: {
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		borderRadius: radius.lg,
		backgroundColor: colors.gray2,
		maxWidth: "100%",
		maxHeight: "calc(100dvh - 32px)",
		display: "flex",
		flexDirection: "column",
		boxSizing: "border-box",
		paddingTop: space.s12,
		paddingRight: space.s12,
		paddingBottom: space.s12,
		paddingLeft: space.s12,
		overflow: "hidden",
		outline: "none",
		transformOrigin: "center",
		willChange: "opacity, transform",
	},
	dialog: {
		minWidth: 0,
		minHeight: 0,
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		outline: "none",
	},
	title: {
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	// A scrolling box clips on both axes. The inset, offset by a negative margin,
	// keeps the rings and focus glow of full-width fields visible without moving them.
	body: {
		minWidth: 0,
		minHeight: 0,
		overflowY: "auto",
		marginTop: `calc(-1 * ${space.s3})`,
		marginRight: `calc(-1 * ${space.s3})`,
		marginBottom: `calc(-1 * ${space.s3})`,
		marginLeft: `calc(-1 * ${space.s3})`,
		paddingTop: space.s3,
		paddingRight: space.s3,
		paddingBottom: space.s3,
		paddingLeft: space.s3,
	},
	actions: {
		display: "flex",
		alignItems: "center",
		justifyContent: "flex-end",
		flexWrap: "wrap",
		gap: space.s4,
	},
})

const modalSizes = stylex.create({
	sm: { width: "min(440px, calc(100vw - 32px))" },
	md: { width: "min(640px, calc(100vw - 32px))" },
	lg: { width: "min(960px, calc(100vw - 32px))" },
})

/** Static StyleX parts for `Dialog`. Pass to `stylex.props(...)`. */
export const dialogStyles = {
	overlay: styles.overlay,
	modal: ({ size = "sm" }: { size?: DialogSize } = {}) =>
		[styles.modalBase, modalSizes[size]] as const,
	dialog: styles.dialog,
	title: [
		textSansStyles.root,
		textSizeStyleMap.lg,
		textWeightStyleMap[600],
		textColorStyleMap.highContrast,
		styles.title,
	] as const,
	body: styles.body,
	actions: styles.actions,
} as const

export function Dialog({
	children,
	isOpen: isOpenProp,
	defaultOpen = false,
	onOpenChange,
	isDismissable = true,
	isKeyboardDismissDisabled,
	size = "sm",
	role = "dialog",
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledby,
	style,
}: DialogProps) {
	const isControlled = isOpenProp !== undefined
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
	const isOpen = isControlled ? isOpenProp : uncontrolledOpen
	const reduceMotion = Boolean(useReducedMotion())
	const overlaySx = stylex.props(styles.overlay)
	const modalSx = stylex.props(styles.modalBase, modalSizes[size], style)
	const dialogSx = stylex.props(styles.dialog)
	const setOpen = useCallback(
		(next: boolean) => {
			if (!isControlled) {
				setUncontrolledOpen(next)
			}
			onOpenChange?.(next)
		},
		[isControlled, onOpenChange],
	)
	const enterTransition = reduceMotion
		? reducedMotionTransition
		: dialogEnterTransition
	const exitTransition = reduceMotion
		? reducedMotionTransition
		: dialogExitTransition
	const scale = reduceMotion ? 1 : 0.98

	return (
		<AnimatePresence>
			{isOpen && (
				<MotionModalOverlay
					isOpen
					onOpenChange={setOpen}
					isDismissable={isDismissable}
					isKeyboardDismissDisabled={isKeyboardDismissDisabled}
					className={overlaySx.className ?? ""}
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={
						reduceMotion ? reducedMotionTransition : backdropTransition
					}
				>
					<MotionModal
						className={modalSx.className ?? ""}
						style={modalSx.style}
						initial={{ opacity: 0, scale }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale, transition: exitTransition }}
						transition={enterTransition}
					>
						<AriaDialog
							role={role}
							aria-label={ariaLabel}
							aria-labelledby={ariaLabelledby}
							className={dialogSx.className ?? ""}
						>
							{children}
						</AriaDialog>
					</MotionModal>
				</MotionModalOverlay>
			)}
		</AnimatePresence>
	)
}

export type DialogTitleProps = Omit<
	ComponentPropsWithoutRef<typeof Heading>,
	"slot" | "className" | "style"
> & {
	style?: StyleXStyles
}

export function DialogTitle({ style, ...props }: DialogTitleProps) {
	const sx = stylex.props(...dialogStyles.title, style)
	return (
		<Heading
			{...props}
			slot="title"
			className={sx.className ?? ""}
			style={sx.style}
		/>
	)
}

export type DialogBodyProps = Omit<
	ComponentPropsWithoutRef<"div">,
	"className" | "style"
> & {
	style?: StyleXStyles
}

export function DialogBody({ style, ...props }: DialogBodyProps) {
	return <div {...props} {...stylex.props(styles.body, style)} />
}

export type DialogActionsProps = Omit<
	ComponentPropsWithoutRef<"div">,
	"className" | "style"
> & {
	style?: StyleXStyles
}

export function DialogActions({ style, ...props }: DialogActionsProps) {
	return <div {...props} {...stylex.props(styles.actions, style)} />
}
