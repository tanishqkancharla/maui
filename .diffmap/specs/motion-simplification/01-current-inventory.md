# Current motion inventory

Maui's motion behavior is split between [[src/tokens/motion.ts]] and component-local constants. Because components define their own timings whenever the single `80 ms ease-in-out` helper feels too abrupt, the system has accumulated 6 curves and 8 durations or springs.

## Every easing and timing in Maui today

| Surface | Source | Duration / Physics | Easing | Problem |
|---|---|---|---|---|
| `motion.standard` (`Radio`, `Switch`, `Checkbox`, `Select`, `Thinking`, `LoadingScreen`) | [[src/tokens/motion.ts#motionDurationMs]] | `80 ms` | `ease-in-out` | `ease-in-out` delays the first frames on user clicks |
| Streaming token fade | [[src/tokens/prose.ts#L379]] | `80 ms` | `ease-in-out` | Separate `motionStreamDurationMs` constant with same value |
| `Tooltip` enter / exit | [[src/tokens/motion.ts#overlayMotion]] | `120 ms` / `80 ms` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` / `ease-in` | One-off ease-out-quad; `ease-in` exit starts sluggishly |
| `Dialog` enter / exit / backdrop | [[src/components/Dialog.tsx#L49-L68]] | `200 ms` spring / `120 ms` / `100 ms` | `spring (bounce 0)` / `easeIn` / `easeInOut` | Duplicates strings between `motion.ts` and `Dialog.tsx` |
| `Button` pending swap | [[src/components/Button.tsx#L38]] | `150 ms` | `easeInOut` | Hardcoded outside `motion.ts` |
| `Crossfade` enter / exit | [[src/components/Crossfade.tsx#L36-L45]] | `300 ms` spring / `80 ms` | `spring (bounce 0.2)` / `[0.42, 0, 0.58, 1]` | Only bouncy curve in Maui; hardcoded Bezier tuple |
| `Drawer` slide / reduced | [[src/components/Drawer.tsx#L56-L71]] | `stiffness 500, damping 45` / `80 ms` | physics spring / `[0.42, 0, 0.58, 1]` | Drag velocity genuinely needs a spring; reduced tuple duplicated |
| `AiChat` send & resize | [[src/apps/AiChat/AiChat.tsx#L545-L586]] | `90 / 200 / 240 / 400 ms` | 4 ad-hoc `cubic-bezier(...)` strings | Invented local curves because no soft-close token existed |

## Why it feels fragmented

```mermaid [Current motion sprawl vs proposed consolidation]
flowchart LR
  subgraph Today ["Today (6 curves, 8 timings)"]
    T1["80ms ease-in-out\nControls + Streaming"]
    T2["100ms ease-in-out\nBackdrop"]
    T3["120ms ease-out-quad\nTooltip enter"]
    T4["80/120ms ease-in\nTooltip + Dialog exit"]
    T5["150ms easeInOut\nButton pending"]
    T6["200ms spring (b=0)\nDialog enter"]
    T7["300ms spring (b=0.2)\nCrossfade enter"]
    T8["500/45 spring\nDrawer drag"]
    T9["4 ad-hoc curves\nAiChat"]
  end

  subgraph Proposed ["Proposed (2 curves, 3 speeds + drag)"]
    P1["fast (160ms) + out\nControls, exits, fades, reduced"]
    P2["base (400ms) + out\nOverlays, Crossfade, Button, Chat"]
    P3["slow (800ms) + inOut\nDeliberate choreography"]
    P4["dragSpring (500/45)\nDrawer velocity only"]
  end

  T1 --> P1
  T2 --> P1
  T4 --> P1
  T3 --> P2
  T5 --> P2
  T6 --> P2
  T7 --> P2
  T9 --> P2
  T8 --> P4
```

Four specific redundancies drive the complexity:

1. **Component-named recipes instead of semantic speeds.** `overlayMotion` hardcodes `tooltipEnter`, `tooltipExit`, `dialogEnter`, `dialogExit`, `backdrop`, and `reduced`, forcing every new surface to either add another recipe or bypass the token file.
2. **Five micro-durations between 80 ms and 200 ms.** `80`, `100`, `120`, `150`, and `200 ms` split hair-thin differences that do not communicate distinct hierarchy.
3. **Mixing CSS strings and Framer Motion tuples.** `Dialog`, `Drawer`, `Crossfade`, and `LoadingScreen` re-encode `"easeIn"`, `"easeInOut"`, or `[0.42, 0, 0.58, 1]` by hand instead of reading a single tuple from `tokens/motion.ts`.
4. **One accidental bounce.** `Crossfade` is the only surface with `bounce: 0.2`, while `Dialog` and `Drawer` are critically damped (`bounce: 0`).
