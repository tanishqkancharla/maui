# Unified typography and Prose

Try the new unified scale and size-scaled `<Prose>` rhythm live below — toggle between `sm`, `md`, and `lg` to inspect body sizing, heading steps, `8 / 10 / 16px` block gaps, and explicit `size` overrides.

```preview [Live Prose switcher (sm / md / lg)]
typography-prose--interactive-sizes
```

Previously, Maui maintained two separate type scales: `text` (`2xs`–`xl`) for application UI and a separate Tailwind Typography table in `prose.ts` for `<Prose>`. Typography components jumped sizes when moved into `<Prose>`, carried no `size` override prop, and emitted a class-level `margin: 0` that silently overwrote `<Prose>` vertical rhythm.

This review covers **local, uncommitted changes** on `main` atop `95a1d81` (`v0.0.76`).

## Pages

- [Shared text scale](01-shared-text-scale.md) — extends `text` to `2xs`–`3xl`, raises `lg` line-height to `26px`, and keeps `IconSize` and `AvatarSize` at `2xs`–`xl`.
- [Prose rhythm and sizing](02-prose-rhythm.md) — replaces `prose.ts`'s duplicate type table with `proseStep`, scales block and heading spacing across `sm` / `md` / `lg`, and adds optional `size` overrides on typography components.
- [Margin specificity fix](03-margin-specificity-fix.md) — moves `ul, ol` margin resets to `MauiGlobalStyles` `(0,0,1)` and drops class-level `margin: 0` from `Typography.tsx` so `proseRhythm` applies cleanly.

```changes
```
