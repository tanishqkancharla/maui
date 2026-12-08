/// <reference path="../css-modules.d.ts" />
import "../styles/prose.css"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { renderMermaidSVG, type RenderOptions } from "beautiful-mermaid"
import { useMemo, useState, type ComponentPropsWithoutRef } from "react"
import { Close, Copy, Fullscreen, LinkIcon } from "../icons/root"
import {
	textColorStyleMap,
	textSizeStyleMap,
	textStyles,
} from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { cls } from "../utils/cls"
import { Button } from "./Button"
import { Dialog } from "./Dialog"
import { Tooltip } from "./Tooltip"

export type MermaidDiagramProps = Omit<
	ComponentPropsWithoutRef<"div">,
	"children" | "className" | "style"
> & {
	source: string
	style?: StyleXStyles
}

const mauiMermaidTheme = {
	bg: "var(--maui-bg-app)",
	fg: "var(--maui-gray12)",
	line: "var(--maui-gray8)",
	accent: "var(--maui-accent9)",
	muted: "var(--maui-gray11)",
	surface: "var(--maui-bg-element)",
	border: "var(--maui-gray7)",
	font: "system-ui",
	transparent: true,
} satisfies RenderOptions

const beautifulMermaidEditor = "https://agents.craft.do/mermaid/editor"

export function beautifulMermaidEditorUrl(source: string): string {
	const bytes = new TextEncoder().encode(JSON.stringify({ source }))
	let binary = ""
	const chunkSize = 0x8000
	for (let offset = 0; offset < bytes.length; offset += chunkSize) {
		binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))
	}
	return `${beautifulMermaidEditor}#${btoa(binary)}`
}

const styles = stylex.create({
	container: {
		position: "relative",
		maxWidth: "100%",
		minWidth: 0,
	},
	diagram: {
		maxWidth: "100%",
		minWidth: 0,
		overflowX: "auto",
	},
	actions: {
		position: "absolute",
		top: space.s3,
		right: space.s3,
		zIndex: 1,
		display: "flex",
		gap: space.s2,
	},
	dialogContent: {
		position: "relative",
		minWidth: 0,
		paddingTop: space.s16,
	},
	error: {
		paddingTop: space.s6,
		paddingRight: space.s6,
		paddingBottom: space.s6,
		paddingLeft: space.s6,
		borderRadius: radius.sm,
		backgroundColor: colors.gray3,
		whiteSpace: "pre-wrap",
	},
})

export function MermaidDiagram({
	source,
	style,
	"aria-label": ariaLabel = "Mermaid diagram",
	...props
}: MermaidDiagramProps) {
	const [dialogOpen, setDialogOpen] = useState(false)
	const result = useMemo(() => {
		try {
			return { svg: renderMermaidSVG(source, mauiMermaidTheme), error: null }
		} catch (error) {
			return {
				svg: null,
				error: error instanceof Error ? error.message : String(error),
			}
		}
	}, [source])

	const containerSx = stylex.props(styles.container, style)
	const diagramSx = stylex.props(styles.diagram)

	return (
		<>
			<div
				{...props}
				className={cls("maui-mermaid-diagram", containerSx.className)}
				style={containerSx.style}
			>
				<div {...stylex.props(styles.actions)}>
					<Tooltip content="Open in Beautiful Mermaid" placement="top">
						<Button
							aria-label="Open in Beautiful Mermaid"
							size="sm"
							onClick={() => {
								window.open(
									beautifulMermaidEditorUrl(source),
									"_blank",
									"noopener,noreferrer",
								)
							}}
						>
							<LinkIcon />
						</Button>
					</Tooltip>
					<Tooltip content="Copy Mermaid source" placement="top">
						<Button
							aria-label="Copy Mermaid source"
							size="sm"
							onClick={() => {
								void navigator.clipboard.writeText(source)
							}}
						>
							<Copy />
						</Button>
					</Tooltip>
					<Tooltip content="View fullscreen" placement="top">
						<Button
							aria-label="View fullscreen"
							size="sm"
							onClick={() => setDialogOpen(true)}
						>
							<Fullscreen />
						</Button>
					</Tooltip>
				</div>
				{result.error ? (
					<div
						{...stylex.props(
							textStyles.mono,
							textSizeStyleMap.xs,
							textColorStyleMap.lowContrast,
							styles.error,
						)}
						role="alert"
					>
						{result.error}
					</div>
				) : (
					<div
						aria-label={ariaLabel}
						className={cls("maui-mermaid-diagram-svg", diagramSx.className)}
						style={diagramSx.style}
						role="img"
						dangerouslySetInnerHTML={{ __html: result.svg ?? "" }}
					/>
				)}
			</div>
			<Dialog
				aria-label={`${ariaLabel} fullscreen`}
				isOpen={dialogOpen}
				onOpenChange={setDialogOpen}
				size="lg"
			>
				<div
					className={cls(
						"maui-mermaid-diagram",
						stylex.props(styles.dialogContent).className,
					)}
				>
					<div {...stylex.props(styles.actions)}>
						<Tooltip content="Close" placement="top">
							<Button
								aria-label="Close fullscreen dialog"
								size="sm"
								slot="close"
							>
								<Close />
							</Button>
						</Tooltip>
					</div>
					{result.error ? (
						<div
							{...stylex.props(
								textStyles.mono,
								textSizeStyleMap.xs,
								textColorStyleMap.lowContrast,
								styles.error,
							)}
							role="alert"
						>
							{result.error}
						</div>
					) : (
						<div
							aria-label={`${ariaLabel} fullscreen`}
							className={cls("maui-mermaid-diagram-svg", diagramSx.className)}
							style={diagramSx.style}
							role="img"
							dangerouslySetInnerHTML={{ __html: result.svg ?? "" }}
						/>
					)}
				</div>
			</Dialog>
		</>
	)
}
