/// <reference path="./css-modules.d.ts" />
import "@fontsource/commit-mono/400.css"
import "@fontsource/commit-mono/400-italic.css"
import "./styles/theme.css"
import type { ReactNode } from "react"
import { ThemeProvider } from "./theme/ThemeContext"
import { UIDatabaseProvider } from "./UIDatabase/UIDatabase"

/**
 * Root provider for consuming Maui. Wraps the unified theme/scale provider,
 * static base resets (`@layer maui.reset`), Commit Mono fonts, and the focus
 * UI database used by Button/Dialog.
 *
 * Pair with {@link themeFoucScript} in `<head>` if your app offers manual
 * `localStorage`-persisted theme or scale overrides.
 */
export function MauiProvider(props: { children: ReactNode }) {
	return (
		<ThemeProvider>
			<UIDatabaseProvider>{props.children}</UIDatabaseProvider>
		</ThemeProvider>
	)
}
