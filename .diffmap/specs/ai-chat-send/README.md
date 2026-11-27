# AI chat sending

Make sending feel like moving your text from the composer into the conversation, rather than clearing one box and creating another. **This is a proposal, not a site implementation.** The isolated study uses Maui's real Button, MarkdownEditor, and theme tokens; the website source is unchanged.

Try the [interactive study](https://t-ccgfy64hq8gjinb5vh4irjds3-p29227.onamp.dev/.amp/in/orb-backup/chat-preview/index.html) in a full-viewport, borderless layout (no preview settings chrome). It runs only while this orb's supervised preview service is available.

The empty conversation opens with a centered, static faded muted-accent blueprint of an isometric rocket (muted violet in dark mode, muted teal in light mode, subtle grid and centerline axis, and five 3D-anchored callout boxes with unreadable engineer scribbles—zero animation) above a blank `36px` oval composer (`shadow.subtle`, `12px` padding, `18px` radius, accent caret) whose entire surface acts as editor hit slop. The circular Send button is pinned at `right: 4px; bottom: 4px` (concentric with `18px` radius) so it never moves when the composer grows or shrinks; when a draft wraps or has multiple lines, `editorWrap` drops its right clearance so text spans full width above Send, and composer height animates smoothly (`200 ms`). Messages sit `10px` apart with matching `12px` padding, `18px` radius, and `text-box: trim-both cap alphabetic`, the last user message in a run carries an SVG tail (`right: 2px`) that retracts when a follow-up launches, and assistant replies stream with `@pierre/words` (`180 ms` chunk fade-in) and `@pierre/highlights`.

Holding Enter or pressing down on the primary circular Send button compresses the composer by 2% (`0.98`) with the draft still visible; releasing launches the concave transfer, while dragging off the button or pressing Escape cancels back to scale `1`.

![Proposed empty-to-multi-message send](media/motion/send.loop.webp)

## Current answers

- **Dark element background:** `backgroundColor.element` resolves through `colors.gray[3]` to Radix `grayDark.gray3`, **#222222** (RGB 34, 34, 34). The light element surface is #ffffff. This token paints both the composer and user bubbles. [[src/tokens/background.ts#L13-L19]] [[src/tokens/colors.ts#radixScale]] [[src/apps/AiChat/AiChat.tsx#userBubbleClass]] [[src/apps/AiChat/AiChat.tsx#composerShellClass]]
- **Circular buttons:** Button has no `shape` prop, but accepts a custom class. Compose `radius.circle` (100% radius) with equal width and height. The chat already applies `radius.circle` and removes the default shadow; keep that work rather than reintroducing it. Button's CSS border is already none; the usual raised edge is a shadow. [[src/components/Button.tsx#ButtonProps]] [[src/components/Button.tsx#buttonBaseClass]] [[src/tokens/radius.ts#radius]] [[src/apps/AiChat/AiChat.tsx#sendButtonClass]]

The current send fill is gray step 3, which equals the composer surface in dark mode. The study uses a primary circular Button (`variant="primary"`, `radius.circle`, no resting shadow) that stays in the accent fill at `opacity: 0.8` when empty instead of switching to Maui's gray `disabledRaised` style. Preserve the keyboard focus ring; “borderless” does not mean unfocusable.

## Review the proposal

- [Send control and keys](01-control-and-keys.md) covers the circular control, Enter to send, Shift+Enter for a newline, and safe keyboard boundaries.
- [Sending motion](02-sending-motion.md) specifies compression, text fade, aligned launch, curved flight, and the final handoff.
- [Acceptance checks](03-acceptance.md) separates the study's verified behavior from production work still required.

The first usable implementation should add the key behavior and preserve the send control's circle. Add motion second, without changing message acceptance, mock streaming, or the rest of the editor's callers.

```tsx [Proposed send contract]
function acceptSend(draft: string) {
  if (!draft.trim() || streaming || sending) return;
  const outgoing = snapshotDraftAndGeometry();
  appendMessageOnce(outgoing); // Message state must not depend on animation completion.
  animateVisualTransfer(outgoing); // Skip movement for reduced motion.
}
```

The compression gesture is tuned to 2% (`1 → 0.98`), not growth. Timing and curvature are tuning proposals. No new shared Button shape API, backend, or global animation framework is proposed.
