# Sending motion

## Phase goals

The person submits once and perceives one continuous transfer: a small composer compression, text fading away, and the same message emerging from behind the composer into its right-aligned conversation bubble. Do not simply slide a newly rendered bubble in from the bottom of the feed.

| Phase | What the person sees |
| --- | --- |
| Press / hold (`Enter` down or Send press start) | The composer compresses from `1` to `0.98` (2%) over `90 ms` (`ease-out`) around its bottom center and holds at `0.98` while pressed, with the draft still visible. Pressing Escape, blurring, or dragging off Send releases cleanly back to `1` without sending. |
| Release (`Enter` keyup or Send press) | Any remaining compression finishes, then the outgoing draft fades to zero opacity over `70 ms`. Height stays locked across `clearContent` so multiline drafts do not collapse mid-flight. |
| Flight (`440 ms`) | The bubble launches at scale `0.98` flush inside the compressed composer and grows smoothly to `1` along the concave curve. Its SVG tail blooms in once clear of the composer, while the previous last message's tail retracts back into its bubble (`240 ms`). The composer recovers to `1` (`220 ms`) as the real placeholder fades in (`180 ms`). |
| At landing | The real message replaces the visual clone at identical geometry with its tail already active. There is no second fade, duplicate text, or layout jump. |

These are initial tuning values, not claims about Apple's implementation. The isolated study offers normal speed, 3× slower playback, and a reduced-motion toggle.

## Align the text

Measure the outgoing editor text range (`Range.getClientRects()[0]`) after compression but before clearing it, not the outer composer rectangle. Stage the bubble only after the outgoing text has faded. It starts at scale 0.98 with a top-left transform origin; align its text range directly to the measured source text range so composer line-height and bubble text-box trimming still match to the subpixel. The initial bubble fits inside the compressed oval composer, whose height remains locked until landing so clearing a multiline draft does not shift the feed above it (`scale()` itself does not change layout height). Preserve font, line height, wrapping width, and visible draft formatting during launch. The composer sits above the flight layer; the flight layer sits above the feed. Decorative clones are aria-hidden and cannot receive pointer or keyboard input.

The actual placeholder must exist while it fades in. In the study, an inert wrapper blocks input during sending without making TipTap non-editable, which would hide its placeholder until the end and cause another flash. Hold the editor at opacity zero across clearing, then fade it to one alongside composer recovery; return focus after the input wrapper stops being inert.

Measure the final slot after inserting it into message layout and settling the intended scroll position. Animate position on a concave quadratic Bézier path: sweep right from behind the composer, then bend upward into the right-aligned slot. The control point is reflected to the opposite side of the original flight, keeping endpoints and timing unchanged. An easing curve alone changes speed, not the spatial path.

```tsx [Proposed flight geometry]
const source = measureEditorTextRange();
const target = measureMessageOriginAfterLayout();
const control = { x: source.x + (target.x - source.x) * 0.85, y: source.y + 28 };
const position = (t: number) => ({
  x: (1-t)**2 * source.x + 2*(1-t)*t * control.x + t*t * target.x,
  y: (1-t)**2 * source.y + 2*(1-t)*t * control.y + t*t * target.y,
});
const scale = (t: number) => 0.98 + 0.02 * t;
```

## Bubble appearance and tail

Messages and composer share `padding: 8px 14px` and `borderRadius: 20px` (`(24 + 2 × 8) / 2`), so at scale `0.98` the launching bubble matches the composer's exact silhouette and rounded corners without peeking. Keep the accent background and white text (`colors.accent[9]` #6e56cf in dark mode, `colors.accent[11]` #008573 in light mode for 4.5:1+ contrast).

Only the last message shows a small bottom-right SVG tail tucked beneath its `20px` rounded corner. When a newer message launches, the previous last message's tail retracts up-left back into the bubble (`translate(-4px, -6px) scale(0.25)`, `opacity: 0` over `240 ms`), while the flying bubble's tail blooms in once it clears the composer. Under `prefers-reduced-motion: reduce`, the tail swaps instantaneously with zero transition.

For multiline or formatted drafts, retain the source snapshot rather than reflowing raw markdown mid-flight. Morph the bubble shell separately, then crossfade the text only if the final layout differs. The study simplifies this to plain markdown text in a destination-sized bubble; it is not a production rich-text handoff.

## Interruptions and access

Accept the message in state once, independently of animation completion. Resize, scrolling, navigation, or cancellation must never drop or duplicate it: cancel the decorative flight and reveal the real bubble at its current layout. Keep assistant streaming updates from moving the flight target, or remeasure and retarget without snapping. Preserve the existing mock response delay; the animation must not add another delay. [[src/apps/AiChat/AiChat.tsx#AiChat]]

With reduced motion, skip compression and travel, clear the editor, and reveal the real bubble immediately. Announce only the real message in the conversation log, not its visual clone. Keep the empty composer's footprint stable during the transfer, then allow it to settle after landing.
