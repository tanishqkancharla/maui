/// <reference path="./css-modules.d.ts" />
import "@fontsource/commit-mono/400.css"
import "@fontsource/commit-mono/400-italic.css"
import "./styles/theme.css"
import type { ReactNode } from "react"
import { PurseProvider } from "purse-styles"
import { ThemeProvider } from "./theme/ThemeContext"
import { ScaleProvider } from "./theme/ScaleContext"
import { UIDatabaseProvider } from "./UIDatabase/UIDatabase"

/**
 * Root provider for consuming Maui. Wraps theme, scale, static base resets
 * (`@layer maui.reset`), legacy purse-styles (during migration), and the focus
 * UI database used by Button/Dialog.
 *
 * Pair with {@link themeFoucScript} in `<head>` if your app offers manual
 * `localStorage`-persisted theme or scale overrides.
 */
export function MauiProvider(props: { children: ReactNode }) {
	return (
		<ThemeProvider>
			<ScaleProvider>
				<PurseProvider>
					<UIDatabaseProvider>{props.children}</UIDatabaseProvider>
				</PurseProvider>
			</ScaleProvider>
		</ThemeProvider>
	)
}
