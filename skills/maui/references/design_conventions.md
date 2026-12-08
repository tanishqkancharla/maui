# Maui design conventions

Use the matching skill references for Maui's design choices, composition rules, and reusable token patterns. Inspect the installed package's source for tactical questions about props, defaults, state styling, or exact values. Source ships under `node_modules/maui/src/` with the documented npm alias, or `node_modules/@tanishqkancharla/maui/src/` without it. Follow components into their token definitions as needed; current implementation is not a guarantee of contrast or design intent.

Patterns, demo apps, and the gallery `Panel` preview frame are not package components. `Panel` is not on the `"maui"` barrel, in `src/components`, or in the JSX editor catalog. Rebuild reference recipes with barrel exports such as `Button`, `Flex`, `Text`, and `tokens.stylex`.

## Components first, unified `style` second

Use Maui components. Every Maui component exposes one open `style?: StyleXStyles` prop (no `className` or inline `React.CSSProperties`) for layout and appearance overrides. When a component can't do what you need, compose its exported StyleX styles (`listBoxStyles`, `buttonStyles`, …) with `stylex.props(...)`. Don't copy CSS from package source.

```tsx
import * as stylex from "@stylexjs/stylex"
import { Button } from "@tanishqkancharla/maui"
import { space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	submit: { marginTop: space.s4 },
})

<Button variant="primary" style={styles.submit}>
	Save
</Button>
```

## Composition

- Use Maui's `Text` component for standalone inline typography; see [Text](components/text.md). `Text` sets an explicit color by default, overriding inherited variant, selected, or disabled colors. Prefer plain Button labels so the Button controls its foreground. Keep semantic elements such as headings, paragraphs, labels, and links for their respective roles.
- Hover is one treatment: `colors.hoverLayer` as a `backgroundImage`, applied from React Aria's `isHovered` (or `useHover` on a plain element), never from CSS `:hover`. A parent that wants a child to react to its hover passes the child a style. The primary Button's white sheen is the only exception. There is no pressed style.
- Hover backgrounds have no transitions; they snap instantly. Do not animate `background`, `backgroundColor`, or `backgroundImage` on hover. Other motion, including tooltips and transforms, is allowed.
- Simple apps default to a prose column: `layoutStyles.contentWidth` (`maxWidth: layout.proseMaxWidth`, `"80ch"`) centered with `marginInline: "auto"`. Use it for single-column tools, settings, forms, and reading layouts. Multi-pane or full-bleed apps such as inboxes, calendars, and IDEs are exceptions.
- Design an intentional empty composition for every list, inbox, search result, or collection. Include copy and, when useful, an action. Do not leave a blank panel.

## Decorative edge strips

When a rounded surface uses a colored edge for emphasis, use a full-height rectangular strip inside a `position: relative; overflow: hidden` container. Keep the radius on the container, not the strip: a CSS left border follows the corners and curls inward. This is a composition recipe for custom UI, not a new component or a change to existing component borders.

```tsx
import * as stylex from "@stylexjs/stylex"
import { Text } from "@tanishqkancharla/maui"
import { colors, radius, space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	surface: {
		borderRadius: radius.md,
		paddingTop: space.s6,
		paddingRight: space.s6,
		paddingBottom: space.s6,
		paddingLeft: space.s6,
		position: "relative",
		overflow: "hidden",
		backgroundColor: colors.orange3,
	},
	strip: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
		width: 3,
		backgroundColor: colors.orange9,
		pointerEvents: "none",
	},
})

function DecoratedSurface() {
	return (
		<div {...stylex.props(styles.surface)}>
			<div aria-hidden="true" {...stylex.props(styles.strip)} />
			<Text>Surface content</Text>
		</div>
	)
}
```

## Shadows

Use `shadows.control` (or `elevationStyles.control`) for interactive control surfaces. Use the three-level elevation scale for other raised surfaces:

- `shadows.subtle` — cards and ordinary raised surfaces
- `shadows.medium` — larger floating panels
- `shadows.strong` — dropdowns, popovers, and dominant overlays

These shadows include their own edge or ring. Do not also apply a 1px border (`colors.outline`) to the same element. Not every floating component uses elevation: reuse its exported styles rather than inferring a shadow from its placement.

Buttons and form-control surfaces use `shadows.control` by default. For compound controls, apply it once to the outer control boundary instead of to every internal button or segment.

## Focus

Use `focusRingStyles` (`base`, `control`, `focusVisible`, `controlFocusVisible`) or `shadows.focusRing` / `shadows.focusRingControl` for Maui's theme-aware keyboard-focus treatment rather than adding a competing outline or box shadow.

**Control safe area.** Input and form-control shadows paint outside the component's layout box; reserve room for the resting, hovered, and keyboard-focused states, even when hover does not change the background. Use `padding={4}` (`space.s4`) as a starting inset between controls and clipping edges, and leave gaps between neighboring controls. Keep overflow visible on immediate wrappers; when a panel, rounded container, or scroll viewport must clip, put the safe inset inside that clipping boundary, not outside it as margin. Check the first and last controls at scroll edges, including checkbox, radio, switch, and slider focus states. Do not remove shadows or focus rings to fit a tight layout.

```tsx
const styles = stylex.create({
	scroll: { overflow: "auto" },
})

<div {...stylex.props(styles.scroll)}>
	<Flex column padding={4} gap={4}>
		<TextField aria-label="Name" />
		<Select aria-label="Plan">{/* options */}</Select>
	</Flex>
</div>
```

## Layout utilities

`Flex` and `Gap` take spacing scale steps, not raw pixels. For example, `<Flex row gap={4} padding={4}>` uses `space.s4` for its gap and inset.

Put padding on `Flex` with `padding` or `p`, `px`, `py`, `pt`, `pr`, `pb`, and `pl`; there is no `Padding` component. `alignItems` supports `start`, `center`, `end`, `stretch`, `baseline`; `justifyContent` also supports `between`, `around`, and `evenly`. `background` is a semantic surface (`app`, `element`, `panel`, `accent`, `accentHover`). `Spacer` grows to fill leftover flex space. `Divider` is a horizontal rule.

## Icons

Import named icons so unused SVGs are tree-shaken. Import the `Icons` namespace only when the app needs the full set.

```tsx
import { Search, Plus } from "@tanishqkancharla/maui"
import { Text as TextIcon } from "@tanishqkancharla/maui/icons"

<Search size="sm" />
<TextIcon size="md" />
```

`size` uses the t-shirt scale (`2xs`–`xl`, default `sm`). Stroke and fill use `currentColor`. Icons whose root export names collide with components (`Text`, `Badge`, `Switch`, `H1`, `H2`, `H3`, `Link`, `Menu`, `Code`, `Blockquote`, `Padding`, `SearchField`) use names such as `TextIcon` and `BadgeIcon` from the root barrel, or their original names from `icons` or `Icons.Text`.
