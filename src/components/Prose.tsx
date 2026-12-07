/// <reference path="../css-modules.d.ts" />
import "../styles/prose.css"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import React from "react"
import type { ProseSize } from "../styles/typographyScale"
import { layout } from "../tokens/tokens.stylex"
import { cls } from "../utils/cls"

export type { ProseSize }

export const proseMaxWidth = layout.proseMaxWidth

export const proseStyles = stylex.create({
	root: {
		maxWidth: layout.proseMaxWidth,
	},
})

/**
 * Set inside a `Prose` container so descendant typography components inherit
 * the prose base size (`sm` | `md` | `lg`) on the shared `text` scale.
 * `null` means outside `Prose` — components default to `md`.
 */
const ProseContext = React.createContext<ProseSize | null>(null)

/**
 * Returns the current prose base size, or `null` when rendered outside a
 * `Prose` container.
 */
export function useProseSize(): ProseSize | null {
	return React.useContext(ProseContext)
}

export type ProseProps = Omit<
	React.ComponentPropsWithoutRef<"section">,
	"className" | "style"
> & {
	size?: ProseSize
	style?: StyleXStyles
}

/**
 * Vertical rhythm and reading measure for long-form/docs content (headings,
 * paragraphs, lists, and the demo panels between them). Typography components
 * carry no margin of their own, so spacing lives in `@layer maui.prose` —
 * after `@layer maui.reset` and before StyleX utility layers
 * (`stylex.priority*`), so an explicit StyleX `style` margin on any child still wins.
 *
 * `size` selects the base step on the shared `text` scale (`sm`, `md`, `lg`)
 * that descendant typography components step from unless overridden via their
 * own `size` prop.
 */
export function Prose({ children, size = "md", style, ...props }: ProseProps) {
	const sx = stylex.props(proseStyles.root, style)

	return (
		<ProseContext.Provider value={size}>
			<section
				{...props}
				data-prose-size={size}
				className={cls("maui-prose", sx.className)}
				style={sx.style}
			>
				{children}
			</section>
		</ProseContext.Provider>
	)
}
