import { themeStorageKey } from "./ThemeContext"
import { scaleStorageKey } from "./ScaleContext"
import { getThemeClassNames } from "./themes"

/**
 * Inline this in `<head>` before first paint when your app persists manual
 * theme or scale overrides in `localStorage`. System-only apps that follow
 * `@media (prefers-color-scheme: dark)` and `@media (pointer: coarse)` do not
 * need this script for StyleX tokens.
 */
export function getThemeFoucScript(): string {
	const classes = getThemeClassNames()
	return `(function () {
	var root = document.documentElement
	var themeClasses = ${JSON.stringify({ light: classes.light, dark: classes.dark })}
	var scaleClasses = ${JSON.stringify({ medium: classes.medium, large: classes.large })}

	var preference = "system"
	try {
		var storedPreference = window.localStorage.getItem(${JSON.stringify(themeStorageKey)})
		if (
			storedPreference === "system" ||
			storedPreference === "light" ||
			storedPreference === "dark"
		) {
			preference = storedPreference
		}
	} catch {}

	var theme =
		preference === "system"
			? window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light"
			: preference

	root.dataset.theme = theme
	root.style.colorScheme = theme
	if (root.classList && (preference === "light" || preference === "dark")) {
		var tList = themeClasses[preference]
		if (tList && tList.length) root.classList.add.apply(root.classList, tList)
	}

	var scale = "system"
	try {
		var storedScale = window.localStorage.getItem(${JSON.stringify(scaleStorageKey)})
		if (storedScale === "system" || storedScale === "medium" || storedScale === "large") {
			scale = storedScale
		}
	} catch {}
	root.dataset.scale = scale === "system"
		? window.matchMedia("(pointer: coarse)").matches ? "large" : "medium"
		: scale
	if (root.classList && (scale === "medium" || scale === "large")) {
		var sList = scaleClasses[scale]
		if (sList && sList.length) root.classList.add.apply(root.classList, sList)
	}
})()`
}

export const themeFoucScript = getThemeFoucScript()
