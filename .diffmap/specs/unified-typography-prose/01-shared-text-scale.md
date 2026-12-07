# Shared text scale

Maui now exposes one typography scale (`2xs` through `3xl`) in [[src/tokens/text.ts#textSizes]] so application UI and long-form reading share identical font sizes, line heights, and `0` letter-spacing.

Toggle between **Desktop (medium)** and **Touch (large)** below to inspect the live rendered `2xs`–`3xl` scale, including the updated `lg` line height (`26px` / `32px`) and new `2xl` and `3xl` steps:

```preview [Live 2xs–3xl text scale]
typography-text-scale--full-scale
```

## Scale tokens

| Step | Desktop (font / line) | Large scale (font / line) | Change |
| --- | --- | --- | --- |
| `2xs` | `10px / 14px` | `12px / 18px` | Unchanged |
| `xs` | `12px / 18px` | `15px / 22px` | Unchanged |
| `sm` | `13px / 20px` | `16px / 24px` | Unchanged |
| `md` | `14px / 22px` | `17px / 26px` | Unchanged |
| `lg` | `16px / 26px` | `20px / 32px` | Line height `+2px` (`+2px` large) |
| `xl` | `22px / 30px` | `28px / 36px` | Unchanged |
| `2xl` | `30px / 36px` | `36px / 43px` | Added (was `prose("sm").h1`) |
| `3xl` | `48px / 48px` | `58px / 58px` | Added (was `prose("lg").h1`) |

## Keeping icons and avatars bounded

Because `IconSize` and `Avatar` previously aliased `TextSize`, adding `2xl` and `3xl` would have forced unused icon and avatar entries. Both now declare their own `2xs`–`xl` union in [[src/tokens/sizing.ts#IconSize]] and [[src/components/Avatar.tsx#AvatarSize]], exported from [[src/maui.ts]].

```ts {1,5-6} [Token and component size types]
import { text, Avatar, Icons, type TextSize, type AvatarSize, type IconSize } from "@tanishqkancharla/maui"

const displayTitle = text({ size: "3xl", fontWeight: 700, color: "highContrast" })
const editorialBody = text({ size: "lg", fontWeight: 400, color: "highContrast" }) // 16px / 26px
const avatarSize: AvatarSize = "xl" // stays bounded to 2xs–xl
const iconSize: IconSize = "xl"     // stays bounded to 2xs–xl
// [!note L1] TextSize now covers 2xs–3xl while AvatarSize and IconSize stay 2xs–xl.
// [!note L5-L6] Prevents display heading sizes from leaking into icon boxes and avatar circles.
```
