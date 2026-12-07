import { useStyles } from "purse-styles"
import React from "react"
import { type ProseSize, proseRhythm } from "../tokens/prose"
import { proseContainerStyle, proseMaxWidth } from "../tokens/sizing"

export { proseContainerStyle, proseMaxWidth }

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

/**
 * Vertical rhythm and reading measure for long-form/docs content (headings,
 * paragraphs, lists, and the demo panels between them). Typography components
 * carry no margin of their own, so spacing between them is owned by this
 * container and scales with `size` (`sm`, `md`, `lg`).
 *
 * `size` selects the base step on the shared `text` scale (`sm`, `md`, `lg`)
 * that descendant typography components step from unless overridden via their
 * own `size` prop.
 */
export function Prose(props: {
	children: React.ReactNode
	size?: ProseSize
	className?: string
	style?: React.CSSProperties
}) {
	const size = props.size ?? "md"
	const proseClassName = useStyles(proseContainerStyle, proseRhythm(size))
	const className = props.className
		? `${proseClassName} ${props.className}`
		: proseClassName

	return (
		<ProseContext.Provider value={size}>
			<section className={className} style={props.style}>
				{props.children}
			</section>
		</ProseContext.Provider>
	)
}
