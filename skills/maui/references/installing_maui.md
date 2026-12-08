# Installing and updating Maui

Maui is a TypeScript-first design system styled with [StyleX](https://stylexjs.com/). Import tokens from `"@tanishqkancharla/maui/tokens.stylex"`, wrap the app in `MauiProvider`, and pass StyleX style objects through the unified `style` prop.

## Fresh install (Vite 8)

Install Maui with its required peer dependencies (`@stylexjs/stylex`, `motion`) and the StyleX bundler plugin (`@stylexjs/unplugin`, plus `unplugin` if using `legacy-peer-deps`, and recommended `@stylexjs/eslint-plugin`):

```sh
npm install @tanishqkancharla/maui @stylexjs/stylex motion@^13.2.0
npm install -D @stylexjs/unplugin unplugin @stylexjs/eslint-plugin
```

With Halo's short `maui` alias:

```sh
pnpm add maui@npm:@tanishqkancharla/maui @stylexjs/stylex motion@^13.2.0
pnpm add -D @stylexjs/unplugin unplugin @stylexjs/eslint-plugin
```

Wire `@stylexjs/unplugin` in `vite.config.ts`:

```ts
import react from "@vitejs/plugin-react"
import stylex from "@stylexjs/unplugin"
import { defineConfig } from "vite"

export default defineConfig({
	plugins: [
		stylex.vite({
			devPersistToDisk: true,
			useCSSLayers: { before: ["maui.reset", "maui.prose"], prefix: "stylex" },
			externalPackages: ["@tanishqkancharla/maui"], // or ["maui"] if aliased
		}),
		react(),
	],
	experimental: { bundledDev: true },
	optimizeDeps: { include: ["react-aria-components", "motion/react"] },
})
```

Import `@tanishqkancharla/maui/theme.css` once at your app entrypoint and wrap the tree in `MauiProvider`:

```tsx
import "@tanishqkancharla/maui/theme.css"
import * as stylex from "@stylexjs/stylex"
import { MauiProvider, Button } from "@tanishqkancharla/maui"
import { colors, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	shell: {
		paddingInline: space.s8,
		backgroundColor: colors.bgApp,
	},
})

function App() {
	return (
		<MauiProvider>
			<div {...stylex.props(styles.shell)}>
				<Button>Hello</Button>
			</div>
		</MauiProvider>
	)
}
```

## Package exports

- `"@tanishqkancharla/maui"` — compiled barrel (`dist/`) of provider, theme, presets, and components
- `"@tanishqkancharla/maui/tokens.stylex"` — StyleX `defineVars` / `defineConsts` token definitions (`colors`, `shadows`, `space`, `radius`, `radiusStatic`, `fontSize`, `lineHeight`, `controlSize`, `iconSize`, `fonts`, `motion`, `layout`)
- `"@tanishqkancharla/maui/themes"` — StyleX `createTheme` overrides (`lightTheme`, `darkTheme`, `mediumScale`, `largeScale`) for explicit theme/scale subtrees
- `"@tanishqkancharla/maui/theme.css"` — static base reset (`@layer maui.reset`)
- `"@tanishqkancharla/maui/prose.css"` — unowned HTML prose rhythm (`@layer maui.prose`, auto-imported by `Prose`, `CodeBlock`, `MermaidDiagram`, `Editor`)
- `"@tanishqkancharla/maui/icons"` — tree-shakeable named icon modules using the same names as `Icons.*`
- `"@tanishqkancharla/maui/editor"` — `Editor` and `EditorProps`; styled, caller-owned TipTap surface
- `"@tanishqkancharla/maui/markdown-editor"` — `MarkdownEditor` and `MarkdownEditorProps`; Markdown convenience wrapper
- `"@tanishqkancharla/maui/src"` / `"@tanishqkancharla/maui/src/*"` — TypeScript source
- `"@tanishqkancharla/maui/skills/maui"` — the Maui skill entrypoint and references

`MauiProvider` sets up `ThemeProvider` (color theme + scale preferences and StyleX `createTheme` override classes on `<html>`), static `@layer maui.reset`, and `UIDatabaseProvider`.

The editors are not exported from the root barrel. TipTap is an optional peer dependency: install it only when using an editor. Follow the exact install commands in [Editor](components/editor.md).

## Upgrading from `purse-styles`

1. Remove `purse-styles` from your app dependencies and install `@stylexjs/stylex` + `@stylexjs/unplugin` (+ `unplugin` if using `legacy-peer-deps`).
2. Add the Vite 8 plugin config above and import `@tanishqkancharla/maui/theme.css`.
3. Replace `style(...)` + `useStyles(...)` with colocated `stylex.create(...)` + `stylex.props(...)`.
4. Replace Purse token helpers (`flex()`, `text()`, `spacing.padding()`, `background.*`, `border()`, `shadow.*`, `focusRing()`) with `@tanishqkancharla/maui/tokens.stylex`, static presets (`focusRingStyles`, `elevationStyles`, `textStyles`, `visuallyHiddenStyles`, `layoutStyles`), or `<Flex>` / `<Text>`.
5. Update token names to flat StyleX keys:
   - `colors.accent[9]` → `colors.accent9`
   - `colors.grayAlpha[4]` → `colors.grayA4`
   - `spacing.value(4)` → `space.s4`
   - `backgroundColor.element` → `colors.bgElement`
   - `borderColor.outline` → `colors.outline`
   - `shadowVars.subtle` → `shadows.subtle`
6. Replace `className` and inline `React.CSSProperties` on Maui components with the unified `style?: StyleXStyles` prop. Use StyleX dynamic functions `(val: string) => ({ ... })` only for continuous runtime values.

## Theme initialization

Light/dark colors and desktop/touch scale default automatically in CSS via `prefers-color-scheme: dark` and `pointer: coarse` — apps that follow system settings need no head script.

If your app offers manual `localStorage`-persisted theme or scale overrides, put the exported `themeFoucScript` string in a classic inline `<script>` in `<head>` before React starts so explicit override classes apply before first paint.

Use `useTheme()` for color theme state and `useScale()` for scale state. Maui is open source under the MIT License.
