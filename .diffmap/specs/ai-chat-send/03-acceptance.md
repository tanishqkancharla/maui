# Acceptance checks

## Before implementation

The site currently clears the editor and appends a user and assistant message immediately, without this transfer animation. It scrolls the feed on every message update. The new motion must coordinate with those existing behaviors, not replace the mock reply pipeline. [[src/apps/AiChat/AiChat.tsx#AiChat]]

## Required production checks

- Send a short draft by Enter and by clicking Send. Each accepts exactly one matching user message and starts one assistant response.
- Insert Shift+Enter between two distinct lines. Both lines arrive in the same message; Shift+Enter alone does not submit.
- Exercise blank drafts, held Enter, rapid click plus Enter, IME candidate confirmation, and attempts while streaming. No duplicate or unintended message is accepted.
- Check default and large-scale circle dimensions, enabled/disabled states, mouse hover, and keyboard focus in light and dark themes. The send control has no resting border or shadow but still has visible focus feedback.
- In slow playback, compare source and flight text origins at launch and flight and destination origins at landing, targeting at most 1 CSS pixel difference. Inspect multiline text, long words, lists, code, and markdown formatting for a mid-flight rewrap or jump.
- Confirm the bubble is fully contained by the compressed composer at launch and scales from 0.98 to 1 during flight. The placeholder starts at opacity zero after clearing and passes through intermediate opacity values while the composer is still recovering. Check rounded accent bubbles with white text in both themes.
- Exercise an overflowing feed, a scrolled-up reader, viewport resize during flight, a tall composer, and navigation/unmount. Each message remains accepted once and no decorative clone is left behind.
- With OS reduced motion enabled, submit without scale or travel. The accessible log announces the real message once, and keyboard focus remains available after the existing streaming restriction ends.

## Executed study checks

`product-doc validate .diffmap/specs/ai-chat-send/` reports `valid: true` across all four pages. Browser checks confirmed a dark composer surface of RGB 34, 34, 34 and an enabled Send control measuring 28×28 CSS pixels, with 100% radius, border 0, and no box shadow. Shift+Enter kept both distinct lines in the editor without adding a bubble; Enter then created exactly one multiline message, cleared the composer, and disabled Send for the empty draft. Light/dark and narrow-layout screenshots and a slow-motion pointer recording were inspected. These are study checks, not evidence that the website has changed.

With the study's reduced-motion toggle enabled, Enter accepted one additional message, left zero active animations and zero leftover landing placeholders, and returned focus to the editor. This checks the study's toggle path, not OS preference handling on real devices.

The refined study was sampled frame by frame through a slow send. At insertion the bubble was fully contained by the composer, its scale was 0.97, and its text origin differed by less than 0.02 CSS pixels in each axis. The real placeholder's sampled opacity progressed through 0, 0.29, 0.53, 0.74, 0.90, and 1 while composer scale recovered from 0.97 to 1. The bubble also scaled continuously toward 1. After landing, focus was back in the editor and no flight or landing elements remained. Computed bubble styles were 12px radius, white text, violet #6e56cf in dark mode, and teal #008573 in light mode.

After tightening the bottom space, browser checks confirmed 12px padding on all four sides, 12px radius, `text-box-trim: trim-both`, and `text-box-edge: cap alphabetic`. Matching composer trimming preserved the contained launch and text alignment within 0.02 CSS pixels. Inspected narrow multiline captures include descenders (`gyjpq`) and show no clipping or horizontal overflow.

The latest full-app study confirmed: borderless `100dvh` layout with no `<title>` or preview settings; simplified 21-solid `0.8`-opacity `anatomy` rocket empty state (still and assembled under `prefers-reduced-motion: reduce`); `40px` single-line oval composer with `shadow.subtle` (`rgba(255,255,255,0.08) 0 0 0 1px` plus dark drop shadows) and `text-box: trim-both cap alphabetic` on both `.tiptap > p` and `::before` placeholder (`14.9px` top/bottom, `14px` left); animated `200 ms` multiline expansion to stacked layout (full-width text above Send) and smooth post-send collapse back to `40px`; `10px` message gap; trimmed `10px 12px` accent bubbles (`30.2px` tall, `15px` radius, descenders `gyjpq` clean); primary circular Send disabled at `opacity: 0.8`; retracting bottom-right SVG tail on the last message; and hold-to-compress at `0.98` with contained launch (`textDelta` `−0.007px` x / `−0.012px` y).

## Prototype boundaries

The isolated prototype is a visual study built with real Maui Button and MarkdownEditor components, not the real AiChat send pipeline. It demonstrates plain Enter, Shift+Enter, circular styling, the compression/fade/lift sequence, and a reduced-motion path. It does not implement assistant streaming, robust cancellation, a rich-text snapshot, or a production scroll policy. Its temporary landing element is illustrative rather than a model for durable React message state.

The productdoc is the requested deliverable. Website source, package dependencies, and editor defaults are unchanged. Implementation requires approval of this proposal first; no commit, push, or deployment is part of this work.
