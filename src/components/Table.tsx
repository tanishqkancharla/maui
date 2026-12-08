import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import type { ReactNode } from "react"
import {
	Cell as AriaCell,
	Checkbox as AriaCheckbox,
	Collection,
	Column as AriaColumn,
	Row as AriaRow,
	Table as AriaTable,
	TableBody as AriaTableBody,
	TableFooter as AriaTableFooter,
	TableHeader as AriaTableHeader,
	useTableOptions,
	type CellProps as AriaCellProps,
	type ColumnProps as AriaColumnProps,
	type RowProps as AriaRowProps,
	type TableBodyProps as AriaTableBodyProps,
	type TableFooterProps as AriaTableFooterProps,
	type TableHeaderProps as AriaTableHeaderProps,
	type TableProps as AriaTableProps,
} from "react-aria-components"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textStyles,
	textWeightStyleMap,
} from "../styles/presets"
import {
	colors,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { tableFooterMarker, tableRowMarker } from "./markers.stylex"

export type TableAlign = "start" | "center" | "end"

const styles = stylex.create({
	root: {
		width: "100%",
		overflowX: "auto",
	},
	table: {
		borderCollapse: "collapse",
		borderSpacing: 0,
		width: "100%",
		outline: "none",
	},
	focusRing: {
		position: "relative",
		zIndex: 1,
		boxShadow: shadows.focusRing,
	},
	header: {
		outline: "none",
	},
	head: {
		paddingInline: space.s4,
		paddingBlock: space.s3,
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
		verticalAlign: "middle",
		whiteSpace: "nowrap",
		outline: "none",
		fontWeight: 500,
		paddingLeft: {
			default: space.s4,
			":first-child": 0,
		},
		paddingRight: {
			default: space.s4,
			":last-child": 0,
		},
	},
	headSelection: {
		width: 32,
		minWidth: 32,
	},
	alignStart: { textAlign: "start" },
	alignCenter: { textAlign: "center" },
	alignEnd: { textAlign: "end" },
	body: {
		outline: "none",
	},
	bodyEmpty: {
		textAlign: "center",
	},
	footer: {
		backgroundColor: colors.gray2,
	},
	row: {
		outline: "none",
		cursor: "default",
	},
	rowSelected: {
		backgroundColor: colors.accent3,
	},
	rowHovered: {
		backgroundImage: colors.hoverLayer,
	},
	cell: {
		paddingInline: space.s4,
		paddingBlock: space.s3,
		borderTopWidth: {
			default: null,
			[stylex.when.ancestor(":where(*)", tableFooterMarker)]: 1,
		},
		borderTopStyle: {
			default: null,
			[stylex.when.ancestor(":where(*)", tableFooterMarker)]: "solid",
		},
		borderTopColor: {
			default: null,
			[stylex.when.ancestor(":where(*)", tableFooterMarker)]: colors.border,
		},
		borderBottomWidth: {
			default: 1,
			[stylex.when.ancestor(":last-child", tableRowMarker)]: 0,
			[stylex.when.ancestor(":where(*)", tableFooterMarker)]: 0,
		},
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
		verticalAlign: "middle",
		outline: "none",
		paddingLeft: {
			default: space.s4,
			":first-child": 0,
		},
		paddingRight: {
			default: space.s4,
			":last-child": 0,
		},
		fontWeight: {
			default: null,
			[stylex.when.ancestor(":where(*)", tableFooterMarker)]: 500,
		},
		backgroundColor: {
			default: null,
			[stylex.when.ancestor(":where(*)", tableFooterMarker)]: colors.gray2,
		},
		color: {
			default: colors.gray12,
			[stylex.when.ancestor("[data-disabled]", tableRowMarker)]: colors.gray8,
		},
	},
	caption: {
		marginTop: space.s4,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	empty: {
		paddingInline: space.s4,
		paddingBlock: space.s8,
		textAlign: "center",
	},
	selectionCheckbox: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		position: "relative",
		width: "fit-content",
		cursor: "default",
		outline: "none",
	},
	selectionBox: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		borderRadius: radius["2xs"],
		boxShadow: shadows.control,
		pointerEvents: "none",
		width: 14,
		height: 14,
		backgroundColor: colors.bgElement,
	},
	selectionBoxHovered: {
		backgroundImage: colors.hoverLayer,
	},
	selectionBoxSelected: {
		backgroundColor: colors.accent9,
		boxShadow: shadows.selectedControl,
	},
	selectionBoxFocusVisible: {
		boxShadow: shadows.focusRingControl,
	},
	selectionBoxSelectedFocusVisible: {
		boxShadow: shadows.focusRingSelectedControl,
	},
	selectionCheck: {
		width: 10,
		height: 10,
		paddingTop: "0.5px",
		paddingLeft: "0.5px",
		fill: "white",
		opacity: 0,
		transform: "scale(0)",
	},
	selectionCheckSelected: {
		opacity: 1,
		transform: "scale(1)",
	},
})

const alignStyles = {
	start: styles.alignStart,
	center: styles.alignCenter,
	end: styles.alignEnd,
} as const

function useMultipleSelectionCheckboxes() {
	const { selectionMode, selectionBehavior } = useTableOptions()
	return selectionMode === "multiple" && selectionBehavior === "toggle"
}

function TableSelectionCheckbox() {
	const checkboxSx = stylex.props(styles.selectionCheckbox)

	return (
		<AriaCheckbox slot="selection" className={checkboxSx.className ?? ""}>
			{({ isSelected, isIndeterminate, isHovered, isFocusVisible }) => {
				const active = isSelected || isIndeterminate
				return (
					<span
						{...stylex.props(
							styles.selectionBox,
							isHovered && styles.selectionBoxHovered,
							active && styles.selectionBoxSelected,
							isFocusVisible &&
								(active
									? styles.selectionBoxSelectedFocusVisible
									: styles.selectionBoxFocusVisible),
						)}
					>
						<svg
							focusable="false"
							aria-hidden="true"
							{...stylex.props(
								styles.selectionCheck,
								active && styles.selectionCheckSelected,
							)}
							viewBox="0 0 11 11"
						>
							{isIndeterminate ? (
								<rect x="2" y="4.75" width="7" height="1.5" rx="0.5" />
							) : (
								<path d="M3.788 9A.999.999 0 0 1 3 8.615l-2.288-3a1 1 0 1 1 1.576-1.23l1.5 1.991 3.924-4.991a1 1 0 1 1 1.576 1.23l-4.712 6A.999.999 0 0 1 3.788 9z" />
							)}
						</svg>
					</span>
				)
			}}
		</AriaCheckbox>
	)
}

/** Static StyleX parts for `Table`. Pass to `stylex.props(...)`. */
export const tableStyles = {
	root: styles.root,
	table: styles.table,
	header: styles.header,
	head: ({ align = "start" }: { align?: TableAlign } = {}) =>
		[
			textSansStyles.root,
			textSizeStyleMap.xs,
			textWeightStyleMap[500],
			textColorStyleMap.lowContrast,
			textStyles.tabular,
			styles.head,
			alignStyles[align],
		] as const,
	body: styles.body,
	footer: [
		textSansStyles.root,
		textSizeStyleMap.sm,
		textWeightStyleMap[500],
		textColorStyleMap.highContrast,
		styles.footer,
		tableFooterMarker,
	] as const,
	row: [styles.row, tableRowMarker] as const,
	cell: ({ align = "start" }: { align?: TableAlign } = {}) =>
		[
			textSansStyles.root,
			textSizeStyleMap.sm,
			textStyles.tabular,
			styles.cell,
			alignStyles[align],
		] as const,
	caption: [
		textSansStyles.root,
		textSizeStyleMap.xs,
		textColorStyleMap.lowContrast,
		styles.caption,
	] as const,
	empty: [
		textSansStyles.root,
		textSizeStyleMap.sm,
		textColorStyleMap.lowContrast,
		styles.empty,
	] as const,
	selectionCheckbox: styles.selectionCheckbox,
	selectionBox: styles.selectionBox,
	selectionCheck: styles.selectionCheck,
} as const

export interface TableProps
	extends Omit<AriaTableProps, "className" | "style"> {
	style?: StyleXStyles
}

export function Table({ style, ...props }: TableProps) {
	return (
		<div {...stylex.props(styles.root, style)}>
			<AriaTable
				{...props}
				className={({ isFocusVisible }) =>
					stylex.props(styles.table, isFocusVisible && styles.focusRing)
						.className ?? ""
				}
			/>
		</div>
	)
}

export interface TableHeaderProps<T>
	extends Omit<AriaTableHeaderProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function TableHeader<T extends object = object>({
	children,
	columns,
	style,
	...props
}: TableHeaderProps<T>) {
	const sx = stylex.props(styles.header, style)
	const showSelectionCheckboxes = useMultipleSelectionCheckboxes()

	return (
		<AriaTableHeader
			{...props}
			className={sx.className ?? ""}
			style={sx.style}
		>
			{showSelectionCheckboxes && (
				<TableHead
					align="center"
					width={32}
					minWidth={32}
					style={styles.headSelection}
				>
					<TableSelectionCheckbox />
				</TableHead>
			)}
			{typeof children === "function" ? (
				<Collection items={columns}>{children}</Collection>
			) : (
				children
			)}
		</AriaTableHeader>
	)
}

export interface TableHeadProps
	extends Omit<AriaColumnProps, "className" | "style"> {
	align?: TableAlign
	style?: StyleXStyles
}

export function TableHead({
	align = "start",
	style,
	...props
}: TableHeadProps) {
	const compile = (state: { isFocusVisible: boolean }) =>
		stylex.props(
			...tableStyles.head({ align }),
			state.isFocusVisible && styles.focusRing,
			style,
		)

	return (
		<AriaColumn
			{...props}
			className={(s) => compile(s).className ?? ""}
			style={(s) => compile(s).style ?? {}}
		/>
	)
}

export interface TableBodyProps<T>
	extends Omit<AriaTableBodyProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function TableBody<T extends object = object>({
	style,
	...props
}: TableBodyProps<T>) {
	const compile = (state: { isEmpty: boolean }) =>
		stylex.props(styles.body, state.isEmpty && styles.bodyEmpty, style)

	return (
		<AriaTableBody
			{...props}
			className={(s) => compile(s).className ?? ""}
			style={(s) => compile(s).style ?? {}}
			renderEmptyState={
				props.renderEmptyState ??
				(() => <div {...stylex.props(...tableStyles.empty)}>No results.</div>)
			}
		/>
	)
}

export interface TableFooterProps<T>
	extends Omit<AriaTableFooterProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function TableFooter<T extends object = object>({
	style,
	...props
}: TableFooterProps<T>) {
	const sx = stylex.props(...tableStyles.footer, style)

	return (
		<AriaTableFooter
			{...props}
			className={sx.className ?? ""}
			style={sx.style}
		/>
	)
}

export interface TableRowProps<T>
	extends Omit<AriaRowProps<T>, "className" | "style"> {
	style?: StyleXStyles
}

export function TableRow<T extends object = object>({
	children,
	columns,
	style,
	...props
}: TableRowProps<T>) {
	const showSelectionCheckboxes = useMultipleSelectionCheckboxes()
	const sx = ({
		isHovered,
		isSelected,
		selectionMode,
	}: {
		isHovered: boolean
		isSelected: boolean
		selectionMode: string
	}) => {
		const selectable = selectionMode !== "none"
		return stylex.props(
			...tableStyles.row,
			selectable && isSelected && styles.rowSelected,
			selectable && isHovered && styles.rowHovered,
			style,
		)
	}

	return (
		<AriaRow
			{...props}
			className={(state) => sx(state).className ?? ""}
			style={(state) => sx(state).style}
		>
			{showSelectionCheckboxes && (
				<TableCell align="center">
					<TableSelectionCheckbox />
				</TableCell>
			)}
			{typeof children === "function" ? (
				<Collection items={columns}>{children}</Collection>
			) : (
				children
			)}
		</AriaRow>
	)
}

export interface TableCellProps
	extends Omit<AriaCellProps, "className" | "style"> {
	align?: TableAlign
	style?: StyleXStyles
}

export function TableCell({
	align = "start",
	style,
	...props
}: TableCellProps) {
	const compile = (state: { isFocusVisible: boolean }) =>
		stylex.props(
			...tableStyles.cell({ align }),
			state.isFocusVisible && styles.focusRing,
			style,
		)

	return (
		<AriaCell
			{...props}
			className={(s) => compile(s).className ?? ""}
			style={(s) => compile(s).style ?? {}}
		/>
	)
}

export function TableCaption({
	children,
	style,
}: {
	children: ReactNode
	style?: StyleXStyles
}) {
	return <div {...stylex.props(...tableStyles.caption, style)}>{children}</div>
}
