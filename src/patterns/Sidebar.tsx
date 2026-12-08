import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type React from "react"
import { useId } from "react"
import { mergeProps, useHover } from "react-aria"
import type { IconProps } from "../components/Icons"
import { drawerDialogMarker } from "../components/markers.stylex"
import { navigationItemStyles } from "../components/navigationItem"
import { focusRingStyles } from "../styles/presets"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"

type IconComponent = React.ComponentType<IconProps>

type SidebarProps = Omit<
	React.ComponentPropsWithoutRef<"nav">,
	"className" | "style"
> & {
	style?: StyleXStyles
}

const styles = stylex.create({
	sidebar: {
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		borderRadius: {
			default: radius.lg,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: 0,
		},
		paddingTop: space.s2,
		paddingRight: space.s2,
		paddingBottom: space.s2,
		paddingLeft: space.s2,
		backgroundColor: {
			default: colors.bgPanel,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "transparent",
		},
		width: {
			default: 240,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "100%",
		},
		minWidth: {
			default: 240,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: 0,
		},
		height: {
			default: null,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "auto",
		},
		minHeight: {
			default: null,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "100%",
		},
		overflow: {
			default: null,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "visible",
		},
		boxShadow: {
			default: shadows.subtle,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "none",
		},
	},
	section: {
		display: "flex",
		flexDirection: "column",
		gap: space.s2,
	},
	sectionLabel: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.textLowContrast,
		paddingInlineStart: `calc(${space.s4} + 16px + ${space.s3})`,
		paddingInlineEnd: space.s4,
	},
	sectionList: {
		display: "flex",
		flexDirection: "column",
		listStyleType: "none",
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		gap: 1,
	},
	item: {
		display: "grid",
		gridTemplateColumns: "16px minmax(0, 1fr) auto",
		alignItems: "center",
		columnGap: space.s3,
		minWidth: 0,
		borderWidth: 0,
		width: "100%",
		height: "auto",
		textDecoration: "none",
		textAlign: "left",
		backgroundColor: "transparent",
		color: colors.gray12,
	},
	iconWrap: {
		display: "grid",
		placeItems: "center",
		flexShrink: 0,
		color: colors.gray11,
		width: 16,
		height: 16,
	},
	iconWrapActive: {
		color: colors.accent9,
	},
	itemLabel: {
		fontSize: 13,
		lineHeight: "20px",
		minWidth: 0,
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	trailing: {
		flexShrink: 0,
	},
})

export function Sidebar({ style, children, ...props }: SidebarProps) {
	return (
		<nav {...props} {...stylex.props(styles.sidebar, style)}>
			{children}
		</nav>
	)
}

type SidebarSectionProps = {
	label: string
	children: React.ReactNode
	style?: StyleXStyles
}

export function SidebarSection(props: SidebarSectionProps) {
	const labelId = useId()

	return (
		<section {...stylex.props(styles.section, props.style)}>
			<div id={labelId} {...stylex.props(styles.sectionLabel)}>
				{props.label}
			</div>
			<ul {...stylex.props(styles.sectionList)} aria-labelledby={labelId}>
				{props.children}
			</ul>
		</section>
	)
}

type SidebarItemProps = Omit<
	React.ComponentPropsWithoutRef<"button">,
	"children" | "type" | "className" | "style"
> & {
	active?: boolean
	children: React.ReactNode
	icon?: IconComponent
	trailing?: React.ReactNode
	style?: StyleXStyles
}

export function SidebarItem({
	active,
	children,
	style,
	icon: Icon,
	trailing,
	...props
}: SidebarItemProps) {
	const { hoverProps, isHovered } = useHover({ isDisabled: props.disabled })
	return (
		<li>
			<button
				{...mergeProps(props, hoverProps)}
				type="button"
				aria-current={active ? "page" : undefined}
				{...stylex.props(
					navigationItemStyles.item,
					focusRingStyles.focusVisible,
					styles.item,
					active && navigationItemStyles.active,
					isHovered && navigationItemStyles.hovered,
					active && isHovered && navigationItemStyles.activeHovered,
					style,
				)}
			>
				<span
					{...stylex.props(styles.iconWrap, active && styles.iconWrapActive)}
				>
					{Icon ? <Icon size="sm" /> : null}
				</span>
				<span {...stylex.props(styles.itemLabel)}>{children}</span>
				{trailing ? (
					<span {...stylex.props(styles.trailing)}>{trailing}</span>
				) : null}
			</button>
		</li>
	)
}
