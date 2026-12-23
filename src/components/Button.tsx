import * as stylex from "@stylexjs/stylex"
import React, { useCallback, useLayoutEffect, useState } from "react"
import {
	AnimatePresence,
	motion,
	useIsPresent,
	useReducedMotion,
	type Transition,
} from "motion/react"
import { useId, useObjectRef } from "react-aria"
import {
	Button as RACButton,
	ProgressBar,
	type ButtonProps as RACButtonProps,
} from "react-aria-components"
import { ActivityIndicator } from "./ActivityIndicator"
import { useFocus } from "../hooks/useFocus"
import { useRefCurrent } from "../hooks/useRefCurrent"
import {
	buttonPresentation,
	styles,
	type ButtonContentProps,
} from "./buttonStyles"

export {
	buttonStyles,
	isCssColor,
	type ButtonCssColor,
	type ButtonSize,
	type ButtonVariant,
	type ButtonVariantColor,
} from "./buttonStyles"

const pendingTransition = {
	duration: 0.4,
	ease: [0.15, 0.55, 0, 1] as const,
} as const
type ButtonAttributes = React.DetailedHTMLProps<
	React.ButtonHTMLAttributes<HTMLButtonElement>,
	HTMLButtonElement
>

type ButtonData = {
	id: string
	focused: boolean
}

export type ButtonProps = Omit<
	RACButtonProps,
	"children" | "className" | "style"
> &
	ButtonContentProps

export function useButton(
	props: Pick<ButtonProps, "onClick" | "onFocus">,
	forwardedRef?: React.ForwardedRef<HTMLButtonElement>,
): [
	ButtonData,
	Pick<ButtonAttributes, "ref"> & Pick<RACButtonProps, "onClick" | "onFocus">,
] {
	const ref = useObjectRef(forwardedRef)
	const id = useId()
	const [focused, focusProps] = useFocus(id, ref)

	const onClickRef = useRefCurrent(props.onClick)
	const onFocusRef = useRefCurrent(props.onFocus)

	const onClick = useCallback<NonNullable<RACButtonProps["onClick"]>>(
		(event) => {
			focusProps.onFocus(event)
			onClickRef.current?.(event)
		},
		[],
	)
	const onFocus = useCallback<NonNullable<RACButtonProps["onFocus"]>>(
		(event) => {
			focusProps.onFocus(event)
			onFocusRef.current?.(event)
		},
		[],
	)

	return [
		{ focused, id },
		{ ref, onClick, onFocus },
	]
}

export const Button = React.forwardRef(function Button(
	props: ButtonProps,
	forwardedRef: React.ForwardedRef<HTMLButtonElement>,
) {
	const {
		children,
		style,
		onClick,
		onFocus,
		type = "button",
		size = "default",
		variant = "default",
		variantColor,
		isDisabled,
		pendingLabel,
		...buttonProps
	} = props

	const [, attributes] = useButton({ onClick, onFocus }, forwardedRef)
	const { compileForState, readyContent, pendingContent } = buttonPresentation({
		children,
		style,
		size,
		variant,
		variantColor,
		pendingLabel,
	})

	return (
		<RACButton
			{...buttonProps}
			ref={attributes.ref}
			type={type}
			isDisabled={isDisabled}
			className={(renderProps) => compileForState(renderProps).className ?? ""}
			style={(renderProps) => compileForState(renderProps).style ?? {}}
			onClick={attributes.onClick}
			onFocus={attributes.onFocus}
		>
			{({ isPending }) => (
				<ButtonContents isPending={isPending}>
					{isPending && (
						<ProgressBar
							isIndeterminate
							aria-label="Pending"
							{...stylex.props(styles.pendingIndicator)}
						>
							<span
								aria-hidden="true"
								{...stylex.props(styles.pendingIndicatorInner)}
							>
								<ActivityIndicator
									variant="primary"
									size={size === "sm" ? "2xs" : "xs"}
								/>
							</span>
						</ProgressBar>
					)}
					{isPending ? pendingContent.nodes : readyContent.nodes}
				</ButtonContents>
			)}
		</RACButton>
	)
})

function ButtonContents({
	isPending,
	children,
}: {
	isPending: boolean
	children: React.ReactNode
}) {
	const [width, setWidth] = useState<number>()
	const reduceMotion = useReducedMotion()
	const transition = reduceMotion ? { duration: 0 } : pendingTransition

	return (
		<motion.span
			{...stylex.props(styles.contentRoot)}
			initial={false}
			animate={{ width: width ?? "auto" }}
			transition={transition}
		>
			<AnimatePresence initial={false}>
				<ButtonContentLayer
					key={isPending ? "pending" : "ready"}
					onResize={setWidth}
					transition={transition}
				>
					{children}
				</ButtonContentLayer>
			</AnimatePresence>
		</motion.span>
	)
}

function ButtonContentLayer({
	children,
	onResize,
	transition,
}: {
	children: React.ReactNode
	onResize: (width: number) => void
	transition: Transition
}) {
	const ref = React.useRef<HTMLSpanElement>(null)
	const isPresent = useIsPresent()

	useLayoutEffect(() => {
		const node = ref.current
		if (!node || !isPresent) return
		// The on-screen box includes ancestors' transforms, and ResizeObserver
		// doesn't fire when they end, so a button measured inside a scaled or
		// tilted container would keep a width too small for its label. Use the
		// layout width then; it ignores transforms.
		const measure = () => {
			const width = node.getBoundingClientRect().width
			onResize(
				Math.abs(width - node.offsetWidth) > 1 ? node.offsetWidth + 1 : width,
			)
		}
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(node)
		return () => observer.disconnect()
	}, [isPresent, onResize, ref])

	return (
		<motion.span
			ref={ref}
			{...stylex.props(
				styles.contentLayer,
				!isPresent && styles.contentLayerExiting,
			)}
			data-button-content={isPresent ? "" : undefined}
			aria-hidden={!isPresent || undefined}
			inert={!isPresent || undefined}
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={transition}
		>
			{children}
		</motion.span>
	)
}
