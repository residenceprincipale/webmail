# Penpot bridge — file TOOLS, board "Webmail DS"

Source of truth for styles stays in code (`pages/design.vue`,
`components/mail-ui.ts`, `assets/css/main.css`). Penpot mirrors it as
editable library components. Sync is manual: edit code, then update the
matching Penpot component (or vice versa, then backport to code).
Everything in Penpot is English.

## Foundations

- Library colors: Black #000000, Text gray #404040, Border gray #D4D4D4,
  Background gray #F5F5F5, White #FFFFFF.
- Token set "Webmail": 5 color tokens (black, text-gray, border-gray,
  background-gray, white) + 5 typography tokens (heading-28,
  message-title-22, body-14, caption-12, button-14-medium, all Georgia).
- Library typographies: Heading/28, Message title/22, Body/14,
  Caption/12, Button/14-medium — all Georgia (matches
  `font-family: Georgia, serif`).
- Board "Webmail DS": 7 sections, each labelled `S - <name>` with a
  `Bridge: <code source>` note, content in `C - <name>`.

## Components (library path `Webmail/...`)

| Penpot | Code source |
|---|---|
| Button (variants Kind: Primary/Secondary/Ghost × Disabled: false/true × IconLeft: none/Clock/Reply × IconRight: none/Close) | design.vue Buttons, `px-5 py-2 text-sm`, disabled `opacity-60` |
| Button icon demos: Secondary + Clock left, Ghost + Reply left / Close right | Secondary button with ClockIcon in design.vue |
| IconButton/Archive/Delete/Reply/Close | IconBtn (rounded-full p-2) |
| Field/Text, Field/Password (eye toggle), Field/Search (magnifier) | design.vue Fields; PasswordField; RecipientInput |
| Checkbox/Empty, Checkbox/Checked, Checkbox/Indeterminate | `.wm-check` 16px in main.css, CheckboxAll |
| Icon/Icon (variants Name: 20 icons, switchable) | `svg()` paths in mail-ui.ts, 18px stroke 2 linecap square |
| Badge/Badge (instances 3, 12, 128) | Badge, 11px tabular-nums, square |
| Avatar/Avatar (instances A, B) | Avatar, black circle, white initial |

Removed (no code counterpart worth mirroring): Mailbox/BoxIcon kinds,
Card/Menu + Card/Toast, Message/Info-error.

## Notes

- Variant container for Button lives off-canvas (x=-2000); row
  `C - Buttons` holds plain instances.
- Component main instances live off-canvas (x=-2000), hidden from export.
- Icons are imported via `createShapeFromSvg` with the exact `d` paths
  from mail-ui.ts; stroke/fill match `s` defaults (none/2/square/miter),
  Star filled black fill stroke 1.
- Dark-mode remaps in main.css (`html.dark ...`) have no Penpot mirror;
  light theme only.
