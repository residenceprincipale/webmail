# Themes

Every `*.json` file in this folder is a theme. It shows up in the theme
picker (account menu > Theme) after a rebuild. The file name is the theme id.

```json
{
  "name": { "en": "Dark", "fr": "Sombre" },
  "dark": true,
  "font": "system-ui, sans-serif",
  "radius": 8,
  "scale": 1,
  "shadows": false,
  "colors": {
    "bg": "#000000",
    "fg": "#ffffff",
    "accent": "#ffffff",
    "surface": "#111111",
    "surface-2": "#1c1c1c",
    "line": "#2e2e2e",
    "line-strong": "#404040",
    "muted": "#a3a3a3",
    "soft": "#d4d4d4",
    "hover": "#262626"
  }
}
```

- `name`: a string, or one string per locale (`en`, `fr`).
- `dark`: `true` for dark palettes (native form controls, image inversion).
- `font`: optional CSS font stack (letters, digits, spaces, commas, quotes,
  hyphens). Only fonts installed on the reader's machine render: the CSP
  blocks remote web fonts. Defaults to Georgia.
- `radius`: optional corner radius in px, 0 to 24. Default 0 (square).
- `scale`: optional interface size, 0.85 to 1.25. Default 1.
- `shadows`: optional, `true` adds soft shadows under menus and windows,
  `"hard"` adds a solid offset shadow in the text color.
- `motion`: optional animation style: `"subtle"`, `"smooth"` (default),
  `"bouncy"` or `"playful"`.
- `speed`: optional animation speed, 0.5 to 2. Default 1.
- `border`: optional border width in px, 1 to 3. Above 1, primary buttons
  also get an outline.
- `gloss`: optional, `true` adds a glossy highlight on primary buttons.
- `bar`, `sidebar`, `compose`: optional `["#top", "#bottom"]` gradients for
  the top bar and compose title bar, the folder sidebar, and the "New message"
  button. Text color is picked automatically (black or white).
- `selection`: optional color for the open message, menu hover and selected
  text.
- `frame`: optional color for a 3px frame around dialogs and the compose window.
- `colors`: `#rrggbb` only. `accent` is optional and falls back to `fg`;
  every other key is required. Files with a missing or invalid color are
  skipped.

| Key | Used for |
|-----|----------|
| `bg` | Page background, text on primary buttons |
| `fg` | Main text |
| `accent` | Primary buttons, selected folder, checked boxes, stars. A light accent close to `bg` gets `fg` text |
| `surface` | Light panels |
| `surface-2` | Stronger panels |
| `line` | Subtle borders |
| `line-strong` | Default borders and dividers |
| `muted` | Secondary text, primary button hover |
| `soft` | Faint icons, editor toolbar icons |
| `hover` | Row and menu hover |

The quickest way to make one: account menu > Theme > Create a theme, tune
the colors with live preview, then Export. Drop the downloaded file here and
open a pull request.
