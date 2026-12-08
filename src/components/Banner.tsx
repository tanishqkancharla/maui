import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import React, { type ComponentPropsWithoutRef, type ReactNode } from "react"
import { Button } from "./Button"
import { Text } from "./Text"
import { isMauiIcon, type IconProps } from "../icons/createIcon"
import { CheckCircle } from "../icons/CheckCircle"
import { Close } from "../icons/Close"
import { CircleX } from "../icons/CircleX"
import { Information } from "../icons/Information"
import { WarningTriangle } from "../icons/WarningTriangle"
import { textSansStyles, textSizeStyleMap } from "../styles/presets"
import {
	colors,
	controlSize,
	radius,
	space,
} from "../tokens/tokens.stylex"

export type BannerTone = "neutral" | "info" | "success" | "warning" | "danger"
export type BannerLayout = "inline" | "stacked"

export type BannerProps = Omit<
	ComponentPropsWithoutRef<"div">,
	"title" | "className" | "style"
> & {
	tone?: BannerTone
	/** Use stacked for multi-sentence messages or a title with supporting text. */
	layout?: BannerLayout
	title?: ReactNode
	/** A decorative icon. Defaults to the tone's icon; false hides it. */
	icon?: ReactNode | false
	actions?: ReactNode
	/** Adds a close button. The caller owns visibility. */
	onDismiss?: () => void
	dismissLabel?: string
	style?: StyleXStyles
}

const palettes = {
	neutral: "gray",
	info: "blue",
	success: "green",
	warning: "amber",
	danger: "red",
} as const

const icons = {
	neutral: Information,
	info: Information,
	success: CheckCircle,
	warning: WarningTriangle,
	danger: CircleX,
} as const

const styles = stylex.create({
	rootBase: {
		borderRadius: radius.lg,
		paddingTop: space.s3,
		paddingRight: space.s3,
		paddingBottom: space.s3,
		paddingLeft: space.s3,
		display: "flex",
		alignItems: "flex-start",
		gap: space.s3,
		minWidth: 0,
		borderWidth: 1,
		borderStyle: "solid",
	},
	icon: {
		flexGrow: 0,
		flexShrink: 0,
		flexBasis: "auto",
		width: "1lh",
		height: "1lh",
		marginBlockStart: `max(0px, calc((${controlSize.height} - 1lh) / 2))`,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
	},
	iconSvg: {
		width: "100%",
		height: "100%",
	},
	bodyBase: {
		display: "flex",
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "auto",
		minWidth: 0,
		flexWrap: "wrap",
		alignItems: "flex-start",
		gap: space.s4,
	},
	bodyInline: {
		flexDirection: "row",
	},
	bodyStacked: {
		flexDirection: "column",
	},
	content: {
		minWidth: 0,
		maxWidth: "100%",
		paddingBlock: `max(0px, calc((${controlSize.height} - 1lh) / 2))`,
		overflowWrap: "anywhere",
	},
	contentInline: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "12rem",
	},
	contentStacked: {
		flexGrow: 0,
		flexShrink: 1,
		flexBasis: "auto",
	},
	title: {
		display: "block",
	},
	description: {
		display: "block",
	},
	descriptionMuted: {
		color: colors.gray11,
	},
	actions: {
		display: "flex",
		alignItems: "center",
		justifyContent: "flex-end",
		flexWrap: "wrap",
		gap: space.s4,
		maxWidth: "100%",
		marginInlineStart: "auto",
	},
	dismiss: {
		flexShrink: 0,
	},
})

const rootToneStyles = stylex.create({
	neutral: {
		backgroundColor: colors.gray2,
		borderColor: colors.gray6,
	},
	info: {
		backgroundColor: colors.blue2,
		borderColor: colors.blue6,
	},
	success: {
		backgroundColor: colors.green2,
		borderColor: colors.green6,
	},
	warning: {
		backgroundColor: colors.amber2,
		borderColor: colors.amber6,
	},
	danger: {
		backgroundColor: colors.red2,
		borderColor: colors.red6,
	},
})

const iconToneStyles = stylex.create({
	neutral: { color: colors.gray11 },
	info: { color: colors.blue11 },
	success: { color: colors.green11 },
	warning: { color: colors.amber11 },
	danger: { color: colors.red11 },
})

/** Static StyleX parts for `Banner`. Pass to `stylex.props(...)`. */
export const bannerStyles = {
	root: ({ tone = "neutral" }: { tone?: BannerTone } = {}) =>
		[
			textSansStyles.root,
			textSizeStyleMap.sm,
			styles.rootBase,
			rootToneStyles[tone],
		] as const,
	icon: ({ tone = "neutral" }: { tone?: BannerTone } = {}) =>
		[styles.icon, iconToneStyles[tone]] as const,
	body: ({ layout = "inline" }: { layout?: BannerLayout } = {}) =>
		[
			styles.bodyBase,
			layout === "stacked" ? styles.bodyStacked : styles.bodyInline,
		] as const,
	content: ({ layout = "inline" }: { layout?: BannerLayout } = {}) =>
		[
			styles.content,
			layout === "stacked" ? styles.contentStacked : styles.contentInline,
		] as const,
	title: styles.title,
	description: styles.description,
	actions: styles.actions,
	dismiss: styles.dismiss,
} as const

/** Persistent in-flow message. Set role="status" or role="alert" explicitly to announce it. */
export function Banner({
	tone = "neutral",
	layout = "inline",
	title,
	children,
	icon,
	actions,
	onDismiss,
	dismissLabel = "Dismiss notification",
	style,
	...props
}: BannerProps) {
	const Icon = icons[tone]
	const iconSvgProps = stylex.props(styles.iconSvg)
	let iconNode: React.ReactNode
	if (icon === false) {
		iconNode = null
	} else if (icon === undefined) {
		iconNode = <Icon width="100%" height="100%" />
	} else if (React.isValidElement<IconProps>(icon) && isMauiIcon(icon.type)) {
		iconNode = React.cloneElement(icon, {
			width: icon.props.width ?? "100%",
			height: icon.props.height ?? "100%",
		})
	} else if (
		React.isValidElement<{
			className?: string
			style?: React.CSSProperties
		}>(icon) &&
		icon.type === "svg"
	) {
		iconNode = React.cloneElement(icon, {
			className:
				[icon.props.className, iconSvgProps.className]
					.filter(Boolean)
					.join(" ") || undefined,
			...(iconSvgProps.style
				? {
						style: icon.props.style
							? { ...iconSvgProps.style, ...icon.props.style }
							: iconSvgProps.style,
					}
				: {}),
		})
	} else {
		iconNode = icon
	}

	return (
		<div
			{...props}
			{...stylex.props(
				textSansStyles.root,
				textSizeStyleMap.sm,
				styles.rootBase,
				rootToneStyles[tone],
				style,
			)}
		>
			{icon !== false && (
				<div {...stylex.props(styles.icon, iconToneStyles[tone])} aria-hidden="true">
					{iconNode}
				</div>
			)}
			<div
				{...stylex.props(
					styles.bodyBase,
					layout === "stacked" ? styles.bodyStacked : styles.bodyInline,
				)}
			>
				<div
					{...stylex.props(
						styles.content,
						layout === "stacked" ? styles.contentStacked : styles.contentInline,
					)}
				>
					{title != null && (
						<Text size="sm" fontWeight={500} style={styles.title}>
							{title}
						</Text>
					)}
					{children != null && (
						<div
							{...stylex.props(
								styles.description,
								title != null && styles.descriptionMuted,
							)}
						>
							{children}
						</div>
					)}
				</div>
				{actions != null && actions !== false && (
					<div {...stylex.props(styles.actions)}>{actions}</div>
				)}
			</div>
			{onDismiss && (
				<Button
					variant="quiet"
					variantColor={palettes[tone]}
					aria-label={dismissLabel}
					onPress={onDismiss}
					style={styles.dismiss}
				>
					<Close size="sm" />
				</Button>
			)}
		</div>
	)
}
