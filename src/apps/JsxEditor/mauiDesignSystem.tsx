import { useMemo, type ReactNode } from "react"
import { Button } from "../../components/Button"
import { Kbd } from "../../components/Code"
import { Text } from "../../components/Text"
import {
	ThemeContext,
	useTheme,
	type ThemeContextValue,
} from "../../theme/ThemeContext"
import { colors, fonts, shadows, space } from "../../tokens/tokens.stylex"
import { UIDatabaseProvider } from "../../UIDatabase/UIDatabase"
import { mauiSyntaxColors } from "../../utils/mauiShikiTheme"
import type { DesignSystemApi } from "./DesignSystemApi"
import { catalog, defaultJsx, iconNames, previewScope } from "./catalog"

function IsolatedPreviewProviders(props: {
	theme: ThemeContextValue
	children: ReactNode
}) {
	return (
		<ThemeContext.Provider value={props.theme}>
			<UIDatabaseProvider>{props.children}</UIDatabaseProvider>
		</ThemeContext.Provider>
	)
}

/**
 * Maui adapter for the standalone JSX editor. Swap this for another
 * `DesignSystemApi` to host a different component catalog.
 */
export function useMauiDesignSystem(): DesignSystemApi {
	const theme = useTheme()
	const dark = theme.resolvedTheme === "dark"

	return useMemo(
		() => ({
			catalog,
			previewScope,
			iconNames,
			defaultSource: defaultJsx,
			storageKey: "maui-jsx-editor",
			resolvedTheme: theme.resolvedTheme,
			syntax: dark ? mauiSyntaxColors.dark : mauiSyntaxColors.light,
			chrome: {
				appBackground: colors.bgApp,
				elementBackground: colors.bgElement,
				outline: colors.outline,
				gray4: colors.gray4,
				gray9: colors.gray9,
				gray11: colors.gray11,
				gray12: colors.gray12,
				red3: colors.red3,
				red6: colors.red6,
				red9: colors.red9,
				red11: colors.red11,
				accent4: colors.accent4,
				accentAlpha3: colors.accentA3,
				accentAlpha4: colors.accentA4,
				accentAlpha5: colors.accentA5,
				accent11: colors.accent11,
				radiusLg: "8px",
				shadowMedium: shadows.medium,
				monoFontFamily: fonts.mono,
				monoFontFeatureSettings: '"ss05" 1',
				uiFontFamily: fonts.sans,
				space2: space.s2,
				space3: space.s3,
				space4: space.s4,
				space8: space.s8,
			},
			Chrome: {
				HeaderLabel: ({ children }) => (
					<Text size="xs" color="highContrast">
						{children}
					</Text>
				),
				FormatButton: ({ onClick }) => (
					<Button variant="quiet" onClick={onClick}>
						Format
						<Kbd>⌘S</Kbd>
					</Button>
				),
			},
			PreviewProviders: ({ children }) => (
				<IsolatedPreviewProviders theme={theme}>
					{children}
				</IsolatedPreviewProviders>
			),
			themePreference: {
				value: theme.preference,
				set: theme.setPreference,
			},
			urlStatePath: "/editor",
		}),
		[dark, theme],
	)
}
