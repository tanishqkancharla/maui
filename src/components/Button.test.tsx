import * as stylex from "@stylexjs/stylex"
import { renderToStaticMarkup } from "react-dom/server"
import { ButtonContext } from "react-aria-components"
import { expect, it } from "vitest"
import { MauiProvider } from "../MauiProvider"
import { Button } from "./Button"

const testStyles = stylex.create({
	spaced: { marginTop: 12 },
})

it("shows progress beside a visible label only while pending, including from context", () => {
	const render = (isPending: boolean, pendingLabel?: string) =>
		renderToStaticMarkup(
			<MauiProvider>
				<ButtonContext.Provider value={{ isPending }}>
					<Button pendingLabel={pendingLabel}>Save changes</Button>
				</ButtonContext.Provider>
			</MauiProvider>,
		)

	const pending = render(true, "Saving changes")
	expect(pending).toContain("Saving changes")
	expect(pending).not.toContain("Save changes")
	expect(pending).toContain('role="progressbar"')
	expect(pending).toContain('aria-label="Pending"')
	expect(pending).toContain('aria-disabled="true"')
	expect(pending).not.toMatch(/\sdisabled=/)

	const fallback = render(true)
	expect(fallback).toContain("Save changes")
	expect(fallback).toContain('role="progressbar"')

	const ready = render(false, "Saving changes")
	expect(ready).toContain("Save changes")
	expect(ready).not.toContain("Saving changes")
	expect(ready).not.toContain('role="progressbar"')
})

it("preserves compiled StyleX dynamic color variables when composed with consumer style", () => {
	const html = renderToStaticMarkup(
		<MauiProvider>
			<Button
				variant="primary"
				variantColor="#6366f1"
				style={testStyles.spaced}
			>
				Indigo
			</Button>
		</MauiProvider>,
	)
	expect(html).toContain("#6366f1")
})
