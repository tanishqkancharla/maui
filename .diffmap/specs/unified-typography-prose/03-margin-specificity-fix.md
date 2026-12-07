# Margin specificity fix

Before this change, sibling `<P>`, `<Ul>`, `<Ol>`, and `<Blockquote>` elements inside `<Prose>` collapsed to `0px` vertical spacing even though `proseRhythm` declared `margin-top: 10px`.

Inspect the live fixed rhythm below (every sibling block keeps `10px` vertical spacing), compared with the collapsed `0px` gaps captured from base commit `95a1d81`:

```preview [After — live fixed Prose rhythm]
typography-prose--margin-rhythm
```

For reference, here is how `/components/prose` collapsed sibling paragraph, quote, and list margins before the fix on `95a1d81`:

![Before on 95a1d81 (0px collapsed gaps)](media/margin-specificity-fix/prose-example-before.png)

## Root cause and fix

`purse-styles` injects parent styles (`Prose`) before child styles (`P`, `Ul`, `Ol`). Because `proseRhythm` matched `.prose > * + *` at specificity `(0,1,0)` and `Typography.tsx` emitted `pLayoutClass` and `listResetClass` (`margin: 0`) at the same `(0,1,0)` later in the stylesheet, the child reset overwrote `proseRhythm`.

```css {2,5-6} [CSS cascade before vs after]
/* Before: both rules had (0,1,0); later child rule won -> 0px gap */
.proseRhythm > * + * { margin-top: 10px; } /* (0,1,0) — injected first */
.pLayoutClass        { margin: 0; }        /* (0,1,0) — injected later, wins */

/* After: element reset is (0,0,1); proseRhythm (0,1,0) always wins */
h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote { margin: 0; } /* (0,0,1) */
.proseRhythm > * + * { margin-top: 10px; }                   /* (0,1,0) */
// [!note L2] `proseRhythm` emitted a universal sibling rule with class-only specificity.
// [!note L5-L6] Moving `ul, ol` into MauiGlobalStyles and removing class-level `margin: 0` restores rhythm.
```

- Added `ul, ol` to the `(0,0,1)` margin reset in [[src/MauiProvider.tsx#L48-L54]].
- Removed `pLayoutClass` and `listResetClass` from [[src/components/Typography.tsx#L59-L165]], keeping only `marginInline: 0` on `Blockquote` so horizontal browser margins clear without touching vertical `marginTop`.
- Kept heading top margins on first-child headings in [[src/tokens/prose.ts#proseRhythm]] and added regression coverage in [[src/components/Prose.test.tsx]].

## Verification

- `npm run typecheck`, `npm test -- --run` (9 files, 53 tests), `npm run build:lib`, `npm run verify-package`, and `npm run build` all pass.
- Chromium computed-style audit on `/components/prose` confirmed `10px` `margin-top` on `h2 → p`, `p → p`, `p → ul`, and `p → blockquote` in `md`, `8px` in `sm`, and `16px` in `lg`.
