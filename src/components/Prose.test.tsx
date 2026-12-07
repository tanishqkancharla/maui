import { renderToStaticMarkup } from "react-dom/server"
import { PurseProvider, type StyleElement } from "purse-styles"
import type { ReactNode } from "react"
import { afterAll, beforeAll, expect, it, vi } from "vitest"
import { prose, proseRhythm, proseSpacing, proseStep } from "../tokens/prose"
import { textSizes, textSizeStyles } from "../tokens/text"
import { Prose } from "./Prose"
import { Text } from "./Text"
import { Blockquote, H1, H2, H3, H4, Li, Ol, P, Ul } from "./Typography"

beforeAll(() => {
	vi.stubGlobal("document", { createElement: () => ({}) })
})

afterAll(() => vi.unstubAllGlobals())

function allRules(el: StyleElement): string[] {
	return [
		...el.owned.styleRules,
		...el.composed.flatMap((child) => allRules(child)),
	]
}

function render(children: ReactNode) {
	return renderToStaticMarkup(<PurseProvider>{children}</PurseProvider>)
}

function classOf(html: string, tag: string): string {
	const match = html.match(new RegExp(`<${tag}[^>]*class="([^"]+)"`))
	expect(match, `expected <${tag}> with className in ${html}`).toBeTruthy()
	return match![1]!
}

it("unifies Prose and standalone typography on the shared 2xs–3xl text scale", () => {
	expect(textSizes).toEqual([
		"2xs",
		"xs",
		"sm",
		"md",
		"lg",
		"xl",
		"2xl",
		"3xl",
	])

	expect(proseStep("sm", 0)).toBe("sm")
	expect(proseStep("sm", 3)).toBe("xl")
	expect(proseStep("md", 0)).toBe("md")
	expect(proseStep("md", 3)).toBe("2xl")
	expect(proseStep("lg", 0)).toBe("lg")
	expect(proseStep("lg", 3)).toBe("3xl")

	// `prose(size)` uses the exact `fontSize` / `lineHeight` variables from `text.ts`.
	for (const size of ["sm", "md", "lg"] as const) {
		const pairs: Array<[StyleElement, (typeof textSizes)[number]]> = [
			[prose(size).paragraph, proseStep(size, 0)],
			[prose(size).h4, proseStep(size, 0)],
			[prose(size).h3, proseStep(size, 1)],
			[prose(size).h2, proseStep(size, 2)],
			[prose(size).h1, proseStep(size, 3)],
		]
		for (const [el, step] of pairs) {
			const css = allRules(el).join("\n")
			expect(css).toContain(`font-size:${textSizeStyles[step].fontSize};`)
			expect(css).toContain(`line-height:${textSizeStyles[step].lineHeight};`)
		}
	}

	// Standalone elements render the exact same classes as inside <Prose size="md">.
	const elements = (
		<>
			<H1>Title</H1>
			<H2>Section</H2>
			<H3>Sub</H3>
			<H4>Minor</H4>
			<P>Body</P>
			<Blockquote>Quote</Blockquote>
			<Ul>
				<Li>One</Li>
			</Ul>
			<Ol>
				<Li>Two</Li>
			</Ol>
		</>
	)
	const standalone = render(elements)
	const inMdProse = render(<Prose size="md">{elements}</Prose>)
	expect(inMdProse).toContain(standalone)
})

it("supports Prose base size stepping and explicit size overrides on typography", () => {
	const text3xlBold = classOf(
		render(
			<Text size="3xl" fontWeight={700} color="highContrast">
				x
			</Text>,
		),
		"span",
	)
	const textLgBody = classOf(
		render(
			<Text size="lg" fontWeight={400} color="highContrast">
				x
			</Text>,
		),
		"span",
	)
	const textSmBody = classOf(
		render(
			<Text size="sm" fontWeight={400} color="highContrast">
				x
			</Text>,
		),
		"span",
	)

	const lgProse = render(
		<Prose size="lg">
			<H1>Big</H1>
			<P>Body</P>
		</Prose>,
	)
	expect(classOf(lgProse, "h1")).toBe(text3xlBold)
	// `<P>` must have only the `text()` classes — no extra `margin: 0` class
	// that would tie/beat `proseRhythm` at (0,1,0).
	expect(classOf(lgProse, "p")).toBe(textLgBody)

	const overridden = render(
		<Prose size="lg">
			<H2 size="3xl">Hero</H2>
			<P size="sm">Caption</P>
		</Prose>,
	)
	expect(classOf(overridden, "h2")).toBe(text3xlBold)
	expect(classOf(overridden, "p")).toBe(textSmBody)
})

it("scales proseRhythm spacing by size with heading bottom spacing equal to paragraph spacing", () => {
	for (const size of ["sm", "md", "lg"] as const) {
		const css = allRules(proseRhythm(size)).join("\n")
		const expected = proseSpacing[size]

		expect(css).not.toContain(`> :first-child{margin-top:0px;}`)
		expect(css).toContain(`> * + *{margin-top:${expected.blockGap}px;}`)
		expect(css).toContain(
			`> h1:first-child{margin-top:${expected.headingMarginTop.h1}px;}`,
		)
		expect(css).toContain(
			`> h2:first-child{margin-top:${expected.headingMarginTop.h2}px;}`,
		)
		expect(css).toContain(
			`> h3:first-child{margin-top:${expected.headingMarginTop.h3}px;}`,
		)
		expect(css).toContain(
			`> h4:first-child{margin-top:${expected.headingMarginTop.h4}px;}`,
		)
		expect(css).toContain(`+ h1{margin-top:${expected.headingMarginTop.h1}px;}`)
		expect(css).toContain(`+ h2{margin-top:${expected.headingMarginTop.h2}px;}`)
		expect(css).toContain(`+ h3{margin-top:${expected.headingMarginTop.h3}px;}`)
		expect(css).toContain(`+ h4{margin-top:${expected.headingMarginTop.h4}px;}`)

		// Heading bottom spacing must match blockGap — no separate `h1 + *` overrides.
		expect(css).not.toMatch(/>\s*h[1-4]\s*\+\s*\*/)
	}
})
