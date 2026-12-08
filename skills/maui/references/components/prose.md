# Prose

Gallery: `/components/prose`. Import from `"maui"`. Type tokens: [tokens.md](../tokens.md).

Typography components have **no margin and no max-width**. Spacing belongs to the parent (`Flex` gap or `Prose`).

## `Prose`

Long-form column: composes `proseContainerStyles.root` (`maxWidth: 80ch`) plus size-scaled vertical rhythm (`sm`: 8px, `md`: 10px, `lg`: 16px block and below-heading spacing). `size?: "sm" | "md" | "lg"` (default `md`) is inherited via `useProseSize()` and steps typography along the shared `text` scale (`md` matches standalone typography; `sm` shifts -1 step, `lg` shifts +1 step).

```tsx
<Prose size="md">
  <H2>Shipping notes</H2>
  <P>Body copy with <Link href="/docs">a link</Link>.</P>
  <Ul>
    <Li>First</Li>
    <Li>Second</Li>
  </Ul>
</Prose>
```

Do not wrap app chrome (sidebars, toolbars, forms) in `Prose`.

## `H1` `H2` `H3` `H4` `Blockquote` `Link`

**Children must be a `string`.** `Link` also needs `href`.

`H1`–`H4` and `Blockquote` use the shared `text` scale (`H1` 2xl/700, `H2` xl/700, `H3` lg/600, `H4` md/600, `Blockquote` md/400 at default `md`, stepping with `<Prose size>`). Each accepts an optional `size?: TextSize` prop to override the inherited step.

## `P` `Ul` `Ol` `Li` `Label`

`P` / lists / `Li` take `ReactNode`. `P`, `Ul`, and `Ol` also accept optional `size?: TextSize` (defaulting to the current `Prose` size or `md`). `Label` forwards `<label>` attributes (`htmlFor`, …) and uses xs/500/lowContrast, non-selectable (`labelText`).

```tsx
<Flex column gap={3}>
  <Label htmlFor="name">Name</Label>
  <TextField id="name" aria-label="Name" />
</Flex>
```

## Markdown HTML

`proseHtml` styles raw HTML (`@pierre/words` output, TipTap trees) with the same elements as `Prose`, plus `table`/`th`/`td` (hairline row borders, padding, tabular numerals) and `img` (max-width, rounded). Tables don’t add their own scroll container — wrap wide tables in an `overflow-x: auto` element.
