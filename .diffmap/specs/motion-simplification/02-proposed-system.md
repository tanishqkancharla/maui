# Two curves, three speeds

Replace `overlayMotion` and component-local constants with one small module in `src/tokens/motion.ts` that serves both `purse-styles` CSS transitions and `motion/react` transitions from the same source of truth.

## Proposed token API

```ts [Proposed src/tokens/motion.ts]
import { style } from "purse-styles"

export const easing = {
  /** Appear / disappear: elements entering or leaving the screen (soft-close ease-out). */
  out: [0.2, 0.8, 0, 1] as const,
  /** Move on screen: visible elements traveling from A to B (soft-close ease-in-out). */
  inOut: [0.2, 0.2, 0, 1] as const,
} as const

export const duration = {
  fast: 160, // ~80ms perceived: controls, exits, fades, reduced motion
  base: 400, // ~200ms perceived: overlays, crossfade, pending button, chat send
  slow: 800, // ~400ms perceived: deliberate large choreography
} as const

export type MotionSpeed = keyof typeof duration
export type MotionEase = keyof typeof easing

export const cssEasing = {
  out: `cubic-bezier(${easing.out.join(", ")})`,
  inOut: `cubic-bezier(${easing.inOut.join(", ")})`,
} as const

/** Critically damped physics spring reserved for pointer-velocity drag release (Drawer). */
export const dragSpring = (velocity = 0) => ({
  type: "spring" as const,
  stiffness: 500,
  damping: 45,
  mass: 1,
  velocity,
  restDelta: 0.5,
  restSpeed: 15,
})

/** For motion/react components — no duplicated [x1, y1, x2, y2] tuples. */
export const transition = (speed: MotionSpeed = "fast", ease: MotionEase = "out") => ({
  duration: duration[speed] / 1000,
  ease: easing[ease],
})

/** For purse-styles CSS transitions. */
export const motion = {
  fast: (...props: string[]) =>
    style({ transition: props.map((p) => `${p} ${duration.fast}ms ${cssEasing.out}`).join(", ") }),
  base: (...props: string[]) =>
    style({ transition: props.map((p) => `${p} ${duration.base}ms ${cssEasing.out}`).join(", ") }),
  inOut: (speed: MotionSpeed, ...props: string[]) =>
    style({ transition: props.map((p) => `${p} ${duration[speed]}ms ${cssEasing.inOut}`).join(", ") }),
} as const
// [!note L5] Every enter, exit, and control click shares one responsive non-overshooting curve.
// [!note L25] Drawer stays on a velocity-aware spring because finger flicks carry real momentum.
// [!note L37] Dialog, Crossfade, Button, and LoadingScreen call transition() directly.
```

## Live preview: Current vs. Proposed

Switch between **Current Maui** and **Proposed (soft close)** below — or open the [full side-by-side Motion Comparator](https://t-ccgfy64hq8gjinb5vh4irjds3-p29708.onamp.dev/) to trigger both curves simultaneously at `1×`, `0.5×`, or `0.25×` speed.

```html [Interactive Maui component motion comparison]
<style>
  .mp-demo {
    --bg: #161618;
    --surface: #222222;
    --raised: #2c2c30;
    --border: rgba(255,255,255,0.1);
    --text: #ededef;
    --muted: #9a9aa2;
    --accent: #6e56cf;
    --accent-grad: linear-gradient(180deg, #7c66dc 0%, #6e56cf 100%);
    --mult: 1;
    --sw-dur: 160ms;
    --sw-ease: cubic-bezier(0.2, 0.2, 0, 1);
    --tip-in: 400ms;
    --tip-out: 160ms;
    --tip-in-ease: cubic-bezier(0.2, 0.8, 0, 1);
    --tip-out-ease: cubic-bezier(0.2, 0.8, 0, 1);
    --dlg-in: 400ms;
    --dlg-out: 160ms;
    --dlg-in-ease: cubic-bezier(0.2, 0.8, 0, 1);
    --dlg-out-ease: cubic-bezier(0.2, 0.8, 0, 1);
    --scrim-dur: 160ms;
    --scrim-ease: cubic-bezier(0.2, 0.8, 0, 1);
    --chat-dur: 400ms;
    --chat-ease: cubic-bezier(0.2, 0.2, 0, 1);
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
  }
  @media (prefers-color-scheme: light) {
    .mp-demo {
      --bg: #f8f8fa;
      --surface: #ffffff;
      --raised: #f1f1f4;
      --border: rgba(0,0,0,0.09);
      --text: #18181b;
      --muted: #64646c;
      --accent: #0d9488;
      --accent-grad: linear-gradient(180deg, #14b8a6 0%, #0d9488 100%);
    }
  }
  .mp-demo * { box-sizing: border-box; }
  .mp-demo .sr { display: none; }

  #mp-mode-cur:checked ~ .mp-body {
    --sw-dur: 80ms;
    --sw-ease: ease-in-out;
    --tip-in: 120ms;
    --tip-out: 80ms;
    --tip-in-ease: cubic-bezier(0.25, 0.46, 0.45, 0.94);
    --tip-out-ease: ease-in;
    --dlg-in: 200ms;
    --dlg-out: 120ms;
    --dlg-in-ease: cubic-bezier(0.22, 1, 0.36, 1);
    --dlg-out-ease: ease-in;
    --scrim-dur: 100ms;
    --scrim-ease: ease-in-out;
    --chat-dur: 440ms;
    --chat-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  #mp-slow:checked ~ .mp-body { --mult: 2.5; }

  .mp-demo .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .mp-demo .segmented {
    display: inline-flex;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 3px;
    gap: 3px;
  }
  .mp-demo .seg {
    color: var(--muted);
    font: 600 12px/1 inherit;
    padding: 7px 12px;
    border-radius: 7px;
    cursor: pointer;
    user-select: none;
  }
  #mp-mode-prop:checked ~ .mp-body .seg-prop,
  #mp-mode-cur:checked ~ .mp-body .seg-cur {
    background: var(--accent);
    color: #fff;
  }
  .mp-demo .slowmo {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    color: var(--muted);
    cursor: pointer;
    user-select: none;
  }
  .mp-demo .slow-box {
    width: 15px;
    height: 15px;
    border-radius: 4px;
    border: 1px solid var(--border);
    background: var(--surface);
    display: inline-grid;
    place-items: center;
    font-size: 10px;
    color: transparent;
  }
  #mp-slow:checked ~ .mp-body .slow-box {
    background: var(--accent);
    border-color: transparent;
    color: #fff;
  }

  .mp-demo .b-cur { display: none; }
  #mp-mode-cur:checked ~ .mp-body .b-prop { display: none; }
  #mp-mode-cur:checked ~ .mp-body .b-cur { display: inline; }

  .mp-demo .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  @media (max-width: 540px) {
    .mp-demo .grid { grid-template-columns: 1fr; }
  }
  .mp-demo .tile {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 158px;
  }
  .mp-demo .tile-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .mp-demo .tile-name { font-weight: 600; font-size: 12.5px; }
  .mp-demo .tile-badge {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10.5px;
    color: var(--muted);
  }
  .mp-demo .stage {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    min-height: 96px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    padding: 12px;
  }
  .mp-demo .btn {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: 500 12px/1 inherit;
    padding: 7px 12px;
    border-radius: 8px;
    cursor: pointer;
    user-select: none;
  }
  .mp-demo .btn:hover { background: var(--raised); }

  /* 1. Switch */
  .mp-demo .switch {
    display: block;
    width: 44px;
    height: 24px;
    border-radius: 999px;
    background: var(--raised);
    border: 1px solid var(--border);
    padding: 2px;
    cursor: pointer;
    transition: background calc(var(--sw-dur) * var(--mult)) var(--sw-ease);
  }
  .mp-demo .switch-thumb {
    display: block;
    width: 18px;
    height: 18px;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(0,0,0,0.3);
    transform: translateX(0);
    transition: transform calc(var(--sw-dur) * var(--mult)) var(--sw-ease);
  }
  #mp-sw:checked + .switch { background: var(--accent); border-color: transparent; }
  #mp-sw:checked + .switch .switch-thumb { transform: translateX(20px); }

  /* 2. Tooltip */
  .mp-demo .tip-wrap { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
  .mp-demo .tip-bubble {
    position: absolute;
    bottom: calc(100% + 8px);
    white-space: nowrap;
    background: #111113;
    color: #fff;
    border: 1px solid rgba(255,255,255,0.14);
    font-size: 11.5px;
    padding: 5px 9px;
    border-radius: 6px;
    opacity: 0;
    transform: translateY(4px);
    pointer-events: none;
    transition:
      opacity calc(var(--tip-out) * var(--mult)) var(--tip-out-ease),
      transform calc(var(--tip-out) * var(--mult)) var(--tip-out-ease);
  }
  #mp-tip:checked ~ .tip-bubble {
    opacity: 1;
    transform: translateY(0);
    transition:
      opacity calc(var(--tip-in) * var(--mult)) var(--tip-in-ease),
      transform calc(var(--tip-in) * var(--mult)) var(--tip-in-ease);
  }

  /* 3. Dialog */
  .mp-demo .dialog-scrim {
    position: absolute;
    inset: 0;
    background: rgba(0,0,0,0.44);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity calc(var(--scrim-dur) * var(--mult)) var(--scrim-ease);
  }
  .mp-demo .dialog-box {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 10px 12px;
    width: 175px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.35);
    display: flex;
    flex-direction: column;
    gap: 6px;
    opacity: 0;
    transform: scale(0.95);
    transition:
      opacity calc(var(--dlg-out) * var(--mult)) var(--dlg-out-ease),
      transform calc(var(--dlg-out) * var(--mult)) var(--dlg-out-ease);
  }
  #mp-dlg:checked ~ .dialog-scrim { opacity: 1; pointer-events: auto; }
  #mp-dlg:checked ~ .dialog-scrim .dialog-box {
    opacity: 1;
    transform: scale(1);
    transition:
      opacity calc(var(--dlg-in) * var(--mult)) var(--dlg-in-ease),
      transform calc(var(--dlg-in) * var(--mult)) var(--dlg-in-ease);
  }
  .mp-demo .dialog-title { font-weight: 600; font-size: 12px; }
  .mp-demo .dialog-sub { font-size: 11px; color: var(--muted); }

  /* 4. Chat bubble */
  .mp-demo .chat-stage {
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
    padding: 10px;
  }
  .mp-demo .chat-bubble {
    align-self: flex-end;
    background: var(--accent-grad);
    color: #fff;
    font-size: 12px;
    padding: 6px 11px;
    border-radius: 14px;
    opacity: 0;
    transform: translate(-22px, 32px) scale(0.98);
    transition:
      opacity 120ms ease-out,
      transform 120ms ease-out;
  }
  #mp-chat:checked ~ .chat-bubble {
    opacity: 1;
    transform: translate(0, 0) scale(1);
    transition:
      opacity calc(var(--chat-dur) * var(--mult) * 0.4) var(--chat-ease),
      transform calc(var(--chat-dur) * var(--mult)) var(--chat-ease);
  }
  .mp-demo .chat-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 4px 4px 4px 10px;
    font-size: 11.5px;
    color: var(--muted);
    transition: transform 160ms cubic-bezier(0.2, 0.8, 0, 1);
  }
  .mp-demo .send-dot {
    width: 22px;
    height: 22px;
    border-radius: 999px;
    background: var(--accent-grad);
    color: #fff;
    font-size: 12px;
    cursor: pointer;
    display: grid;
    place-items: center;
    user-select: none;
  }
  .mp-demo .send-dot:active { transform: scale(0.94); }
</style>
<div class="mp-demo">
  <input class="sr" type="radio" name="mp-mode" id="mp-mode-prop" checked />
  <input class="sr" type="radio" name="mp-mode" id="mp-mode-cur" />
  <input class="sr" type="checkbox" id="mp-slow" />
  <div class="mp-body">
    <div class="toolbar">
      <div class="segmented">
        <label class="seg seg-prop" for="mp-mode-prop">Proposed (2 curves · 3 speeds)</label>
        <label class="seg seg-cur" for="mp-mode-cur">Current Maui</label>
      </div>
      <label class="slowmo" for="mp-slow"><span class="slow-box">✓</span> 0.4× slow motion</label>
    </div>

    <div class="grid">
      <div class="tile">
        <div class="tile-head">
          <span class="tile-name">Switch control</span>
          <span class="tile-badge"><span class="b-prop">160ms inOut</span><span class="b-cur">80ms ease-in-out</span></span>
        </div>
        <div class="stage">
          <input class="sr" type="checkbox" id="mp-sw" />
          <label class="switch" for="mp-sw"><span class="switch-thumb"></span></label>
        </div>
      </div>

      <div class="tile">
        <div class="tile-head">
          <span class="tile-name">Tooltip</span>
          <span class="tile-badge"><span class="b-prop">400ms / 160ms out</span><span class="b-cur">120ms quad / 80ms in</span></span>
        </div>
        <div class="stage">
          <div class="tip-wrap">
            <input class="sr" type="checkbox" id="mp-tip" />
            <div class="tip-bubble">Soft-close tooltip</div>
            <label class="btn" for="mp-tip">Toggle tooltip</label>
          </div>
        </div>
      </div>

      <div class="tile">
        <div class="tile-head">
          <span class="tile-name">Dialog</span>
          <span class="tile-badge"><span class="b-prop">400ms / 160ms out</span><span class="b-cur">200ms spring / 120ms in</span></span>
        </div>
        <div class="stage">
          <input class="sr" type="checkbox" id="mp-dlg" />
          <label class="btn" for="mp-dlg">Open dialog</label>
          <div class="dialog-scrim">
            <div class="dialog-box">
              <div class="dialog-title">Confirm change</div>
              <div class="dialog-sub">Zero bounce, soft settle.</div>
              <label class="btn" for="mp-dlg" style="align-self:flex-end">Close</label>
            </div>
          </div>
        </div>
      </div>

      <div class="tile">
        <div class="tile-head">
          <span class="tile-name">AI chat send</span>
          <span class="tile-badge"><span class="b-prop">400ms inOut</span><span class="b-cur">440ms (.2,.7,.2,1)</span></span>
        </div>
        <div class="stage chat-stage">
          <input class="sr" type="checkbox" id="mp-chat" />
          <div class="chat-bubble">Ship soft-close motion</div>
          <div class="chat-bar">
            <span>Click ↑ to send / reset</span>
            <label class="send-dot" for="mp-chat" aria-label="Send">↑</label>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

## Migration map

| Component | Motion type | Current | Proposed token |
|---|---|---|---|
| `Switch` thumb, `Select` chevron | Move (`inOut`) | `80 ms ease-in-out` | `motion.inOut("fast", "transform")` (`160 ms inOut`) |
| `Checkbox`, `Radio`, `Thinking` opacity | Appear (`out`) | `80 ms ease-in-out` | `motion.fast(...)` (`160 ms out`) |
| `LoadingScreen`, streaming token fade (`prose.ts`) | Appear (`out`) | `80 ms ease-in-out` | `transition("fast", "out")` / `160 ms out` |
| `Tooltip` enter / exit | Appear (`out`) | `120 ms quad` / `80 ms ease-in` | `base out` / `fast out` |
| `Dialog` card & backdrop | Appear (`out`) | `200 ms spring` / `120 ms ease-in` / `100 ms in-out` | `transition("base", "out")` / `transition("fast", "out")` |
| `Crossfade` enter / exit | Appear (`out`) | `300 ms spring (b=0.2)` / `80 ms ease-in-out` | `transition("base", "out")` / `transition("fast", "out")` |
| `Button` pending | Move (`inOut`) | `150 ms easeInOut` (hardcoded) | `transition("base", "inOut")` |
| `Drawer` drag / reduced | Velocity / Appear | `stiffness 500, damping 45` / `80 ms ease-in-out` | `dragSpring(velocity)` / `transition("fast", "out")` |
| `AiChat` send, resize, `Thinking` FLIP | Move (`inOut`) | 4 hardcoded curves | `base inOut` (`400 ms`) & `fast inOut` (`160 ms`) |

## Tradeoffs to check before implementing

- **`motion.standard` backwards compatibility:** Keep `motion.standard` as a deprecated alias for `motion.fast` (and keep `motionDurationMs = 160`, `motionEasing = cssEasing.out`) so external consumers of `@tanishqkancharla/maui` do not break.
- **Tooltip enter speed:** `base` (`400 ms` with ~200 ms perceived) feels silkier on hover, while `fast` (`160 ms` with ~80 ms perceived) keeps rapid hover scanning instant. Try both in the preview above — switching `Tooltip` enter to `fast` is a one-word change if `400 ms` feels too soft.
- **`Crossfade` bounce removal:** Removing `bounce: 0.2` aligns `Crossfade` with `Dialog` and `Drawer` (zero overshoot everywhere).
