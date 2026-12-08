import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import React, { useEffect, useRef, useState } from "react"
import ReactDOM from "react-dom"
import {
	mergeProps,
	mergeRefs,
	useOverlayPosition,
	useTooltip,
	useTooltipTrigger,
} from "react-aria"
import { type TooltipTriggerState, useTooltipTriggerState } from "react-stately"
import { useReducedMotion } from "motion/react"
import { motionDuration, motionEasing } from "../styles/motion"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
} from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"

export type TooltipPlacement = "top" | "bottom" | "left" | "right"

export type TooltipProps = {
	/** The content shown inside the tooltip. */
	content: React.ReactNode
	/**
	 * The trigger: one focusable element, such as a Button, that forwards its
	 * ref and passes event handlers and ARIA props to the DOM.
	 */
	children: React.ReactElement
	placement?: TooltipPlacement
	/** Warmup delay in ms before the tooltip shows on hover. */
	delay?: number
	isDisabled?: boolean
	style?: StyleXStyles
}

const styles = stylex.create({
	root: {
		borderRadius: radius.sm,
		paddingInline: space.s3,
		paddingBlock: space.s2,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		backgroundColor: colors.bgElement,
		zIndex: 1000,
		maxWidth: 240,
	},
})

/** Static StyleX styles for `Tooltip`. Pass to `stylex.props(...)`. */
export const tooltipStyles = {
	root: [
		textSansStyles.root,
		textSizeStyleMap.xs,
		textColorStyleMap.highContrast,
		styles.root,
	] as const,
} as const

export function Tooltip(props: TooltipProps) {
	const {
		content,
		children,
		placement = "top",
		delay = 400,
		isDisabled,
		style,
	} = props

	const state = useTooltipTriggerState({ delay, isDisabled })
	const triggerRef = useRef<HTMLElement>(null)
	const { triggerProps, tooltipProps } = useTooltipTrigger(
		{ delay, isDisabled },
		state,
		triggerRef,
	)

	const transition = useTooltipTransition(state.isOpen)

	// The trigger props go on the focusable element itself, as react-aria's
	// FocusableProvider does. On a wrapper, focus never opened the tooltip
	// (react-aria ignores focus on descendants) and aria-describedby missed
	// the focused element.
	const child = React.Children.only(children) as React.ReactElement<
		Record<string, unknown> & { ref?: React.Ref<HTMLElement> }
	>
	const trigger = React.cloneElement(child, {
		...mergeProps(child.props, triggerProps),
		ref: mergeRefs(child.props.ref, triggerRef),
	})

	return (
		<>
			{trigger}
			{transition.render && (
				<TooltipPopup
					state={state}
					triggerRef={triggerRef}
					placement={placement}
					animateIn={transition.animateIn}
					phase={transition.phase}
					onExited={transition.onExited}
					popupStyle={style}
					{...tooltipProps}
				>
					{content}
				</TooltipPopup>
			)}
		</>
	)
}

/**
 * Coordinates enter/exit transitions across every tooltip so the animation only
 * plays on the first tooltip to appear and the last one to disappear — not when
 * moving between adjacent triggers.
 */
let openCount = 0
let isWarm = false

function acquireEnter(): boolean {
	const animate = !isWarm
	isWarm = true
	openCount += 1
	return animate
}

function releaseExit(resolve: (animateExit: boolean) => void) {
	openCount = Math.max(0, openCount - 1)
	queueMicrotask(() => {
		if (openCount === 0) {
			isWarm = false
			resolve(true)
		} else {
			resolve(false)
		}
	})
}

type TransitionPhase = "in" | "out"

function useTooltipTransition(isOpen: boolean) {
	const [render, setRender] = useState(isOpen)
	const [animateIn, setAnimateIn] = useState(true)
	const [phase, setPhase] = useState<TransitionPhase>("in")
	const prevOpen = useRef(isOpen)
	const isHeld = useRef(false)

	useEffect(() => {
		if (isOpen === prevOpen.current) return
		prevOpen.current = isOpen

		if (isOpen) {
			isHeld.current = true
			setAnimateIn(acquireEnter())
			setPhase("in")
			setRender(true)
		} else if (isHeld.current) {
			isHeld.current = false
			releaseExit((animateExit) => {
				if (animateExit) setPhase("out")
				else setRender(false)
			})
		}
	}, [isOpen])

	// Closing before the first frame can skip transitionend entirely.
	useEffect(() => {
		if (phase !== "out" || isOpen) return
		const timeout = setTimeout(() => setRender(false), motionDuration.fast)
		return () => clearTimeout(timeout)
	}, [isOpen, phase])

	useEffect(() => {
		return () => {
			if (isHeld.current) {
				isHeld.current = false
				releaseExit(() => {})
			}
		}
	}, [])

	return {
		render,
		animateIn,
		phase,
		onExited: () => setRender(false),
	}
}

type TooltipPopupProps = {
	state: TooltipTriggerState
	triggerRef: React.RefObject<Element | null>
	placement: TooltipPlacement
	animateIn: boolean
	phase: TransitionPhase
	onExited: () => void
	popupStyle?: StyleXStyles
	children: React.ReactNode
} & React.HTMLAttributes<HTMLElement>

const hiddenTransforms: Record<string, string> = {
	top: "translate(0px, 2px)",
	bottom: "translate(0px, -2px)",
	left: "translate(2px, 0px)",
	right: "translate(-2px, 0px)",
}

const shownTransform = "translate(0px, 0px)"

function TooltipPopup(props: TooltipPopupProps) {
	const {
		state,
		triggerRef,
		placement,
		animateIn,
		phase,
		onExited,
		popupStyle,
		children,
		...otherProps
	} = props

	const overlayRef = useRef<HTMLDivElement>(null)
	const { tooltipProps } = useTooltip(otherProps, state)
	const { overlayProps, placement: actualPlacement } = useOverlayPosition({
		targetRef: triggerRef,
		overlayRef,
		placement,
		offset: 6,
		isOpen: true,
	})

	const resolvedPlacement = actualPlacement ?? placement
	const hidden = hiddenTransforms[resolvedPlacement]

	const phaseRef = useRef(phase)
	phaseRef.current = phase
	const [visible, setVisible] = useState(!animateIn)
	const reduceMotion = Boolean(useReducedMotion())

	useEffect(() => {
		if (phase === "out") {
			setVisible(false)
			return
		}
		if (!animateIn) {
			setVisible(true)
			return
		}
		const frame = requestAnimationFrame(() => setVisible(true))
		return () => cancelAnimationFrame(frame)
	}, [animateIn, phase])

	const transition =
		reduceMotion || phase === "out"
			? `opacity ${motionDuration.fast}ms ${motionEasing.out}`
			: ["opacity", "transform"]
					.map(
						(property) =>
							`${property} ${motionDuration.base}ms ${motionEasing.out}`,
					)
					.join(", ")

	const rootSx = stylex.props(...tooltipStyles.root, popupStyle)

	return ReactDOM.createPortal(
		<div
			ref={overlayRef}
			className={rootSx.className}
			{...mergeProps(otherProps, tooltipProps)}
			style={{
				...rootSx.style,
				...overlayProps.style,
				opacity: visible ? 1 : 0,
				transform:
					reduceMotion || phase === "out" || visible ? shownTransform : hidden,
				transition: phase === "in" && !animateIn ? "none" : transition,
			}}
			onTransitionEnd={(event) => {
				if (event.propertyName === "opacity" && phaseRef.current === "out") {
					onExited()
				}
			}}
		>
			{children}
		</div>,
		document.body,
	)
}
