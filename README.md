# Maui

TypeScript-first design system styled with [StyleX](https://stylexjs.com/). This repo is the design-system source and a gallery of tokens, components, patterns, and demo apps.

**Gallery:** [maui.tanishqkancharla.dev](https://maui.tanishqkancharla.dev)

Maui is open source under the MIT License and published on npm as `@tanishqkancharla/maui`.

## Install in One 3

[One 3](https://onestack.dev/docs/upgrade) uses Bun. Install `@tanishqkancharla/maui`, `@stylexjs/stylex` and `motion` as below, but skip the Vite plugin. Import the precompiled stylesheet once in the root layout so it loads with the server HTML. It includes the reset, prose styles, fonts and StyleX rules.

```tsx
// routes/_layout.tsx
import { Slot } from "one"
import "@tanishqkancharla/maui/one.css"
import { MauiProvider } from "@tanishqkancharla/maui/one"

export default function Layout() {
	return <MauiProvider><Slot /></MauiProvider>
}
```

```tsx
// routes/index+ssr.tsx
import { Button } from "@tanishqkancharla/maui/one"

export default function Home() {
	return <Button variant="primary">Save changes</Button>
}
```

Use `/one` consistently for controls, icons and the provider. On web it exports the standard Maui barrel. For saved web preferences, put `themeFoucScript` from `/one` in the head of `_layout.web.tsx` as an inline script. System theme and scale work without the script. The precompiled CSS covers Maui, not new `stylex.create()` calls in your app.

One selects the `one-native` condition on device. The native entry supports Button, Avatar, Badge, Text, Thinking, Code, Kbd, prose, typography, layout utilities and icons. It uses One's semantic button with `onClick` or a parameterless `onPress`. React Aria widgets, browser portals and Motion transitions are web-only. Keep them in `.web.tsx` files. To type-check the native subset, add `"customConditions": ["one-native"]` to `compilerOptions` in your native TypeScript config. Use `one test --platform ios` for native tests; the default headless runner selects the browser entry without providing a full DOM.

## Install in Vite

Install Maui alongside its required peers (`@stylexjs/stylex` and `motion`) and the StyleX Vite plugin:

```sh
npm install @tanishqkancharla/maui @stylexjs/stylex motion@^13.2.0
npm install -D @stylexjs/unplugin unplugin @stylexjs/eslint-plugin
```

(Halo keeps the short `maui` import alias: `pnpm add maui@npm:@tanishqkancharla/maui @stylexjs/stylex motion@^13.2.0`, using `"maui"` in `externalPackages` below.)

Configure Vite 8 so `@stylexjs/unplugin` compiles Maui's StyleX styles and orders StyleX atomic layers after Maui's static reset and prose layers:

```ts
// vite.config.ts
import react from "@vitejs/plugin-react"
import stylex from "@stylexjs/unplugin"
import { defineConfig } from "vite"

export default defineConfig({
	plugins: [
		stylex.vite({
			devPersistToDisk: true,
			useCSSLayers: { before: ["maui.reset", "maui.prose"], prefix: "stylex" },
			externalPackages: ["@tanishqkancharla/maui"],
		}),
		react(),
	],
	experimental: { bundledDev: true },
	optimizeDeps: { include: ["react-aria-components", "motion/react"] },
})
```

Import `@tanishqkancharla/maui/theme.css`, wrap your app in `MauiProvider`, and style custom UI with `@tanishqkancharla/maui/tokens.stylex` and open `style` props:

```tsx
import "@tanishqkancharla/maui/theme.css"
import * as stylex from "@stylexjs/stylex"
import { MauiProvider, Button } from "@tanishqkancharla/maui"
import { space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	cta: { marginTop: space.s4 },
})

function App() {
	return (
		<MauiProvider>
			<Button style={styles.cta}>Hello</Button>
		</MauiProvider>
	)
}
```

Light/dark colors and desktop/touch scale follow `prefers-color-scheme` and `pointer: coarse` automatically in CSS. Put the exported `themeFoucScript` in a classic inline `<script>` in `<head>` only if your app offers manual `localStorage`-persisted theme or scale overrides.

`CodeBlock` uses Shiki's JavaScript regex engine with Maui themes and lazy-loaded languages. No highlighting configuration is required.

## Upgrading from `purse-styles`

1. Remove `purse-styles` and install `@stylexjs/stylex` + `@stylexjs/unplugin` (+ `unplugin` if using `legacy-peer-deps`), adding the Vite config above and `import "@tanishqkancharla/maui/theme.css"`.
2. Replace `style(...)` + `useStyles(...)` with colocated `stylex.create({ ... })` + `stylex.props(...)`.
3. Import design tokens from `@tanishqkancharla/maui/tokens.stylex` using flat keys (`colors.accent[9]` → `colors.accent9`, `colors.grayAlpha[4]` → `colors.grayA4`, `spacing.value(4)` → `space.s4`, `backgroundColor.element` → `colors.bgElement`, `borderColor.outline` → `colors.outline`, `shadowVars.subtle` → `shadows.subtle`).
4. Replace retired Purse JS helpers (`flex(...)`, `text(...)`, `spacing.padding(...)`, `background.*`, `border(...)`, `shadow.*`, `focusRing(...)`) with `tokens.stylex`, static presets (`focusRingStyles`, `elevationStyles`, `textStyles`, `visuallyHiddenStyles`, `layoutStyles`), or `<Flex>` / `<Text>`.
5. Pass StyleX style objects through the unified `style?: StyleXStyles` prop on Maui components (replacing `className` and inline `React.CSSProperties`). Reserve StyleX dynamic style functions for continuous runtime values.

## Develop

```bash
npm install
npm run dev
```

Vite serves the gallery at [http://localhost:5173/](http://localhost:5173/).

| Script | What it does |
| --- | --- |
| `npm run dev` | Gallery dev server |
| `npm run build` | Static gallery → `website/` |
| `npm run build:lib` | Compile package ESM + types → `dist/` (generated, not committed) |
| `npm run lint:stylex` | Lint StyleX rules across `src/` |
| `npm run typecheck` | One-shot TypeScript check |
| `npm run semvariant:check` | Validate guidance, generated indexes, and semvariant tooling |
| `npm run check` | Semvariant check, repository typecheck, and one-shot tests |
| `npm run verify-package` | Pack-and-inspect publish smoke test of the real tarball (not a public-API check) |
| `npm run serve` | Preview the gallery build |

Repository guidance lives in [semvariant rules](./tools/semvariant/README.md). Use `npm run semvariant -- context <paths> --full` before editing or reviewing; regenerate indexes with `npm run semvariant -- generate` after rule changes.

## Package

The default package export is compiled `dist/` JavaScript and declarations. TypeScript source remains available through the `source` export condition and `maui/src`. Patterns, demo apps, and the gallery `Panel` preview frame are reference implementations, not package components.

Push directly to `main`; PRs are not required. Each push prepares the next version of `@tanishqkancharla/maui`, creates a `vX.Y.Z` tag, and stages the verified tarball on npm with provenance. **Staging does not make the version public.** Add `[skip release]` to the push's head commit message to skip staging. Manual `vX.Y.Z` tag pushes also stage a release when the tag matches `package.json`.

To publish, review the version in npm's **Staged Packages** tab and approve it with 2FA. With npm 11.15.0 or newer, you can also use `npm stage list @tanishqkancharla/maui`, `npm stage view <stage-id>`, `npm stage download <stage-id>`, and `npm stage approve <stage-id>`. Approve versions in increasing order so an older approval does not move `latest` backward. Git tags reserve version numbers even while approval is pending or after a staged version is rejected; the next branch release uses a new version. A failed staging upload can be retried by manually running the workflow against its existing `vX.Y.Z` tag.

### Required npm security settings

In the package's npm settings:

1. Configure the GitHub trusted publisher for `tanishqkancharla/maui`, workflow filename `publish.yml`, with **stage-only** permission. Do not allow direct `npm publish` or dist-tag management. Audit all trusted publisher entries, not just this workflow's entry. If npm requires replacing an existing connection, copy its repository/workflow details, replace it with a stage-only connection, and complete the first staged upload within two days before the new connection expires.
2. Set **Publishing access** to **Require two-factor authentication and disallow bypass 2fa tokens (recommended)**. Revoke unused automation tokens.
3. Keep 2FA enabled on maintainer accounts. CI must never approve its own staged release.

These npm-side restrictions are essential: changing the workflow command alone does not prevent a modified workflow from attempting a direct publish. See npm's [staged publishing](https://docs.npmjs.com/staged-publishing) and [trusted publisher](https://docs.npmjs.com/trusted-publishers) documentation.

`npm run release` also stages rather than publishing directly and requires npm 11.15.0 or newer. The gallery still deploys independently to [maui.tanishqkancharla.dev](https://maui.tanishqkancharla.dev) through Vercel on `main`; npm approval does not gate that deployment.

Agent conventions for consuming Maui: [`skills/maui`](./skills/maui/SKILL.md).

## License

Maui is available under the [MIT License](./LICENSE).
