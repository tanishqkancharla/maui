import type { ComponentProps, ReactNode } from "react"
import {
	buttonPresentation,
	type ButtonContentProps,
} from "./components/buttonStyles"
import { getThemeClassNames } from "./theme/themes"

export * from "./components/Avatar"
export * from "./components/Badge"
export * from "./components/Code"
export * from "./components/Prose"
export * from "./components/Text"
export * from "./components/Thinking"
export * from "./components/Typography"
export * from "./components/Utils"
export * from "./icons/root"
export {
	buttonStyles,
	type ButtonVariant,
	type ButtonSize,
	type ButtonVariantColor,
	type ButtonCssColor,
} from "./components/buttonStyles"
export { textStyles, layoutStyles, elevationStyles } from "./styles/presets"

const themes = getThemeClassNames()

export function MauiProvider({
	children,
	theme,
	scale,
}: {
	children: ReactNode
	theme?: "light" | "dark"
	scale?: "medium" | "large"
}) {
	const classes = [
		...(theme ? themes[theme] : []),
		...(scale ? themes[scale] : []),
	]
	return <div className={classes.join(" ")}>{children}</div>
}

export type ButtonProps = ButtonContentProps &
	Omit<
		ComponentProps<"button">,
		"className" | "style" | "disabled" | "children"
	> & {
		onPress?: () => void
		isDisabled?: boolean
		isPending?: boolean
	}

export function Button({
	children,
	size,
	variant,
	variantColor,
	style,
	pendingLabel,
	onPress,
	onClick,
	isDisabled = false,
	isPending = false,
	...props
}: ButtonProps) {
	const { compileForState, readyContent, pendingContent } = buttonPresentation({
		children,
		size,
		variant,
		variantColor,
		style,
		pendingLabel,
	})
	return (
		<button
			{...props}
			{...compileForState({
				native: true,
				isDisabled,
				isPending,
				isHovered: false,
				isFocusVisible: false,
			})}
			disabled={isDisabled || isPending}
			onClick={onClick ?? onPress}
		>
			{isPending ? pendingContent.nodes : readyContent.nodes}
		</button>
	)
}
