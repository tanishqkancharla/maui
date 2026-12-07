import { style, useStyles } from "purse-styles"
import React from "react"
import { colors } from "../tokens/colors"
import { prose, proseSpacing, proseStep } from "../tokens/prose"
import { text, type TextSize } from "../tokens/text"
import { useProseSize } from "./Prose"

// Typography components carry no margin and no reading measure. Both are
// layout concerns owned by the container: use gap (for app UI) or Prose (for
// long-form/docs content) to control spacing and max-width around these
// elements. `MauiGlobalStyles` resets default element margins at (0,0,1) so
// `Prose`'s `proseRhythm` (0,1,0) can supply vertical spacing cleanly.
//
// All typography components draw from the single `text` scale (`2xs`–`3xl`).
// Outside `<Prose>`, the base step is `"md"` (matching `<Prose size="md">`).
// Inside `<Prose size="sm" | "md" | "lg">`, elements shift with that base step
// unless an explicit `size` prop overrides it.

export function H1(props: { size?: TextSize; children: string }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 3)
	const className = useStyles(
		text({ size, fontWeight: 700, color: "highContrast" }),
	)

	return <h1 className={className}>{props.children}</h1>
}

export function H2(props: { size?: TextSize; children: string }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 2)
	const className = useStyles(
		text({ size, fontWeight: 700, color: "highContrast" }),
	)

	return <h2 className={className}>{props.children}</h2>
}

export function H3(props: { size?: TextSize; children: string }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 1)
	const className = useStyles(
		text({ size, fontWeight: 600, color: "highContrast" }),
	)

	return <h3 className={className}>{props.children}</h3>
}

export function H4(props: { size?: TextSize; children: string }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 0)
	const className = useStyles(
		text({ size, fontWeight: 600, color: "highContrast" }),
	)

	return <h4 className={className}>{props.children}</h4>
}

export function P(props: { size?: TextSize; children: React.ReactNode }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 0)
	const className = useStyles(
		text({ size, fontWeight: 400, color: "highContrast" }),
	)

	return <p className={className}>{props.children}</p>
}

export const labelText = style(
	text({ size: "xs", fontWeight: 500, color: "lowContrast" }),
	{
		userSelect: "none",
	},
)

export function Label(
	props: React.LabelHTMLAttributes<HTMLLabelElement> & {
		children: React.ReactNode
	},
) {
	const className = useStyles(labelText)

	return (
		<label {...props} className={className}>
			{props.children}
		</label>
	)
}

const blockquoteFrameClass = style({
	borderLeft: `2px solid ${colors.accent[10]}`,
	paddingLeft: "12px",
	fontStyle: "italic",
	// Browsers apply a default horizontal margin to <blockquote>; reset
	// inline edges only so Prose's vertical `marginTop` rhythm stays intact.
	marginInline: 0,
})

export function Blockquote(props: { size?: TextSize; children: string }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 0)
	const className = useStyles(
		text({ size, fontWeight: 500, color: "lowContrast" }),
		blockquoteFrameClass,
	)

	return <blockquote className={className}>{props.children}</blockquote>
}

const ulMarkerClass = style({ listStyleType: "disc" })
const olMarkerClass = style({ listStyleType: "decimal" })

const listLayoutClass = {
	sm: style({
		paddingInlineStart: `${proseSpacing.sm.listPadding}px`,
		"& li + li, & li ul, & li ol": {
			marginTop: `${proseSpacing.sm.listItemGap}px`,
		},
		"& li > p + p": {
			marginTop: `${proseSpacing.sm.blockGap}px`,
		},
	}),
	md: style({
		paddingInlineStart: `${proseSpacing.md.listPadding}px`,
		"& li + li, & li ul, & li ol": {
			marginTop: `${proseSpacing.md.listItemGap}px`,
		},
		"& li > p + p": {
			marginTop: `${proseSpacing.md.blockGap}px`,
		},
	}),
	lg: style({
		paddingInlineStart: `${proseSpacing.lg.listPadding}px`,
		"& li + li, & li ul, & li ol": {
			marginTop: `${proseSpacing.lg.listItemGap}px`,
		},
		"& li > p + p": {
			marginTop: `${proseSpacing.lg.blockGap}px`,
		},
	}),
} as const

export function Ul(props: { size?: TextSize; children: React.ReactNode }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 0)
	const className = useStyles(
		text({ size, fontWeight: 400, color: "highContrast" }),
		listLayoutClass[base],
		ulMarkerClass,
	)

	return <ul className={className}>{props.children}</ul>
}

export function Ol(props: { size?: TextSize; children: React.ReactNode }) {
	const base = useProseSize() ?? "md"
	const size = props.size ?? proseStep(base, 0)
	const className = useStyles(
		text({ size, fontWeight: 400, color: "highContrast" }),
		listLayoutClass[base],
		olMarkerClass,
	)

	return <ol className={className}>{props.children}</ol>
}

const liClass = style({
	"&::marker": {
		color: colors.gray[11],
	},
})

export function Li(props: { children: React.ReactNode }) {
	const className = useStyles(liClass)

	return <li className={className}>{props.children}</li>
}

const appLinkClass = style({ font: "inherit", color: colors.gray[12] })

export function Link(props: { children: string; href: string }) {
	const proseSize = useProseSize()
	const className = useStyles(proseSize ? prose(proseSize).link : appLinkClass)

	return (
		<a href={props.href} className={className}>
			{props.children}
		</a>
	)
}
