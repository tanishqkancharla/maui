import {
	createContext,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
	type ReactNode,
} from "react"
import { useIsSSR } from "react-aria"
import { getThemeClassNames } from "./themes"

export type ThemePreference = "system" | "light" | "dark"
export type ResolvedTheme = Exclude<ThemePreference, "system">

export type ScalePreference = "system" | "medium" | "large"
export type ResolvedScale = Exclude<ScalePreference, "system">

export const themeStorageKey = "maui-theme"
export const scaleStorageKey = "maui-scale"
export const scaleMediaQuery = "(pointer: coarse)"

export type ThemeContextValue = {
	preference: ThemePreference
	resolvedTheme: ResolvedTheme
	setPreference: (preference: ThemePreference) => void
	scalePreference: ScalePreference
	resolvedScale: ResolvedScale
	setScalePreference: (preference: ScalePreference) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

function isThemePreference(value: string | null): value is ThemePreference {
	return value === "system" || value === "light" || value === "dark"
}

export function isScalePreference(value: unknown): value is ScalePreference {
	return value === "system" || value === "medium" || value === "large"
}

function getInitialThemePreference(): ThemePreference {
	try {
		const storedPreference = window.localStorage.getItem(themeStorageKey)
		return isThemePreference(storedPreference) ? storedPreference : "system"
	} catch {
		return "system"
	}
}

function getInitialScalePreference(): ScalePreference {
	try {
		const stored = window.localStorage.getItem(scaleStorageKey)
		return isScalePreference(stored) ? stored : "system"
	} catch {
		return "system"
	}
}

export function ThemeProvider(props: { children: ReactNode }) {
	const [preference, setPreference] = useState<ThemePreference>(
		getInitialThemePreference,
	)
	const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-color-scheme: dark)").matches
			? "dark"
			: "light",
	)
	const [scalePreference, setScalePreference] = useState<ScalePreference>(
		getInitialScalePreference,
	)
	const [coarsePointer, setCoarsePointer] = useState(
		() =>
			typeof window !== "undefined" &&
			window.matchMedia(scaleMediaQuery).matches,
	)

	useEffect(() => {
		const themeQuery = window.matchMedia("(prefers-color-scheme: dark)")
		const handleThemeChange = (event: MediaQueryListEvent) => {
			setSystemTheme(event.matches ? "dark" : "light")
		}
		themeQuery.addEventListener("change", handleThemeChange)

		const scaleQuery = window.matchMedia(scaleMediaQuery)
		const handleScaleChange = () => setCoarsePointer(scaleQuery.matches)
		scaleQuery.addEventListener("change", handleScaleChange)
		handleScaleChange()

		return () => {
			themeQuery.removeEventListener("change", handleThemeChange)
			scaleQuery.removeEventListener("change", handleScaleChange)
		}
	}, [])

	const resolvedTheme = preference === "system" ? systemTheme : preference
	const resolvedScale: ResolvedScale =
		scalePreference === "system"
			? coarsePointer
				? "large"
				: "medium"
			: scalePreference

	useLayoutEffect(() => {
		const root = document.documentElement
		const { light, dark } = getThemeClassNames()
		root.dataset.theme = resolvedTheme
		root.style.colorScheme = resolvedTheme
		root.classList.remove(...light, ...dark)
		if (preference === "light") {
			root.classList.add(...light)
		} else if (preference === "dark") {
			root.classList.add(...dark)
		}
		try {
			window.localStorage.setItem(themeStorageKey, preference)
		} catch {
			// The active theme still works when storage is unavailable.
		}
	}, [preference, resolvedTheme])

	useLayoutEffect(() => {
		const root = document.documentElement
		const { medium, large } = getThemeClassNames()
		root.dataset.scale = resolvedScale
		root.classList.remove(...medium, ...large)
		if (scalePreference === "medium") {
			root.classList.add(...medium)
		} else if (scalePreference === "large") {
			root.classList.add(...large)
		}
		try {
			window.localStorage.setItem(scaleStorageKey, scalePreference)
		} catch {
			// Scale selection still works when storage is unavailable.
		}
	}, [scalePreference, resolvedScale])

	// Keep hook consumers on the server snapshot through hydration. The head
	// script and layout effects still apply the browser preferences before paint.
	const isSSR = useIsSSR()
	const value = useMemo<ThemeContextValue>(
		() => ({
			preference: isSSR ? "system" : preference,
			resolvedTheme: isSSR ? "light" : resolvedTheme,
			setPreference,
			scalePreference: isSSR ? "system" : scalePreference,
			resolvedScale: isSSR ? "medium" : resolvedScale,
			setScalePreference,
		}),
		[isSSR, preference, resolvedTheme, scalePreference, resolvedScale],
	)

	return (
		<ThemeContext.Provider value={value}>
			{props.children}
		</ThemeContext.Provider>
	)
}

export function useTheme() {
	const context = useContext(ThemeContext)
	if (!context) {
		throw new Error("useTheme must be used within a MauiProvider")
	}

	return context
}

export function useScale() {
	const context = useContext(ThemeContext)
	if (!context) {
		throw new Error("useScale must be used within a MauiProvider")
	}

	return useMemo(
		() => ({
			preference: context.scalePreference,
			resolvedScale: context.resolvedScale,
			setPreference: context.setScalePreference,
		}),
		[
			context.scalePreference,
			context.resolvedScale,
			context.setScalePreference,
		],
	)
}
