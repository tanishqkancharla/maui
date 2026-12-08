import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { useRef, useState, type Ref } from "react"
import {
	type AriaNumberFieldProps,
	type AriaSearchFieldProps,
	type AriaTextFieldOptions,
	mergeProps,
	useButton,
	useFocusRing,
	useHover,
	useLocale,
	useNumberField,
	useObjectRef,
	useSearchField,
	useTextField,
} from "react-aria"
import { useNumberFieldState, useSearchFieldState } from "react-stately"
import {
	textSansStyles,
	textSizeStyleMap,
	textStyles,
} from "../styles/presets"
import {
	colors,
	controlSize,
	fonts,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { CircleX, Minus, Plus } from "../icons"
import { Kbd } from "./Code"

const styles = stylex.create({
	input: {
		borderRadius: radius.sm,
		paddingInline: space.s4,
		paddingBlock: space.s2,
		boxShadow: {
			default: shadows.control,
			":focus-visible": shadows.focusRingControl,
		},
		position: {
			default: null,
			":focus-visible": "relative",
		},
		zIndex: {
			default: null,
			":focus-visible": 1,
		},
		outline: "none",
		width: "100%",
		minWidth: 0,
		height: controlSize.height,
		color: {
			default: colors.gray12,
			":disabled": colors.gray8,
		},
		borderWidth: 0,
		borderStyle: "none",
		backgroundColor: {
			default: colors.bgElement,
			":disabled": colors.gray2,
		},
		"::placeholder": {
			fontStyle: "italic",
			color: colors.gray8,
		},
	},
	inputInvalid: {
		boxShadow: {
			default: shadows.invalidControl,
			":focus-visible": shadows.focusRingControl,
		},
	},
	smallInput: {
		paddingInline: space.s3,
		paddingBlock: 0,
		height: controlSize.smHeight,
	},
	inputWithHint: {
		paddingRight: 28,
	},
	field: {
		display: "flex",
		flexDirection: "column",
		gap: space.s2,
		width: "100%",
		minWidth: 0,
	},
	error: {
		color: colors.invalidBorder,
	},
	frame: {
		position: "relative",
		width: "100%",
	},
	keyboardHint: {
		fontFamily: fonts.mono,
		fontVariantNumeric: "tabular-nums",
		fontFeatureSettings: '"ss05" 1',
		position: "absolute",
		top: "50%",
		right: space.s4,
		transform: "translateY(-50%)",
		pointerEvents: "none",
	},
	searchRoot: {
		position: "relative",
		width: "100%",
	},
	searchInput: {
		paddingRight: controlSize.searchPadding,
		appearance: "none",
	},
	searchClear: {
		position: "absolute",
		top: "50%",
		right: controlSize.searchClearInset,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: controlSize.searchClearSize,
		height: controlSize.searchClearSize,
		transform: "translateY(-50%)",
		zIndex: 2,
		borderWidth: 0,
		borderStyle: "none",
		borderRadius: "50%",
		backgroundColor: "transparent",
		color: colors.gray9,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		outline: "none",
		boxShadow: {
			default: null,
			":focus-visible": shadows.focusRing,
		},
	},
	searchClearHovered: {
		color: colors.gray12,
	},
	numberRoot: {
		borderRadius: radius.sm,
		boxShadow: shadows.control,
		display: "flex",
		alignItems: "center",
		width: "100%",
		height: controlSize.height,
		overflow: "hidden",
		color: colors.gray12,
		backgroundColor: colors.bgElement,
	},
	numberRootDisabled: {
		color: colors.gray8,
		backgroundColor: colors.gray2,
	},
	numberRootInvalid: {
		boxShadow: shadows.invalidControl,
	},
	numberRootFocusVisible: {
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	numberInput: {
		paddingInline: space.s4,
		paddingBlock: space.s2,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "auto",
		width: "100%",
		minWidth: 0,
		color: "inherit",
		borderWidth: 0,
		borderStyle: "none",
		outline: "none",
		backgroundColor: "transparent",
		"::placeholder": {
			fontStyle: "italic",
			color: colors.gray8,
		},
	},
	numberStepper: {
		display: "flex",
		alignSelf: "stretch",
	},
	numberStepButton: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: controlSize.numberStepperWidth,
		borderWidth: 0,
		borderStyle: "none",
		borderLeftWidth: 1,
		borderLeftStyle: "solid",
		borderLeftColor: colors.border,
		backgroundColor: "transparent",
		color: {
			default: colors.gray11,
			":disabled": colors.gray8,
		},
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		outline: "none",
	},
	numberStepButtonHovered: {
		backgroundImage: colors.hoverLayer,
	},
	numberStepButtonFirst: {
		borderRadius: 0,
	},
	numberStepButtonLast: {
		borderTopRightRadius: 4,
		borderBottomRightRadius: 4,
	},
	quietInput: {
		borderRadius: radius.sm,
		paddingInline: space.s4,
		paddingBlock: space.s2,
		width: "100%",
		minWidth: 0,
		height: controlSize.height,
		color: {
			default: colors.gray12,
			":disabled": colors.gray8,
		},
		backgroundColor: {
			default: "transparent",
			":disabled": colors.gray2,
		},
		borderWidth: 0,
		borderStyle: "none",
		outline: "none",
		boxShadow: {
			default: null,
			":focus-visible": shadows.focusRing,
		},
		position: {
			default: null,
			":focus-visible": "relative",
		},
		zIndex: {
			default: null,
			":focus-visible": 1,
		},
		"::placeholder": {
			fontStyle: "italic",
			color: colors.gray8,
		},
	},
	quietInputHovered: {
		backgroundImage: colors.hoverLayer,
	},
	quietInputInvalid: {
		boxShadow: {
			default: shadows.invalid,
			":focus-visible": shadows.focusRing,
		},
	},
})

type KeyboardHintProps = {
	/** A single-character shortcut displayed at the inline end while unfocused. */
	keyboardHint?: string
}

type BaseTextFieldProps = AriaTextFieldOptions<"input"> &
	KeyboardHintProps & {
		style?: StyleXStyles
	}
export type TextFieldSize = "default" | "sm"
export type TextFieldProps = BaseTextFieldProps & {
	/** `sm` matches `Button size="sm"` for dense rows such as tree items. */
	size?: TextFieldSize
	ref?: Ref<HTMLInputElement>
}
export type SearchFieldProps = AriaSearchFieldProps &
	KeyboardHintProps & {
		"aria-keyshortcuts"?: string
		style?: StyleXStyles
	}
export type NumberFieldProps = AriaNumberFieldProps & {
	style?: StyleXStyles
}

function useKeyboardHint() {
	const [isFocused, setIsFocused] = useState(false)
	return {
		isFocused,
		focusProps: {
			onFocus: () => setIsFocused(true),
			onBlur: () => setIsFocused(false),
		},
	}
}

function KeyboardHint(props: { children: string }) {
	return (
		<Kbd variant="quiet" style={styles.keyboardHint} aria-hidden="true">
			{props.children}
		</Kbd>
	)
}

/** Static StyleX parts for `TextField`. Pass to `stylex.props(...)`. */
export const textFieldStyles = {
	root: styles.field,
	input: ({
		size = "default",
		keyboardHint,
		isInvalid,
	}: Pick<TextFieldProps, "size" | "keyboardHint"> & {
		isInvalid?: boolean
	} = {}) =>
		[
			textSansStyles.root,
			textSizeStyleMap.sm,
			styles.input,
			isInvalid && styles.inputInvalid,
			size === "sm" && styles.smallInput,
			Boolean(keyboardHint) && styles.inputWithHint,
		] as const,
	frame: styles.frame,
	keyboardHint: styles.keyboardHint,
	error: [textSansStyles.root, textSizeStyleMap.xs, styles.error] as const,
} as const

export function TextField(props: TextFieldProps) {
	const {
		keyboardHint,
		size = "default",
		ref: forwardedRef,
		style,
		...fieldProps
	} = props
	const ref = useObjectRef(forwardedRef)
	const {
		inputProps,
		errorMessageProps,
		isInvalid,
		validationErrors,
		validationDetails,
	} = useTextField(fieldProps, ref)
	const { isFocused, focusProps } = useKeyboardHint()
	const errorMessage =
		typeof fieldProps.errorMessage === "function"
			? fieldProps.errorMessage({
					isInvalid,
					validationErrors,
					validationDetails,
				})
			: fieldProps.errorMessage
	const input = (
		<input
			{...mergeProps(inputProps, focusProps)}
			ref={ref}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap.sm,
				styles.input,
				isInvalid && styles.inputInvalid,
				size === "sm" && styles.smallInput,
				Boolean(keyboardHint) && styles.inputWithHint,
				!keyboardHint && style,
			)}
		/>
	)
	const control = keyboardHint ? (
		<div {...stylex.props(styles.frame, style)}>
			{input}
			{!isFocused ? <KeyboardHint>{keyboardHint}</KeyboardHint> : null}
		</div>
	) : (
		input
	)

	const showError = isInvalid && errorMessage != null && errorMessage !== ""

	// Keep one wrapper in every state so the input is not remounted, and does
	// not lose focus, when the error appears or disappears while typing. Spans
	// keep the field valid inside a <label>.
	return (
		<span {...stylex.props(styles.field)}>
			{control}
			{showError ? (
				<span
					{...errorMessageProps}
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap.xs,
						styles.error,
					)}
				>
					{errorMessage}
				</span>
			) : null}
		</span>
	)
}

/** Static StyleX parts for `SearchField`. Pass to `stylex.props(...)`. */
export const searchFieldStyles = {
	root: styles.searchRoot,
	input: [
		textSansStyles.root,
		textSizeStyleMap.sm,
		styles.input,
		styles.searchInput,
	] as const,
	clear: styles.searchClear,
	keyboardHint: styles.keyboardHint,
} as const

export function SearchField(props: SearchFieldProps) {
	const {
		keyboardHint,
		"aria-keyshortcuts": ariaKeyShortcuts,
		style,
		...fieldProps
	} = props
	const ref = useRef<HTMLInputElement>(null)
	const state = useSearchFieldState(fieldProps)
	const { inputProps } = useSearchField(fieldProps, state, ref)
	const { isFocused, focusProps } = useKeyboardHint()
	const { hoverProps: clearHoverProps, isHovered: clearHovered } = useHover({})

	return (
		<div {...stylex.props(styles.searchRoot, style)}>
			<input
				{...mergeProps(inputProps, focusProps)}
				ref={ref}
				aria-keyshortcuts={ariaKeyShortcuts}
				{...stylex.props(
					textSansStyles.root,
					textSizeStyleMap.sm,
					styles.input,
					styles.searchInput,
				)}
			/>
			{keyboardHint && !isFocused && state.value === "" ? (
				<KeyboardHint>{keyboardHint}</KeyboardHint>
			) : null}
			{state.value !== "" && (
				<button
					aria-label="Clear search"
					type="button"
					onMouseDown={(event) => event.preventDefault()}
					onClick={() => state.setValue("")}
					{...clearHoverProps}
					{...stylex.props(
						styles.searchClear,
						clearHovered && styles.searchClearHovered,
					)}
				>
					<CircleX size="sm" />
				</button>
			)}
		</div>
	)
}

/** Static StyleX parts for `NumberField`. Pass to `stylex.props(...)`. */
export const numberFieldStyles = {
	root: styles.numberRoot,
	rootDisabled: styles.numberRootDisabled,
	rootInvalid: styles.numberRootInvalid,
	rootFocusVisible: styles.numberRootFocusVisible,
	input: [
		textSansStyles.root,
		textSizeStyleMap.sm,
		textStyles.tabular,
		styles.numberInput,
	] as const,
	stepper: styles.numberStepper,
	stepButton: styles.numberStepButton,
	stepButtonFirst: styles.numberStepButtonFirst,
	stepButtonLast: styles.numberStepButtonLast,
} as const

export function NumberField({ style, ...props }: NumberFieldProps) {
	const ref = useRef<HTMLInputElement>(null)
	const incrementRef = useRef<HTMLButtonElement>(null)
	const decrementRef = useRef<HTMLButtonElement>(null)
	const { locale } = useLocale()
	const state = useNumberFieldState({ ...props, locale })
	const {
		inputProps,
		groupProps,
		incrementButtonProps,
		decrementButtonProps,
		isInvalid,
	} = useNumberField(props, state, ref)
	const { buttonProps: incrementProps } = useButton(
		incrementButtonProps,
		incrementRef,
	)
	const { buttonProps: decrementProps } = useButton(
		decrementButtonProps,
		decrementRef,
	)
	const { isFocusVisible, focusProps: ringFocusProps } = useFocusRing({
		within: true,
	})
	const isStepDisabled = props.isDisabled || props.isReadOnly
	const { hoverProps: decrementHoverProps, isHovered: decrementHovered } =
		useHover({ isDisabled: isStepDisabled })
	const { hoverProps: incrementHoverProps, isHovered: incrementHovered } =
		useHover({ isDisabled: isStepDisabled })

	return (
		<div
			{...mergeProps(groupProps, ringFocusProps)}
			{...stylex.props(
				styles.numberRoot,
				props.isDisabled && styles.numberRootDisabled,
				isInvalid && !isFocusVisible && styles.numberRootInvalid,
				isFocusVisible && styles.numberRootFocusVisible,
				style,
			)}
		>
			<input
				ref={ref}
				{...inputProps}
				{...stylex.props(
					textSansStyles.root,
					textSizeStyleMap.sm,
					textStyles.tabular,
					styles.numberInput,
				)}
			/>
			<div {...stylex.props(styles.numberStepper)}>
				<button
					{...mergeProps(decrementProps, decrementHoverProps)}
					ref={decrementRef}
					type="button"
					{...stylex.props(
						styles.numberStepButton,
						styles.numberStepButtonFirst,
						decrementHovered && styles.numberStepButtonHovered,
					)}
				>
					<Minus size="xs" />
				</button>
				<button
					{...mergeProps(incrementProps, incrementHoverProps)}
					ref={incrementRef}
					type="button"
					{...stylex.props(
						styles.numberStepButton,
						styles.numberStepButtonLast,
						incrementHovered && styles.numberStepButtonHovered,
					)}
				>
					<Plus size="xs" />
				</button>
			</div>
		</div>
	)
}

/** Static StyleX parts for `QuietTextField`. Pass to `stylex.props(...)`. */
export const quietTextFieldStyles = {
	input: ({
		keyboardHint,
		isInvalid,
	}: Pick<BaseTextFieldProps, "keyboardHint"> & {
		isInvalid?: boolean
	} = {}) =>
		[
			textSansStyles.root,
			textSizeStyleMap.sm,
			styles.quietInput,
			isInvalid && styles.quietInputInvalid,
			Boolean(keyboardHint) && styles.inputWithHint,
		] as const,
	frame: styles.frame,
	keyboardHint: styles.keyboardHint,
} as const

export function QuietTextField({
	keyboardHint,
	style,
	...fieldProps
}: BaseTextFieldProps) {
	const ref = useRef<HTMLInputElement>(null)
	const { inputProps, isInvalid } = useTextField(fieldProps, ref)
	const { isFocused, focusProps } = useKeyboardHint()
	const { hoverProps, isHovered } = useHover({
		isDisabled: fieldProps.isDisabled,
	})
	const input = (
		<input
			{...mergeProps(inputProps, focusProps, hoverProps)}
			ref={ref}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap.sm,
				styles.quietInput,
				isHovered && styles.quietInputHovered,
				isInvalid && styles.quietInputInvalid,
				Boolean(keyboardHint) && styles.inputWithHint,
				!keyboardHint && style,
			)}
		/>
	)

	if (!keyboardHint) return input

	return (
		<div {...stylex.props(styles.frame, style)}>
			{input}
			{!isFocused ? <KeyboardHint>{keyboardHint}</KeyboardHint> : null}
		</div>
	)
}
