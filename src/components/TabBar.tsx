import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import React, { useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "react-aria"
import { Button as RACButton } from "react-aria-components"
import {
	colors,
	controlSize,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { Button, buttonStyles } from "./Button"
import { Icons } from "./Icons"

export type TabBarItem = {
	id: string
	label: string
	icon?: React.ReactNode
	isClosable?: boolean
	/**
	 * Make this tab an HTML drag source. Pair with `onItemDragStart` /
	 * `onItemDragEnd` to wire a drop target (within the bar via `onReorder`,
	 * or a caller-owned target outside it).
	 */
	isDraggable?: boolean
}

export type TabBarProps = {
	items: readonly TabBarItem[]
	selectedId: string
	onSelectionChange: (id: string) => void
	onClose?: (id: string) => void
	/**
	 * Reorder within the bar: called with the dragged tab id and the tab it was
	 * dropped on. When set, the bar accepts drops on its tabs.
	 */
	onReorder?: (activeId: string, overId: string) => void
	/** Fires on dragstart for a tab with `isDraggable`. Use it to set drag data. */
	onItemDragStart?: (id: string, event: React.DragEvent<HTMLElement>) => void
	/** Fires on dragend for a tab with `isDraggable`. */
	onItemDragEnd?: (id: string, event: React.DragEvent<HTMLElement>) => void
	onAdd?: () => void
	addLabel?: string
	"aria-label": string
	style?: StyleXStyles
}

const styles = stylex.create({
	root: {
		display: "flex",
		alignItems: "center",
		height: `calc(${controlSize.height} + ${space.s3} * 2)`,
		minWidth: 0,
		paddingInline: space.s4,
		backgroundColor: colors.bgApp,
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.gray6,
	},
	list: {
		display: "flex",
		alignItems: "center",
		flexGrow: 0,
		flexShrink: 1,
		flexBasis: "auto",
		minWidth: 0,
		paddingBlock: space.s3,
		overflowX: "auto",
		overflowY: "hidden",
		scrollbarWidth: "none",
		"::-webkit-scrollbar": {
			display: "none",
		},
	},
	tab: {
		position: "relative",
		display: "flex",
		alignItems: "center",
		flexGrow: 0,
		flexShrink: 1,
		flexBasis: "140px",
		width: 140,
		minWidth: 56,
		maxWidth: 140,
	},
	tabDragging: {
		opacity: 0.5,
	},
	tabButton: {
		width: "100%",
		minWidth: 0,
		justifyContent: "flex-start",
	},
	tabButtonReserveClose: {
		paddingInlineEnd: 32,
	},
	tabButtonSelected: {
		backgroundColor: colors.bgElement,
	},
	tabButtonQuietHover: {
		color: colors.gray12,
		backgroundColor: `color-mix(in oklch, ${colors.grayA9} 3.5%, transparent)`,
	},
	tabButtonSelectedFocus: {
		outline: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRingControl,
	},
	tabButtonQuietFocus: {
		outline: "none",
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRing,
	},
	tabLabel: {
		minWidth: 0,
		overflow: "hidden",
		textOverflow: "ellipsis",
		textBox: "normal",
		whiteSpace: "nowrap",
	},
	close: {
		position: "absolute",
		top: "50%",
		insetInlineEnd: space.s1,
		zIndex: 1,
		width: controlSize.smHeight,
		minWidth: controlSize.smHeight,
		maxWidth: controlSize.smHeight,
		flexShrink: 0,
		transform: "translateY(-50%)",
	},
	closeHidden: {
		opacity: 0,
		pointerEvents: "none",
	},
	closeSelectedHover: {
		backgroundColor: {
			default: "transparent",
			":hover": colors.bgElementHover,
		},
	},
	separator: {
		flexGrow: 0,
		flexShrink: 0,
		flexBasis: "auto",
		width: "0.5px",
		height: 14,
		backgroundColor: colors.gray6,
	},
	separatorHidden: {
		backgroundColor: "transparent",
	},
	add: {
		flexGrow: 0,
		flexShrink: 0,
		flexBasis: "auto",
		marginInlineStart: space.s2,
	},
})

/** Static StyleX parts for `TabBar`. Pass to `stylex.props(...)`. */
export const tabBarStyles = {
	root: styles.root,
	list: styles.list,
	tab: styles.tab,
	button: ({ isSelected = false }: { isSelected?: boolean } = {}) =>
		[
			...buttonStyles.root({ variant: isSelected ? "default" : "quiet" }),
			isSelected && styles.tabButtonSelected,
			styles.tabButton,
		] as const,
	label: [buttonStyles.label, styles.tabLabel] as const,
	close: styles.close,
	separator: styles.separator,
	add: styles.add,
} as const

export function TabBar({
	items,
	selectedId,
	onSelectionChange,
	onClose,
	onReorder,
	onItemDragStart,
	onItemDragEnd,
	onAdd,
	addLabel = "New tab",
	"aria-label": ariaLabel,
	style,
}: TabBarProps) {
	const { direction } = useLocale()
	const buttons = useRef(new Map<string, HTMLButtonElement>())
	const focusSelectedAfterClose = useRef(false)
	const draggingIdRef = useRef<string | null>(null)
	const [draggingId, setDraggingId] = useState<string | null>(null)
	const [hoveredId, setHoveredId] = useState<string | null>(null)

	useLayoutEffect(() => {
		if (!focusSelectedAfterClose.current) return
		focusSelectedAfterClose.current = false
		buttons.current.get(selectedId)?.focus()
	}, [items, selectedId])

	function closeTab(id: string) {
		if (!onClose) return
		focusSelectedAfterClose.current = true
		onClose(id)
	}

	function isDraggable(item: TabBarItem) {
		return item.isDraggable ?? onItemDragStart !== undefined
	}

	function onTabDragStart(
		item: TabBarItem,
		event: React.DragEvent<HTMLDivElement>,
	) {
		// The close control sits inside the draggable tab; don't drag from it.
		if (
			event.target instanceof Element &&
			event.target.closest("[data-close-control]")
		) {
			event.preventDefault()
			return
		}
		draggingIdRef.current = item.id
		setDraggingId(item.id)
		event.dataTransfer.effectAllowed = "move"
		// Firefox aborts a drag when the store is empty; seed a default so
		// onReorder-only callers work. Consumers can add their own types.
		event.dataTransfer.setData("text/plain", item.id)
		onItemDragStart?.(item.id, event)
	}

	function onTabDragEnd(
		item: TabBarItem,
		event: React.DragEvent<HTMLDivElement>,
	) {
		draggingIdRef.current = null
		setDraggingId(null)
		onItemDragEnd?.(item.id, event)
	}

	function onTabDragOver(
		item: TabBarItem,
		event: React.DragEvent<HTMLDivElement>,
	) {
		if (onReorder === undefined) return
		const active = draggingIdRef.current
		if (active === null || active === item.id) return
		event.preventDefault()
		// The bar handled this drop; don't also run an ancestor drop target.
		event.stopPropagation()
		event.dataTransfer.dropEffect = "move"
	}

	function onTabDrop(item: TabBarItem, event: React.DragEvent<HTMLDivElement>) {
		if (onReorder === undefined) return
		const active = draggingIdRef.current
		if (active === null || active === item.id) return
		event.preventDefault()
		event.stopPropagation()
		draggingIdRef.current = null
		setDraggingId(null)
		onReorder(active, item.id)
	}

	function selectAt(index: number) {
		const item = items[index]
		if (!item) return
		onSelectionChange(item.id)
		buttons.current.get(item.id)?.focus()
	}

	function onTabKeyDown(
		event: React.KeyboardEvent<HTMLButtonElement>,
		index: number,
		item: TabBarItem,
	) {
		let nextIndex: number | undefined
		if (event.key === "Home") nextIndex = 0
		if (event.key === "End") nextIndex = items.length - 1
		if (event.key === "ArrowRight") {
			nextIndex =
				(index + (direction === "rtl" ? -1 : 1) + items.length) % items.length
		}
		if (event.key === "ArrowLeft") {
			nextIndex =
				(index + (direction === "rtl" ? 1 : -1) + items.length) % items.length
		}
		if (
			(event.key === "Delete" || event.key === "Backspace") &&
			item.id === selectedId &&
			item.isClosable &&
			onClose
		) {
			event.preventDefault()
			closeTab(item.id)
			return
		}
		if (nextIndex === undefined) return
		event.preventDefault()
		selectAt(nextIndex)
	}

	return (
		<div {...stylex.props(styles.root, style)}>
			<div {...stylex.props(styles.list)} role="toolbar" aria-label={ariaLabel}>
				{items.map((item, index) => {
					const selected = item.id === selectedId
					const hovered = hoveredId === item.id
					const reserveClose = Boolean(item.isClosable && onClose)
					const nextItem = items[index + 1]
					const hideSeparator =
						selected ||
						hovered ||
						(nextItem !== undefined &&
							(nextItem.id === selectedId || nextItem.id === hoveredId))

					return (
						<React.Fragment key={item.id}>
							<div
								{...stylex.props(
									styles.tab,
									draggingId === item.id && styles.tabDragging,
								)}
								data-selected={selected ? "true" : undefined}
								data-dragging={draggingId === item.id ? "true" : undefined}
								draggable={isDraggable(item)}
								onMouseEnter={() => setHoveredId(item.id)}
								onMouseLeave={() =>
									setHoveredId((cur) => (cur === item.id ? null : cur))
								}
								onDragStart={(event) => onTabDragStart(item, event)}
								onDragEnd={(event) => onTabDragEnd(item, event)}
								onDragOver={(event) => onTabDragOver(item, event)}
								onDrop={(event) => onTabDrop(item, event)}
							>
								<RACButton
									ref={(element) => {
										if (element) buttons.current.set(item.id, element)
										else buttons.current.delete(item.id)
									}}
									aria-pressed={selected}
									excludeFromTabOrder={!selected}
									className={({ isHovered, isFocusVisible }) =>
										stylex.props(
											...buttonStyles.root({
												variant: selected ? "default" : "quiet",
											}),
											Boolean(item.icon) && buttonStyles.leadingIcon,
											selected && styles.tabButtonSelected,
											styles.tabButton,
											reserveClose && styles.tabButtonReserveClose,
											!selected &&
												(hovered || isHovered) &&
												styles.tabButtonQuietHover,
											isFocusVisible &&
												(selected
													? styles.tabButtonSelectedFocus
													: styles.tabButtonQuietFocus),
										).className ?? ""
									}
									onPress={() => onSelectionChange(item.id)}
									onKeyDown={(event) => onTabKeyDown(event, index, item)}
								>
									{item.icon}
									<span {...stylex.props(buttonStyles.label, styles.tabLabel)}>
										{item.label}
									</span>
								</RACButton>
								{reserveClose && (
									<Button
										size="sm"
										variant="quiet"
										aria-label={`Close ${item.label}`}
										data-close-control
										excludeFromTabOrder={!selected}
										style={[
											styles.close,
											!selected && !hovered && styles.closeHidden,
											selected && styles.closeSelectedHover,
										]}
										onPress={() => closeTab(item.id)}
									>
										<Icons.Close />
									</Button>
								)}
							</div>
							{index < items.length - 1 && (
								<span
									{...stylex.props(
										styles.separator,
										hideSeparator && styles.separatorHidden,
									)}
									aria-hidden="true"
								/>
							)}
						</React.Fragment>
					)
				})}
			</div>
			{onAdd && (
				<Button
					size="sm"
					variant="quiet"
					aria-label={addLabel}
					style={styles.add}
					onPress={onAdd}
				>
					<Icons.Plus />
				</Button>
			)}
		</div>
	)
}
