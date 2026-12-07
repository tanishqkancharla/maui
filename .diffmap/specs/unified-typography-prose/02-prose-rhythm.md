# Prose rhythm and sizing

`<Prose>` no longer owns a separate font-size table. Instead, [[src/tokens/prose.ts#proseStep]] shifts headings upward from the active `Prose` base size (`sm`, `md`, or `lg`) along `textSizes`, and [[src/tokens/prose.ts#proseSpacing]] scales vertical spacing with that base size.

Compare all three `<Prose>` base sizes live side by side — `sm` (`13/20`, `8px` gap), `md` (`14/22`, `10px` gap, matching standalone typography), and `lg` (`16/26`, `16px` gap):

```preview [Prose sizes (light and dark)]
typography-prose--small
typography-prose--medium
typography-prose--large
typography-prose--large-dark
```

## How typography resolves its size

Before this change, `H1`–`H4`, `P`, `Blockquote`, `Ul`, and `Ol` branched between `text(...)` outside `<Prose>` and a separate Tailwind scale inside `<Prose>`. Now every component takes one path in [[src/components/Typography.tsx#L19-L67]]:

```callstack [Resolving H2 size and styles]
 className = H2(props) [[src/components/Typography.tsx#H2]]
-├── proseSize = useProseSize() [[src/components/Prose.tsx#useProseSize]]
-├── if proseSize: return useStyles(prose(proseSize).h2) # Tailwind table (20 / 24 / 30px)
-└── else: return useStyles(text({ size: "lg", fontWeight: 600 })) # app scale (16px)
+├── base = useProseSize() ?? "md" [[src/components/Prose.tsx#useProseSize]]
+├── size = props.size ?? proseStep(base, 2) [[src/tokens/prose.ts#proseStep]]
+└── return useStyles(text({ size, fontWeight: 700, color: "highContrast" })) [[src/tokens/text.ts#text]]
# [!note L5 base] Standalone typography defaults to "md", matching <Prose size="md">.
# [!note L6 size] Explicit size prop overrides the inherited Prose step on any typography component.
```

## Size-scaled rhythm

In [[src/tokens/prose.ts#proseRhythm]], heading bottom spacing matches `blockGap` (no separate post-heading margin overrides), while section breaks above headings scale with `size`. Raw-HTML markdown surfaces (`AssistantMessage` and `Editor`) inherit the same steps and gaps through [[src/tokens/prose.ts#proseHtml]].

| Prose `size` | Body / `H4` | `H3` / `H2` / `H1` | Block & post-heading gap | Heading top break (`H1`–`H4`) |
| --- | --- | --- | --- | --- |
| `sm` | `sm` (13/20) | `md` / `lg` / `xl` | `8px` | `32 / 24 / 20 / 16px` |
| `md` (default) | `md` (14/22) | `lg` / `xl` / `2xl` | `10px` | `40 / 32 / 24 / 18px` |
| `lg` | `lg` (16/26) | `xl` / `2xl` / `3xl` | `16px` | `48 / 40 / 32 / 24px` |
