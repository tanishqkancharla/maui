# Tokens, theme, and styling

Use this file when choosing color, type, space, motion, or elevation, or when writing custom StyleX styles around Maui components.

Import StyleX tokens from `"@tanishqkancharla/maui/tokens.stylex"` (or `"maui/tokens.stylex"` when aliased). Import presets, hooks, and components from `"@tanishqkancharla/maui"`. Prefer semantic tokens over one-off CSS variables.

## Theme & scale

`MauiProvider` wraps `ThemeProvider` (managing both color theme and platform scale), `@layer maui.reset`, and the focus UI database.

```tsx
import { MauiProvider, themeFoucScript, useTheme, useScale } from "@tanishqkancharla/maui"

// Optional in <head> when offering manual localStorage overrides:
// <script>{themeFoucScript}</script>

const { preference, resolvedTheme, setPreference } = useTheme()
// preference: "system" | "light" | "dark"
// resolvedTheme: "light" | "dark"

const { preference: scale, resolvedScale, setPreference: setScale } = useScale()
// preference: "system" | "medium" | "large"
// resolvedScale: "medium" | "large"
```

- Storage keys: `themeStorageKey` (`"maui-theme"`) and `scaleStorageKey` (`"maui-scale"`).
- System defaults come straight from `@media (prefers-color-scheme: dark)` and `@media (pointer: coarse)` compiled into `tokens.stylex`. Manual overrides toggle StyleX `createTheme` classes and `data-theme` / `data-scale` on `<html>`.
- `theme.css` (`@layer maui.reset`) sets `box-sizing: border-box`, zeros `html`/`body` margin, paints `var(--maui-bg-app)`, applies base typography (`md` / 400 / `highContrast`) on `html, body`, and resets heading, paragraph, and list margins.

## StyleX composition

Colocate styles with `stylex.create(...)` and apply them with `stylex.props(...)` on plain elements or via the unified `style` prop on Maui components.

```tsx
import * as stylex from "@stylexjs/stylex"
import { Button } from "@tanishqkancharla/maui"
import { colors, radius, shadows, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	row: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s4,
		borderRadius: radius.sm,
		boxShadow: shadows.subtle,
		minWidth: 0,
		backgroundColor: colors.bgElement,
	},
	cta: {
		marginInlineStart: "auto",
	},
})

function Row({ children }: { children: React.ReactNode }) {
	return (
		<div {...stylex.props(styles.row)}>
			{children}
			<Button style={styles.cta}>Save</Button>
		</div>
	)
}
```

- Use CSS longhands (`paddingInline`, `paddingBlock`, `borderWidth`, `borderStyle`, `borderColor`, `backgroundColor`) to satisfy StyleX's atomic compiler rules.
- Reserve StyleX dynamic style functions (`(v: string) => ({ ... })`) for continuous runtime values.
- For one-off layout, prefer `<Flex>` (see [layout-utilities.md](components/layout-utilities.md)).

## Color

`colors` from `tokens.stylex` exposes flat Radix scale steps (`accent1`–`accent12`, `accentA1`–`accentA12`, `gray1`–`gray12`, `grayA1`–`grayA12`, `red1`–`12`, `amber1`–`12`, `green1`–`12`, `blue1`–`12`, `orange1`–`12`, `pink1`–`12`) plus semantic roles.

The scale roles below are a starting point, not a contrast guarantee or a state recipe for every component. Check actual foreground/background contrast in light and dark themes, including selected and disabled states.

| Steps | Use |
| --- | --- |
| 1–2 | App / subtle surfaces |
| 3–5 | Interactive washes |
| 6–8 | Borders / strong lines |
| 9–10 | Solid fills |
| 11–12 | Text (11 secondary, 12 primary) |

```ts
import { colors } from "@tanishqkancharla/maui/tokens.stylex"

colors.accent9          // solid brand fill (teal light, violet dark)
colors.gray12           // high-contrast text
colors.blueA8           // focus ring border
colors.bgApp            // page surface
colors.bgElement        // raised control / card surface
colors.bgPanel          // secondary pane: sidebar, drawer, side panels
colors.hoverLayer       // the hover wash; a backgroundImage applied from isHovered
colors.selectedWash     // selected row tint over any pane
colors.border           // subtle 5% hairline
colors.outline          // stronger 10% edge
colors.textHighContrast // gray12
colors.textLowContrast  // gray11
colors.textAccent       // accent11
colors.textOnAccent     // #ffffff
```

`colorNames` (`"accent"` plus every Radix palette name) and `paletteNames` remain exported from `"@tanishqkancharla/maui"` for `Button`'s `variantColor`. Hover fills snap instantly; see [design conventions](design_conventions.md#composition).

## Text

Use `<Text>` for inline copy, `<Prose>` + `H1`–`H4`/`P` for reading blocks, or `fontSize` / `lineHeight` / `fonts` from `tokens.stylex` + `textStyles` presets in custom `stylex.create`:

| Size | Desktop (`medium`) | Touch (`large`) |
| --- | --- | --- |
| `2xs` | 10px / 14px | 12px / 18px |
| `xs` | 12px / 18px | 15px / 22px |
| `sm` | 13px / 20px | 16px / 24px |
| `md` | 14px / 22px | 17px / 26px |
| `lg` | 16px / 26px | 20px / 32px |
| `xl` | 22px / 30px | 28px / 36px |
| `2xl` | 30px / 36px | 36px / 43px |
| `3xl` | 48px / 48px | 58px / 58px |

- Static presets exported from `"@tanishqkancharla/maui"`: `textStyles.base`, `textStyles.mono` (Commit Mono + `ss05`), `textStyles.tabular`, `textStyles.truncate`, `textStyles.label`.
- `layout.proseMaxWidth` (`"80ch"`) and `layoutStyles.contentWidth` / `layoutStyles.fullWidth` size single-column content.

## Spacing

Scale steps in `space` from `tokens.stylex` (and numeric steps on `<Flex>` / `<Gap>`) are **not pixels**:

| Token | Desktop (`medium`) | Touch (`large`) |
| --- | --- | --- |
| `space.s0` | 0px | 0px |
| `space.s1` | 2px | 3px |
| `space.s2` | 4px | 5px |
| `space.s3` | 6px | 8px |
| `space.s4` | 9px | 12px |
| `space.s6` | 12px | 16px |
| `space.s8` | 16px | 20px |
| `space.s12` | 24px | 30px |
| `space.s16` | 32px | 40px |

## Radius

- Scale-responsive in `radius`: `2xs` (2px), `xs` (3px), `sm` (4px), `md` (6px), `lg` (8px), `xl` (12px).
- Static in `radiusStatic`: `none` (`"0px"`), `pill` (`"999px"`), `circle` (`"100%"`).

Controls typically use `radius.sm`. Cards and sidebars use `radius.lg`. Avatars use `radiusStatic.circle`.

## Shadows, focus rings, and visibility

- `shadows` from `tokens.stylex`: `shadows.control`, `shadows.selectedControl`, `shadows.subtle`, `shadows.medium`, `shadows.strong`, `shadows.focusRing`, `shadows.focusRingControl`, `shadows.focusRingSelectedControl`, `shadows.invalid`, `shadows.invalidControl`.
- Static presets from `"@tanishqkancharla/maui"`: `elevationStyles` (`control`, `selectedControl`, `subtle`, `medium`, `strong`), `focusRingStyles` (`base`, `control`, `focusVisible`, `controlFocusVisible`), and `visuallyHiddenStyles.root`.

For elevation choice and avoiding doubled rings, follow [design conventions](design_conventions.md#shadows).

## Motion

- Static CSS constants in `tokens.stylex`: `motion.fast` (`"160ms"`), `motion.base` (`"400ms"`), `motion.slow` (`"800ms"`), `motion.easeOut`, `motion.easeInOut`.
- JS helpers exported from `"@tanishqkancharla/maui"` for `motion/react` and Web Animations API: `motionDuration`, `motionEasing`, `motionTransition(speed, ease)`, `dragSpring(velocity)`.

Use `out` when elements appear or disappear and `inOut` when visible elements move from A to B. Do not animate hover fills.

## Sizing and icons

- `iconSize` in `tokens.stylex`: `2xs` (12px), `xs` (14px), `sm` (16px, default), `md` (18px), `lg` (20px), `xl` (24px) — each steps up automatically at large scale.
- `controlSize` in `tokens.stylex`: `height` (28px / 40px), `smHeight` (24px / 40px), `minTarget` (0px / 40px), plus checkbox/switch/slider/input geometry tokens.

## Avatar tokens

`colors.avatarGreenBg` / `colors.avatarGreenFg`, `colors.avatarOrangeBg` / `colors.avatarOrangeFg`, and `colors.avatarPinkBg` / `colors.avatarPinkFg` provide paired decorative avatar colors. Prefer `<Avatar>` for identity UI.
