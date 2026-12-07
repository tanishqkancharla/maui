import * as stylex from "@stylexjs/stylex"
import { renderToStaticMarkup } from "react-dom/server"
import { ButtonContext } from "react-aria-components"
import { PurseProvider } from "purse-styles"
import { afterAll, beforeAll, expect, it, vi } from "vitest"
import { Button } from "./Button"

// Maui's client-only focus store has no server snapshot.
vi.mock("../hooks/useFocus", () => ({
	useFocus: () => [false, {}],
}))

const testStyles = stylex.create({
	spaced: { marginTop: 12 },
})

beforeAll(() => {
	vi.stubGlobal("document", { createElement: () => ({}) })
})

afterAll(() => {
	vi.unstubAllGlobals()
})

it("shows progress beside a visible label only while pending, including from context", () => {
	// ActivityIndicator still uses Purse until Phase 4.
	const render = (isPending: boolean, pendingLabel?: string) =>
		renderToStaticMarkup(
			<PurseProvider>
				<ButtonContext.Provider value={{ isPending }}>
					<Button pendingLabel={pendingLabel}>Save changes</Button>
				</ButtonContext.Provider>
			</PurseProvider>,
		)

	const pending = render(true, "Saving changes…")
	expect(pending).toContain("Saving changes…")
	expect(pending).not.toContain("Save changes")
	expect(pending).toContain('role="progressbar"')
	expect(pending).toContain('aria-label="Pending"')
	expect(pending).toContain('aria-disabled="true"')
	expect(pending).not.toMatch(/\sdisabled=/)

	const fallback = render(true)
	expect(fallback).toContain("Save changes")
	expect(fallback).toContain('role="progressbar"')

	const ready = render(false, "Saving changes…")
	expect(ready).toContain("Save changes")
	expect(ready).not.toContain("Saving changes…")
	expect(ready).not.toContain('role="progressbar"')
})

it("preserves compiled StyleX dynamic color variables when merging object or render-prop style and xstyle", () => {
	const withObjectStyle = renderToStaticMarkup(
		<Button
			variant="primary"
			variantColor="#6366f1"
			xstyle={testStyles.spaced}
			style={{ letterSpacing: "0.02em" }}
		>
			Indigo
		</Button>,
	)
	expect(withObjectStyle).toContain("#6366f1")
	expect(withObjectStyle).toContain("letter-spacing:0.02em")

	const withFnStyle = renderToStaticMarkup(
		<Button
			variant="primary"
			variantColor="#6366f1"
			style={() => ({ opacity: 0.9 })}
		>
			Indigo
		</Button>,
	)
	expect(withFnStyle).toContain("#6366f1")
	expect(withFnStyle).toContain("opacity:0.9")
})
