# Send control and keys

## A visible primary circle

Keep the existing ArrowUp icon-only Button with its accessible name “Send,” switched to `variant="primary"`. Use the shared control height (`28px`) for both dimensions and `radius.circle`, so the circle stays round at default and large scales. Remove resting elevation (`boxShadow: "none"`) without removing focus feedback. When the draft is empty or sending, keep the primary accent fill and white arrow at `opacity: 0.8` rather than Maui's default gray `disabledRaised` fill. [[src/tokens/sizing.ts#controlSize]] [[src/tokens/focusRing.ts#focusRing]]

## Oval-to-stacked composer and message spacing

The composer keeps `shadow.subtle`, accent caret (`colors.accent[9]`), `padding: 12px`, `minHeight: 36px`, and `borderRadius: 18px`. The `28px` Send button is positioned at `position: absolute; right: 4px; bottom: 4px` (concentric with `18px`: `4 + 14 = 18`), so it stays stuck to the bottom-right corner with zero movement across height transitions. Both composer paragraphs and TipTap's `::before` placeholder use `text-box: trim-both cap alphabetic` (switching `::before` from `float: left` to `position: absolute` so it inherits trimming without a float offset). On a single line, `editorWrap` reserves `32px` of right padding for Send; once a draft wraps or adds a newline, merged `useStyles(base, stacked)` switches composer padding to `12px 12px 44px 12px` and clears `editorWrap`'s right padding so text flows full width directly above Send while composer height animates (`200 ms`).

Messages share the same `12px` equal padding, `18px` corner radius (stadium oval on a single trimmed line), and `text-box: trim-both cap alphabetic`, spaced `10px` apart with the retracting SVG tail (`right: 2px`) on the last user message in each run.

## Full-app empty conversation

Remove the outer frame border, HTML `<title>`, and preview-settings chrome so the conversation fills the viewport (`100dvh`) in a centered column. Start with no messages, no draft, and no title/description copy—only a static faded engineer's blueprint of an isometric rocket (`opacity: 0.5` dark / `0.44` light, subtle drafting grid, centerline axis, and five 3D-anchored callout boxes with unreadable micro-scribbles). Hide the empty state synchronously when the first send begins so the landing measurement matches final layout. Clicking anywhere on the composer outside the Send button focuses the editor at the nearest caret coordinate (`posAtCoords`), giving the editor full-composer hit slop.

Assistant replies stream through `@pierre/words` (`animated={{ animation: "fadeIn", duration: 180 }}`) with `@pierre/highlights` (`pierre-dark` / `pierre-light`), fading each arriving chunk smoothly while honoring `prefers-reduced-motion`.

:::gallery side-by-side
![Proposed dark empty state](media/control/empty-dark.png)
![Proposed light empty state](media/control/empty-light.png)
![Proposed narrow empty state](media/control/empty-narrow.png)
:::

These study captures show rounded accent bubbles with white text in the dark and light sent states, plus a narrow multiline conversation. They are not screenshots of changes applied to the site.

:::gallery side-by-side
![Proposed dark sent state](media/control/dark.png)
![Proposed light sent state](media/control/light.png)
![Proposed narrow multiline state](media/control/narrow.png)
:::

## Phase goals

1. The person types a message and presses Enter. Exactly one message is accepted, the composer clears, and the normal mock reply starts.
2. The person presses Shift+Enter. A newline is inserted; no message is accepted.
3. Clicking Send follows the same acceptance and animation path as Enter. Blank or whitespace-only drafts and sends during streaming remain blocked.
4. IME composition Enter confirms a candidate rather than sending. Held Enter does not queue repeated messages. Keep existing Cmd/Ctrl+Enter as a compatible send shortcut, but no longer require it.

Today `MarkdownEditor` submits only on Cmd/Ctrl+Enter. Scope the new behavior to this chat; editor consumers without chat-send semantics must retain normal editing. One small opt-in editor setting is preferable to changing all callers. When active, Enter sends even in a list or code block; Shift+Enter remains the documented newline escape. This is a proposed chat tradeoff, not a global rich-text-editor rule. [[src/components/MarkdownEditor.tsx#L56-L69]] [[src/apps/AiChat/AiChat.tsx#AiChat]]

```tsx [Proposed keyboard policy]
function onChatKeyDown(event: KeyboardEvent): boolean {
  if (event.key !== "Enter" || event.isComposing) return false;
  if (event.shiftKey) return false; // Let the editor insert a newline.
  event.preventDefault();
  if (!event.repeat) acceptSend(draft);
  return true;
}
```

Keep focus in the composer after sending. Preserve current editing and sending restrictions while the mock reply streams. Hover fills snap instantly; only the send orchestration animates.
