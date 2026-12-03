import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import { describe, expect, it } from "vitest"
import { themeFoucScript } from "./themeFoucScript"
import { getThemeClassNames } from "./themes"

const galleryScript = readFileSync(
	new URL("../index.html", import.meta.url),
	"utf8",
).match(/<script>([\s\S]*?)<\/script>/)![1]!

describe.each([
	["package", themeFoucScript],
	["gallery", galleryScript],
])("%s pre-paint scale", (_, script) => {
	it.each([
		[null, false, "medium"],
		[null, true, "large"],
		["system", true, "large"],
		["medium", true, "medium"],
		["large", false, "large"],
		["invalid", true, "large"],
	])(
		"resolves preference %s with coarse pointer %s to %s",
		(stored, coarse, expected) => {
			const root = { dataset: {} as Record<string, string>, style: {} }
			runInNewContext(script, {
				document: { documentElement: root },
				window: {
					localStorage: {
						getItem: (key: string) => (key === "maui-scale" ? stored : "dark"),
					},
					matchMedia: (query: string) => ({
						matches: query === "(pointer: coarse)" && coarse,
					}),
				},
			})
			expect(root.dataset.scale).toBe(expected)
			expect(root.dataset.theme).toBe("dark")
		},
	)

	it("uses system scale when storage is blocked", () => {
		const root = { dataset: {} as Record<string, string>, style: {} }
		runInNewContext(script, {
			document: { documentElement: root },
			window: {
				localStorage: {
					getItem: () => {
						throw new Error("blocked")
					},
				},
				matchMedia: (query: string) => ({
					matches: query === "(pointer: coarse)",
				}),
			},
		})
		expect(root.dataset.scale).toBe("large")
		expect(root.dataset.theme).toBe("light")
	})
})

describe("package themeFoucScript StyleX override classes", () => {
	function runWithClassList(storedTheme: string | null, storedScale: string | null) {
		const added: string[] = []
		const root = {
			dataset: {} as Record<string, string>,
			style: {} as Record<string, string>,
			classList: {
				add: (...names: string[]) => {
					added.push(...names)
				},
			},
		}
		runInNewContext(themeFoucScript, {
			document: { documentElement: root },
			window: {
				localStorage: {
					getItem: (key: string) =>
						key === "maui-theme" ? storedTheme : key === "maui-scale" ? storedScale : null,
				},
				matchMedia: () => ({ matches: false }),
			},
		})
		return { root, added }
	}

	it("adds no StyleX override classes in system mode so media-query defaults drive first paint", () => {
		const { added } = runWithClassList("system", "system")
		expect(added).toEqual([])
	})

	it("adds only the explicit theme and scale override classes when stored", () => {
		const classes = getThemeClassNames()
		expect(classes.light.length).toBeGreaterThan(0)
		expect(classes.dark.length).toBeGreaterThan(0)
		expect(classes.medium.length).toBeGreaterThan(0)
		expect(classes.large.length).toBeGreaterThan(0)

		const lightLarge = runWithClassList("light", "large")
		expect(lightLarge.added).toEqual([...classes.light, ...classes.large])

		const darkMedium = runWithClassList("dark", "medium")
		expect(darkMedium.added).toEqual([...classes.dark, ...classes.medium])
	})
})
