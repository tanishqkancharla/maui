import * as radix from "@radix-ui/colors"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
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
import { isMauiIcon, type IconProps } from "../icons/createIcon"
import type { ColorName } from "../styles/colorNames"
import {
	colors,
	controlSize,
	fonts,
	fontSize,
	iconSize,
	lineHeight,
	motion as motionTokens,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"

export type ButtonVariant = "default" | "quiet" | "primary" | "text"
export type ButtonSize = "default" | "sm"

const pendingTransition = {
	duration: 0.4,
	ease: [0.15, 0.55, 0, 1] as const,
} as const
// The one allowed custom hover (see eslint.config.js): the shared 3.5% hover
// layer is invisible on a saturated fill, so primary lightens its top instead.
const primaryHoverSheen =
	"linear-gradient(to bottom, rgb(255 255 255 / 0.12), rgb(255 255 255 / 0))"

const styles = stylex.create({
	base: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.gray12,
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: space.s2,
		width: "fit-content",
		height: controlSize.height,
		minWidth: controlSize.minTarget,
		paddingInlineStart: space.s6,
		paddingInlineEnd: space.s6,
		paddingBlockStart: space.s4,
		paddingBlockEnd: space.s4,
		borderWidth: 0,
		borderRadius: radius.sm,
		boxShadow: shadows.control,
		textOverflow: "ellipsis",
		overflow: "hidden",
		whiteSpace: "nowrap",
		transitionProperty: {
			default: "padding-inline-start",
			"@media (prefers-reduced-motion: reduce)": "none",
		},
		transitionDuration: motionTokens.base,
		transitionTimingFunction: motionTokens.easeInOut,
	},
	defaultVariant: {
		backgroundColor: colors.bgElement,
	},
	defaultHover: {
		backgroundImage: colors.hoverLayer,
	},
	quietVariant: {
		color: colors.gray11,
		backgroundColor: "transparent",
		boxShadow: "none",
	},
	quietHover: {
		color: colors.gray12,
		backgroundImage: colors.hoverLayer,
	},
	textVariant: {
		color: colors.gray11,
		backgroundColor: "transparent",
		boxShadow: "none",
	},
	textHover: {
		color: colors.gray12,
		backgroundColor: "transparent",
	},
	textSpacing: {
		paddingInlineStart: 0,
		paddingInlineEnd: 0,
		paddingBlockStart: 0,
		paddingBlockEnd: 0,
	},
	primaryDefault: {
		color: colors.textOnAccent,
		backgroundColor: colors.accent9,
		backgroundImage: `linear-gradient(to top left, oklch(from ${colors.accent9} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8)), ${colors.accent9})`,
		boxShadow: shadows.selectedControl,
	},
	primaryDefaultHover: {
		backgroundImage: `${primaryHoverSheen}, linear-gradient(to top left, oklch(from ${colors.accent9} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8)), ${colors.accent9})`,
	},
	primaryCustom: (
		fill: string,
		textColor: string,
		gradient: string,
		shadow: string,
	) => ({
		color: textColor,
		backgroundColor: fill,
		backgroundImage: gradient,
		boxShadow: shadow,
	}),
	primaryCustomHover: (hoverGradient: string) => ({
		backgroundImage: hoverGradient,
	}),
	quietCustom: (color: string) => ({
		color,
		backgroundColor: "transparent",
		boxShadow: "none",
	}),
	quietCustomHover: (hoverColor: string, hoverLayer: string) => ({
		color: hoverColor,
		backgroundImage: hoverLayer,
	}),
	focusRingDefault: {
		outlineStyle: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: `0 0 0 1px ${colors.blueA8}, 0 0 6px ${colors.blueA5}, ${shadows.control}`,
	},
	focusRingPlain: {
		outlineStyle: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: `0 0 0 1px ${colors.blueA8}, 0 0 6px ${colors.blueA5}`,
	},
	focusRingPrimaryDefault: {
		outlineStyle: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: `0 0 0 1px ${colors.blueA8}, 0 0 6px ${colors.blueA5}, ${shadows.selectedControl}`,
	},
	focusRingWithShadow: (existingShadow: string) => ({
		outlineStyle: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: `0 0 0 1px ${colors.blueA8}, 0 0 6px ${colors.blueA5}, ${existingShadow}`,
	}),
	disabledRaised: {
		cursor: "default",
		opacity: 1,
		color: colors.gray8,
		backgroundColor: colors.bgElement,
		backgroundImage: "none",
		boxShadow: shadows.control,
	},
	disabledQuiet: {
		cursor: "default",
		opacity: 1,
		color: colors.gray8,
		backgroundColor: "transparent",
		boxShadow: "none",
	},
	sm: {
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		height: controlSize.smHeight,
		gap: space.s1,
		paddingInlineStart: space.s4,
		paddingInlineEnd: space.s4,
		paddingBlockStart: space.s2,
		paddingBlockEnd: space.s2,
	},
	withIcon: {
		paddingBlockStart: space.s3,
		paddingBlockEnd: space.s3,
	},
	withLeadingIcon: {
		paddingInlineStart: space.s4,
	},
	withTrailingIcon: {
		paddingInlineEnd: space.s4,
	},
	iconOnly: {
		paddingInlineStart: space.s3,
		paddingInlineEnd: space.s3,
	},
	smWithIcon: {
		paddingBlockStart: space.s2,
		paddingBlockEnd: space.s2,
	},
	smWithLeadingIcon: {
		paddingInlineStart: space.s3,
	},
	smWithTrailingIcon: {
		paddingInlineEnd: space.s3,
	},
	smIconOnly: {
		width: controlSize.smHeight,
		paddingInlineStart: 0,
		paddingInlineEnd: 0,
	},
	pendingDefault: {
		paddingInlineStart: `calc((${controlSize.height} - ${iconSize.xs}) / 2)`,
	},
	pendingSm: {
		paddingInlineStart: `calc((${controlSize.smHeight} - ${iconSize["2xs"]}) / 2)`,
	},
	label: {
		display: "block",
		minWidth: 0,
		textBox: "trim-both cap alphabetic",
	},
	icon: {
		flexShrink: 0,
	},
	smIcon: {
		width: iconSize.xs,
		height: iconSize.xs,
	},
	pendingIndicator: {
		display: "inline-flex",
		flexShrink: 0,
	},
	pendingIndicatorInner: {
		display: "inline-flex",
	},
	contentRoot: {
		position: "relative",
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: "inherit",
		minWidth: 0,
	},
	contentLayer: {
		display: "inline-flex",
		alignItems: "center",
		gap: "inherit",
		flexShrink: 0,
	},
	contentLayerExiting: {
		position: "absolute",
		insetBlockStart: 0,
		insetBlockEnd: 0,
		insetInlineStart: 0,
		width: "max-content",
	},
})

const darkTextOnSolid: ReadonlySet<ColorName> = new Set([
	"amber",
	"lime",
	"mint",
	"sky",
	"yellow",
])

/** Opaque hex or `rgb()`. Palette names stay ColorName (`"blue"` is Radix, not CSS `blue`). */
export type ButtonCssColor = `#${string}` | `rgb(${string}`
export type ButtonVariantColor = ColorName | ButtonCssColor

/** A palette Button's hover tint as a background-image layer. */
const hoverLayerOf = (color: string) => `linear-gradient(${color}, ${color})`

export function isCssColor(value: string): value is ButtonCssColor {
	return value.startsWith("#") || value.startsWith("rgb")
}

type RadixRecord = Record<string, string>

function radixPair(name: ColorName, alpha = false) {
	const lightKey = (
		name === "accent"
			? alpha
				? "tealA"
				: "teal"
			: alpha
				? `${name}A`
				: name
	) as keyof typeof radix
	const darkKey = (
		name === "accent"
			? alpha
				? "violetDarkA"
				: "violetDark"
			: alpha
				? `${name}DarkA`
				: `${name}Dark`
	) as keyof typeof radix
	const lightPrefix =
		name === "accent" ? (alpha ? "tealA" : "teal") : alpha ? `${name}A` : name
	const darkPrefix =
		name === "accent"
			? alpha
				? "violetA"
				: "violet"
			: alpha
				? `${name}A`
				: name
	return {
		light: radix[lightKey] as RadixRecord,
		dark: radix[darkKey] as RadixRecord,
		lightPrefix,
		darkPrefix,
	}
}

/** Drop origin alpha so custom fills stay solid. */
function opaqueColor(color: string) {
	return `oklch(from ${color} l c h / 1)`
}

/** Darken a one-off fill while preserving its hue. */
function darkerFill(color: string) {
	return `oklch(from ${color} calc(l - 0.04) c h)`
}

/**
 * White or near-black from fill lightness. Threshold sits between Radix
 * orange-9 (white text) and amber-9 (dark text).
 */
function onSolidText(color: string) {
	return `oklch(from ${color} clamp(0.2, (0.75 - l) * 100, 0.99) 0 0)`
}

/** Darker shade of a fill (OKLCH lightness offset) at an alpha. */
function fillShade(color: string, lightnessOffset: number, alpha = 1) {
	return `oklch(from ${color} calc(l - ${lightnessOffset}) c h / ${alpha})`
}

function primaryGradientForSingle(color: string) {
	return `linear-gradient(to top left, oklch(from ${color} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8)), ${color})`
}

function primaryShadowForSingle(color: string, lightEdge: string) {
	return `inset 0 .5px light-dark(transparent, rgb(255 255 255 / 0.15)), 0 1px 2px light-dark(oklch(from ${color} l c h / 0.35), oklch(from ${color} l c h / 0.18)), 0 3px 8px -3px light-dark(oklch(from ${color} l c h / 0.6), oklch(from ${color} l c h / 0.3)), 0 0 0 .5px light-dark(${lightEdge}, oklch(from ${color} 0.18 calc(c * 0.5) h))`
}

type CustomPrimaryColors = {
	fill: string
	textColor: string
	gradient: string
	hoverGradient: string
	shadow: string
}

type CustomQuietColors = {
	color: string
	hoverColor: string
	/** A background-image layer, so it stacks over any fill. */
	hoverLayer: string
}

function resolvePrimaryCustomColors(
	color: ButtonVariantColor,
): CustomPrimaryColors {
	if (isCssColor(color)) {
		const fill = opaqueColor(color)
		const gradient = primaryGradientForSingle(fill)
		return {
			fill,
			textColor: onSolidText(fill),
			gradient,
			hoverGradient: `${primaryHoverSheen}, ${gradient}`,
			shadow: primaryShadowForSingle(fill, fillShade(fill, 0, 0.35)),
		}
	}

	const solid = radixPair(color, false)
	const alpha = radixPair(color, true)
	const light9 = solid.light[`${solid.lightPrefix}9`]!
	const dark9 = solid.dark[`${solid.darkPrefix}9`]!
	const lightA6 = alpha.light[`${alpha.lightPrefix}6`]!

	const fill = light9 === dark9 ? light9 : `light-dark(${light9}, ${dark9})`
	const gradientStop =
		light9 === dark9
			? `oklch(from ${light9} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8))`
			: `light-dark(oklch(from ${light9} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8)), oklch(from ${dark9} calc(l - 0.027) calc(c * 1.05) calc(h - 6.8)))`
	const gradient = `linear-gradient(to top left, ${gradientStop}, ${fill})`
	const shadow = `inset 0 .5px light-dark(transparent, rgb(255 255 255 / 0.15)), 0 1px 2px light-dark(oklch(from ${light9} l c h / 0.35), oklch(from ${dark9} l c h / 0.18)), 0 3px 8px -3px light-dark(oklch(from ${light9} l c h / 0.6), oklch(from ${dark9} l c h / 0.3)), 0 0 0 .5px light-dark(${lightA6}, oklch(from ${dark9} 0.18 calc(c * 0.5) h))`
	const textColor = darkTextOnSolid.has(color)
		? light9 === dark9
			? onSolidText(light9)
			: `light-dark(${onSolidText(light9)}, ${onSolidText(dark9)})`
		: "white"

	return {
		fill,
		textColor,
		gradient,
		hoverGradient: `${primaryHoverSheen}, ${gradient}`,
		shadow,
	}
}

function resolveQuietCustomColors(
	variant: "quiet" | "text",
	color: ButtonVariantColor,
): CustomQuietColors {
	if (isCssColor(color)) {
		const fill = opaqueColor(color)
		return {
			color: fill,
			hoverColor: darkerFill(fill),
			hoverLayer:
				variant === "quiet"
					? hoverLayerOf(`color-mix(in oklch, ${fill} 3.5%, transparent)`)
					: "none",
		}
	}

	const solid = radixPair(color, false)
	const alpha = radixPair(color, true)
	const light11 = solid.light[`${solid.lightPrefix}11`]!
	const dark11 = solid.dark[`${solid.darkPrefix}11`]!
	const light12 = solid.light[`${solid.lightPrefix}12`]!
	const dark12 = solid.dark[`${solid.darkPrefix}12`]!
	const lightA9 = alpha.light[`${alpha.lightPrefix}9`]!
	const darkA9 = alpha.dark[`${alpha.darkPrefix}9`]!

	return {
		color: `light-dark(${light11}, ${dark11})`,
		hoverColor: `light-dark(${light12}, ${dark12})`,
		hoverLayer:
			variant === "quiet"
				? hoverLayerOf(
						`color-mix(in oklch, light-dark(${lightA9}, ${darkA9}) 3.5%, transparent)`,
					)
				: "none",
	}
}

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
> & {
	children: React.ReactNode
	size?: ButtonSize
	variant?: ButtonVariant
	variantColor?: ButtonVariantColor
	/** StyleX overrides composed after `Button`'s own styles. */
	style?: StyleXStyles
	/** Visible text beside the indicator while pending. Defaults to children. */
	pendingLabel?: string
}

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

/**
 * Idiomatic StyleX button styles for custom controls built on React Aria
 * `Button` or native `<button>`. Pass to `stylex.props(...)`.
 */
export const buttonStyles = {
	base: styles.base,
	root: ({
		variant = "default",
		size = "default",
		variantColor,
	}: Pick<ButtonProps, "variant" | "size" | "variantColor"> = {}) => {
		const isCustomPrimary =
			variant === "primary" && variantColor && variantColor !== "accent"
		const isCustomQuiet =
			(variant === "quiet" || variant === "text") &&
			variantColor &&
			variantColor !== "gray"
		const primaryCustom = isCustomPrimary
			? resolvePrimaryCustomColors(variantColor)
			: undefined
		const quietCustom = isCustomQuiet
			? resolveQuietCustomColors(variant, variantColor)
			: undefined

		return [
			styles.base,
			variant === "default" && styles.defaultVariant,
			variant === "quiet" && !quietCustom && styles.quietVariant,
			variant === "text" && !quietCustom && styles.textVariant,
			variant === "primary" && !primaryCustom && styles.primaryDefault,
			primaryCustom &&
				styles.primaryCustom(
					primaryCustom.fill,
					primaryCustom.textColor,
					primaryCustom.gradient,
					primaryCustom.shadow,
				),
			quietCustom && styles.quietCustom(quietCustom.color),
			size === "sm" && styles.sm,
			variant === "text" && styles.textSpacing,
		] as const
	},
	label: styles.label,
	leadingIcon: styles.withLeadingIcon,
	trailingIcon: styles.withTrailingIcon,
	iconOnly: styles.iconOnly,
	defaultHover: styles.defaultHover,
	quietHover: styles.quietHover,
	primaryDefaultHover: styles.primaryDefaultHover,
	disabledRaised: styles.disabledRaised,
	disabledQuiet: styles.disabledQuiet,
	focusRingDefault: styles.focusRingDefault,
	focusRingPlain: styles.focusRingPlain,
	focusRingPrimaryDefault: styles.focusRingPrimaryDefault,
	focusRingWithShadow: styles.focusRingWithShadow,
} as const

type NormalizedContent = {
	nodes: React.ReactNode[]
	hasIcon: boolean
	hasLeadingIcon: boolean
	hasTrailingIcon: boolean
	iconOnly: boolean
}

function isIconElement(
	node: React.ReactNode,
): node is React.ReactElement<IconProps> {
	return (
		React.isValidElement(node) &&
		(node.type === "svg" || isMauiIcon(node.type))
	)
}

function normalizeButtonChildren(
	children: React.ReactNode,
	size: ButtonSize,
): NormalizedContent {
	const items: Array<
		| { kind: "text"; runs: (string | number)[] }
		| { kind: "icon"; node: React.ReactElement<IconProps> }
		| { kind: "other"; node: React.ReactNode }
	> = []

	for (const child of React.Children.toArray(children)) {
		if (typeof child === "string" || typeof child === "number") {
			const prev = items[items.length - 1]
			if (prev && prev.kind === "text") {
				prev.runs.push(child)
			} else {
				items.push({ kind: "text", runs: [child] })
			}
			continue
		}
		if (isIconElement(child)) {
			items.push({ kind: "icon", node: child })
			continue
		}
		items.push({ kind: "other", node: child })
	}

	const labelProps = stylex.props(styles.label)
	const iconProps = stylex.props(styles.icon, size === "sm" && styles.smIcon)

	const nodes = items.map((item, idx) => {
		if (item.kind === "text") {
			return (
				<span
					key={`text-${idx}`}
					className={labelProps.className}
					style={labelProps.style}
				>
					{item.runs}
				</span>
			)
		}

		if (item.kind === "icon") {
			if (isMauiIcon(item.node.type)) {
				if (
					size === "sm" &&
					item.node.props.size === undefined &&
					item.node.props.width === undefined &&
					item.node.props.height === undefined
				) {
					return React.cloneElement(item.node, { size: "xs" })
				}
				return item.node
			}
			const mergedClassName = [item.node.props.className, iconProps.className]
				.filter(Boolean)
				.join(" ")
			const mergedStyle =
				item.node.props.style && iconProps.style
					? { ...iconProps.style, ...item.node.props.style }
					: item.node.props.style ?? iconProps.style
			return React.cloneElement(item.node, {
				className: mergedClassName || undefined,
				style: mergedStyle,
			})
		}

		return item.node
	})

	const iconCount = items.filter((item) => item.kind === "icon").length
	const hasIcon = iconCount > 0
	const iconOnly = items.length === 1 && items[0]?.kind === "icon"
	const hasLeadingIcon = items.length > 1 && items[0]?.kind === "icon"
	const hasTrailingIcon =
		items.length > 1 && items[items.length - 1]?.kind === "icon"

	return {
		nodes,
		hasIcon,
		hasLeadingIcon,
		hasTrailingIcon,
		iconOnly,
	}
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

	const isCustomPrimary =
		variant === "primary" && variantColor && variantColor !== "accent"
	const isCustomQuiet =
		(variant === "quiet" || variant === "text") &&
		variantColor &&
		variantColor !== "gray"
	const primaryCustom = isCustomPrimary
		? resolvePrimaryCustomColors(variantColor)
		: undefined
	const quietCustom = isCustomQuiet
		? resolveQuietCustomColors(variant, variantColor)
		: undefined

	const readyContent = normalizeButtonChildren(children, size)
	const pendingContent =
		pendingLabel !== undefined
			? normalizeButtonChildren(pendingLabel, size)
			: readyContent

	const compileForState = (state: {
		isHovered: boolean
		isDisabled: boolean
		isPending: boolean
		isFocusVisible: boolean
	}) => {
		const activeContent = state.isPending ? pendingContent : readyContent
		const canHover = state.isHovered && !state.isDisabled && !state.isPending
		const isSmall = size === "sm"
		const isQuietOrText = variant === "quiet" || variant === "text"

		return stylex.props(
			styles.base,
			// Base variant
			variant === "default" && styles.defaultVariant,
			variant === "quiet" && !quietCustom && styles.quietVariant,
			variant === "text" && !quietCustom && styles.textVariant,
			variant === "primary" && !primaryCustom && styles.primaryDefault,
			primaryCustom &&
				styles.primaryCustom(
					primaryCustom.fill,
					primaryCustom.textColor,
					primaryCustom.gradient,
					primaryCustom.shadow,
				),
			quietCustom && styles.quietCustom(quietCustom.color),
			// Size
			isSmall && styles.sm,
			// Icon-aware padding (replaced :has(> svg) selectors)
			variant !== "text" &&
				activeContent.hasIcon &&
				(isSmall ? styles.smWithIcon : styles.withIcon),
			variant !== "text" &&
				!state.isPending &&
				activeContent.hasLeadingIcon &&
				(isSmall ? styles.smWithLeadingIcon : styles.withLeadingIcon),
			variant !== "text" &&
				activeContent.hasTrailingIcon &&
				(isSmall ? styles.smWithTrailingIcon : styles.withTrailingIcon),
			variant !== "text" &&
				!state.isPending &&
				activeContent.iconOnly &&
				(isSmall ? styles.smIconOnly : styles.iconOnly),
			// Pending start inset
			variant !== "text" &&
				state.isPending &&
				(isSmall ? styles.pendingSm : styles.pendingDefault),
			// Text variant removes all padding
			variant === "text" && styles.textSpacing,
			// Hover (suppressed when disabled or pending)
			canHover && variant === "default" && styles.defaultHover,
			canHover && variant === "quiet" && !quietCustom && styles.quietHover,
			canHover && variant === "text" && !quietCustom && styles.textHover,
			canHover &&
				variant === "primary" &&
				!primaryCustom &&
				styles.primaryDefaultHover,
			canHover &&
				primaryCustom &&
				styles.primaryCustomHover(primaryCustom.hoverGradient),
			canHover &&
				quietCustom &&
				styles.quietCustomHover(quietCustom.hoverColor, quietCustom.hoverLayer),
			// Disabled
			state.isDisabled &&
				(isQuietOrText ? styles.disabledQuiet : styles.disabledRaised),
			// Focus ring (preserves active elevation shadow)
			state.isFocusVisible &&
				(state.isDisabled
					? isQuietOrText
						? styles.focusRingPlain
						: styles.focusRingDefault
					: isQuietOrText
						? styles.focusRingPlain
						: variant === "primary"
							? primaryCustom
								? styles.focusRingWithShadow(primaryCustom.shadow)
								: styles.focusRingPrimaryDefault
							: styles.focusRingDefault),
			// Consumer StyleX overrides
			style,
		)
	}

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
