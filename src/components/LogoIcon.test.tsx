import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { LogoIcon } from "./LogoIcon"

it("is decorative by default and exposes an accessible name when provided", () => {
	const decorative = renderToStaticMarkup(<LogoIcon src="/brand.svg" />)
	expect(decorative).toContain('alt=""')
	expect(decorative).toContain('aria-hidden="true"')

	const labeled = renderToStaticMarkup(
		<LogoIcon src="/brand.svg" alt="Example" />,
	)
	expect(labeled).toContain('alt="Example"')
	expect(labeled).not.toContain("aria-hidden")
})
