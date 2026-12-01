# Simplify Maui motion

Maui currently spreads **6 easing curves** and **8 durations or springs** across [[src/tokens/motion.ts]] and 7 components. This **proposal** collapses them into **2 soft-close curves** and **3 speeds** (plus one velocity-driven drag spring for [[src/components/Drawer.tsx]]), exported once for both CSS and `motion/react`.

Nothing in `src/tokens/motion.ts` or the components has been changed yet — this document is a proposal and interactive playground to test the feel before migrating.

## Why two curves work

One rule picks the curve for every animation in Maui:

- **Appear / disappear -> `out` (`cubic-bezier(0.2, 0.8, 0, 1)`):** elements entering or leaving the screen (`Tooltip`, `Dialog`, `Crossfade`, `Checkbox` check, `Radio` dot, `LoadingScreen`, streaming token fade). They arrive with immediate momentum and soft-close to zero velocity.
- **Move from A to B -> `inOut` (`cubic-bezier(0.2, 0.2, 0, 1)`):** elements already visible on screen that travel or resize (`Switch` thumb, `Select` chevron, `Button` pending layout shift, `AiChat` message flight and composer height, `Thinking` FLIP). They push off naturally from rest instead of jolting, then soft-close into place.

Both curves use Derek Briggs's non-overshooting soft-close shape, so `160 ms` feels as snappy as Maui's current `80 ms ease-in-out` and `400 ms` feels like `200 ms`, without harsh stops or bounce.

| Token | Value | Feel | Role |
|---|---|---|---|
| `out` | `cubic-bezier(0.2, 0.8, 0, 1)` | — | Appear / disappear (`Tooltip`, `Dialog`, `Crossfade`, `Checkbox`, `Radio`, fades) |
| `inOut` | `cubic-bezier(0.2, 0.2, 0, 1)` | — | Move on screen (`Switch`, `Select`, `Button` pending, `AiChat` send, `Thinking`) |
| `fast` | `160 ms` | ~80 ms | Controls, exits, fades, reduced motion |
| `base` | `400 ms` | ~200 ms | Overlays, `Crossfade`, `Button` pending, `AiChat` send |
| `slow` | `800 ms` | ~400 ms | Deliberate long-travel `inOut` moves |

```html [Interactive curve and feel preview]
<style>
  .mp-curves {
    --bg: #161618;
    --surface: #222222;
    --border: rgba(255,255,255,0.1);
    --text: #ededef;
    --muted: #9a9aa2;
    --accent: #6e56cf;
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
  }
  @media (prefers-color-scheme: light) {
    .mp-curves {
      --bg: #f8f8fa;
      --surface: #ffffff;
      --border: rgba(0,0,0,0.09);
      --text: #18181b;
      --muted: #64646c;
      --accent: #0d9488;
    }
  }
  .mp-curves * { box-sizing: border-box; }
  .mp-curves .sr { display: none; }
  .mp-curves .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .mp-curves .title { font-weight: 600; font-size: 13px; }
  .mp-curves .hint { color: var(--muted); font-size: 12px; }
  .mp-curves .play {
    display: inline-flex;
    align-items: center;
    background: var(--accent);
    color: #fff;
    font: 600 12px/1 inherit;
    padding: 8px 14px;
    border-radius: 999px;
    cursor: pointer;
    user-select: none;
    transition: transform 160ms cubic-bezier(0.2, 0.8, 0, 1), opacity 160ms cubic-bezier(0.2, 0.8, 0, 1);
  }
  .mp-curves .play:hover { opacity: 0.9; }
  .mp-curves .play:active { transform: scale(0.97); }
  .mp-curves .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  @media (max-width: 520px) {
    .mp-curves .grid { grid-template-columns: 1fr; }
  }
  .mp-curves .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .mp-curves .meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .mp-curves .name { font-weight: 600; font-size: 12.5px; }
  .mp-curves .spec { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: var(--muted); }
  .mp-curves .row-label {
    font-size: 11px;
    color: var(--muted);
    display: flex;
    justify-content: space-between;
  }
  .mp-curves svg.curve { width: 100%; height: 50px; display: block; overflow: visible; }
  .mp-curves .track {
    display: block;
    position: relative;
    height: 28px;
    border-radius: 999px;
    background: var(--bg);
    border: 1px solid var(--border);
    padding: 3px;
    cursor: pointer;
  }
  .mp-curves .lane { display: block; position: relative; width: 100%; height: 20px; }
  .mp-curves .puck {
    position: absolute;
    left: 0;
    top: 0;
    width: 20px;
    height: 20px;
    border-radius: 999px;
    background: var(--accent);
  }
  .mp-curves .puck.old { background: var(--muted); }
  .mp-curves .t-fast .puck { transition: left 160ms cubic-bezier(0.2, 0.8, 0, 1); }
  .mp-curves .t-base .puck { transition: left 400ms cubic-bezier(0.2, 0.8, 0, 1); }
  .mp-curves .t-slow .puck { transition: left 800ms cubic-bezier(0.2, 0.2, 0, 1); }
  .mp-curves .t-old .puck { transition: left 80ms ease-in-out; }
  #mp-all:checked ~ .grid .puck,
  .mp-curves .track-cb:checked + .track .puck { left: calc(100% - 20px); }
  #mp-all:checked ~ .grid .track-cb:checked + .track .puck { left: 0; }
</style>
<div class="mp-curves">
  <input class="sr" type="checkbox" id="mp-all" />
  <div class="top">
    <div>
      <div class="title">Compare curves side by side</div>
      <div class="hint">Click Replay all (or any track) to feel the difference in deceleration.</div>
    </div>
    <label class="play" for="mp-all">Replay all</label>
  </div>
  <div class="grid">
    <div class="card">
      <div class="meta"><span class="name">fast + out</span><span class="spec">160ms · (0.2, 0.8, 0, 1)</span></div>
      <svg class="curve" viewBox="0 0 100 50" preserveAspectRatio="none">
        <line x1="0" y1="48" x2="100" y2="2" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="2 3" />
        <path d="M 0 48 C 20 11.2, 0 2, 100 2" fill="none" stroke="var(--accent)" stroke-width="2.2" />
      </svg>
      <div class="row-label"><span>Controls, exits, fades</span><span>~80ms feel</span></div>
      <input class="sr track-cb" type="checkbox" id="mp-t1" />
      <label class="track t-fast" for="mp-t1"><span class="lane"><span class="puck"></span></span></label>
    </div>
    <div class="card">
      <div class="meta"><span class="name">base + out</span><span class="spec">400ms · (0.2, 0.8, 0, 1)</span></div>
      <svg class="curve" viewBox="0 0 100 50" preserveAspectRatio="none">
        <line x1="0" y1="48" x2="100" y2="2" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="2 3" />
        <path d="M 0 48 C 20 11.2, 0 2, 100 2" fill="none" stroke="var(--accent)" stroke-width="2.2" />
      </svg>
      <div class="row-label"><span>Overlays, Crossfade, Chat send</span><span>~200ms feel</span></div>
      <input class="sr track-cb" type="checkbox" id="mp-t2" />
      <label class="track t-base" for="mp-t2"><span class="lane"><span class="puck"></span></span></label>
    </div>
    <div class="card">
      <div class="meta"><span class="name">slow + inOut</span><span class="spec">800ms · (0.2, 0.2, 0, 1)</span></div>
      <svg class="curve" viewBox="0 0 100 50" preserveAspectRatio="none">
        <line x1="0" y1="48" x2="100" y2="2" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="2 3" />
        <path d="M 0 48 C 20 38.8, 0 2, 100 2" fill="none" stroke="var(--accent)" stroke-width="2.2" />
      </svg>
      <div class="row-label"><span>Deliberate choreography</span><span>~400ms feel</span></div>
      <input class="sr track-cb" type="checkbox" id="mp-t3" />
      <label class="track t-slow" for="mp-t3"><span class="lane"><span class="puck"></span></span></label>
    </div>
    <div class="card">
      <div class="meta"><span class="name">Current standard</span><span class="spec">80ms · ease-in-out</span></div>
      <svg class="curve" viewBox="0 0 100 50" preserveAspectRatio="none">
        <line x1="0" y1="48" x2="100" y2="2" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="2 3" />
        <path d="M 0 48 C 42 48, 58 2, 100 2" fill="none" stroke="var(--muted)" stroke-width="2" />
      </svg>
      <div class="row-label"><span>Baseline for comparison</span><span>80ms</span></div>
      <input class="sr track-cb" type="checkbox" id="mp-t4" />
      <label class="track t-old" for="mp-t4"><span class="lane"><span class="puck old"></span></span></label>
    </div>
  </div>
</div>
```

## Pages

- [Current motion inventory](01-current-inventory.md) audits every curve, duration, and hardcoded transition in Maui today and shows where they overlap.
- [Two curves, three speeds](02-proposed-system.md) proposes the new `src/tokens/motion.ts` API, maps every component to it, and lets you test **Current vs. Proposed** interactively on real UI patterns.
