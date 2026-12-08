import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { ActivityIndicator } from "./ActivityIndicator"

it("renders an accessible status indicator for both t-shirt sizes and custom CSS lengths", () => {
	for (const size of ["2xs", "xs", "37px", undefined] as const) {
		const html = renderToStaticMarkup(
			<ActivityIndicator size={size} aria-label="Syncing" />,
		)
		expect(html).toContain('role="status"')
		expect(html).toContain('aria-label="Syncing"')
		expect(html).toContain("<svg")
	}

	const custom = renderToStaticMarkup(<ActivityIndicator size="37px" />)
	expect(custom).toContain("37px")
})
