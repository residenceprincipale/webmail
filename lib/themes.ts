import type { Locale } from "./i18n";

export const COLOR_KEYS = ["bg", "fg", "accent", "surface", "surface-2", "line", "line-strong", "muted", "soft", "hover"] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];

export type ThemeDef = {
  id: string;
  name: string | Partial<Record<Locale, string>>;
  dark: boolean;
  colors: Record<ColorKey, string>;
  font?: string;
  radius?: number;
  scale?: number;
  shadows?: boolean | "hard";
  border?: number;
  gloss?: boolean;
  bar?: [string, string];
  sidebar?: [string, string];
  compose?: [string, string];
  selection?: string;
  frame?: string;
  motion?: Motion;
  speed?: number;
  custom?: boolean;
};

export const MOTIONS = ["subtle", "smooth", "bouncy", "playful"] as const;
export type Motion = (typeof MOTIONS)[number];

export const GRADIENT_KEYS = ["bar", "sidebar", "compose"] as const;
export const SOLID_KEYS = ["selection", "frame"] as const;

export const RADIUS_MAX = 24;
export const SCALE_MIN = 0.85;
export const SCALE_MAX = 1.25;
export const BORDER_MAX = 3;
export const SPEED_MIN = 0.5;
export const SPEED_MAX = 2;

function num(v: unknown, min: number, max: number): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined;
}

export const DEFAULT_FONT = "Georgia, serif";
export const FONT_PRESETS = [
  { key: "fontGeorgia", value: DEFAULT_FONT },
  { key: "fontSerif", value: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, serif" },
  { key: "fontSans", value: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif" },
  { key: "fontRounded", value: "ui-rounded, \"SF Pro Rounded\", \"Hiragino Maru Gothic ProN\", \"Arial Rounded MT Bold\", Nunito, sans-serif" },
  { key: "fontMono", value: "ui-monospace, \"SF Mono\", Menlo, Consolas, monospace" },
] as const;

const FONT_RE = /^[\p{L}\p{N} ,'"-]{1,160}$/u;

export function cleanFont(v: unknown): string | undefined {
  return typeof v === "string" && FONT_RE.test(v.trim()) ? v.trim() : undefined;
}

export const LIGHT_COLORS: Record<ColorKey, string> = {
  bg: "#ffffff",
  fg: "#000000",
  accent: "#000000",
  surface: "#f5f5f5",
  "surface-2": "#e5e5e5",
  line: "#e5e5e5",
  "line-strong": "#d4d4d4",
  muted: "#404040",
  soft: "#d4d4d4",
  hover: "#f5f5f5",
};

const HEX = /^#[0-9a-f]{6}$/i;

function hex(v: unknown): string | undefined {
  return typeof v === "string" && HEX.test(v) ? v.toLowerCase() : undefined;
}

function pair(v: unknown): [string, string] | undefined {
  if (!Array.isArray(v) || v.length !== 2) return undefined;
  const a = hex(v[0]);
  const b = hex(v[1]);
  return a && b ? [a, b] : undefined;
}

export function parseTheme(id: string, raw: unknown): ThemeDef | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const colors = r.colors as Record<string, unknown> | undefined;
  if (!colors) return null;
  const withAccent: Record<string, unknown> = { accent: colors.fg, ...colors };
  if (!COLOR_KEYS.every((k) => typeof withAccent[k] === "string" && HEX.test(withAccent[k] as string))) return null;
  const name =
    typeof r.name === "string"
      ? r.name.slice(0, 40)
      : r.name && typeof r.name === "object"
        ? Object.fromEntries(
            Object.entries(r.name as Record<string, unknown>)
              .filter(([k, v]) => (k === "fr" || k === "en") && typeof v === "string")
              .map(([k, v]) => [k, (v as string).slice(0, 40)]),
          )
        : id;
  const border = num(r.border, 1, BORDER_MAX);
  return {
    id,
    name,
    dark: r.dark === true,
    colors: Object.fromEntries(COLOR_KEYS.map((k) => [k, (withAccent[k] as string).toLowerCase()])) as Record<ColorKey, string>,
    font: cleanFont(r.font),
    radius: num(r.radius, 0, RADIUS_MAX),
    scale: num(r.scale, SCALE_MIN, SCALE_MAX),
    shadows: r.shadows === "hard" ? "hard" : r.shadows === true,
    border: border && Math.round(border),
    gloss: r.gloss === true,
    bar: pair(r.bar),
    sidebar: pair(r.sidebar),
    compose: pair(r.compose),
    selection: hex(r.selection),
    frame: hex(r.frame),
    motion: MOTIONS.find((m) => m === r.motion),
    speed: num(r.speed, SPEED_MIN, SPEED_MAX),
  };
}

export function themeName(theme: ThemeDef, locale: Locale): string {
  if (typeof theme.name === "string") return theme.name || theme.id;
  return theme.name[locale] ?? theme.name.en ?? theme.name.fr ?? theme.id;
}

const files = import.meta.glob("../themes/*.json", { eager: true, import: "default" });

export const BUILTIN_THEMES: ThemeDef[] = Object.entries(files)
  .map(([path, raw]) => parseTheme(path.split("/").pop()!.replace(/\.json$/, ""), raw))
  .filter((t): t is ThemeDef => t !== null)
  .sort((a, b) => Number(a.dark) - Number(b.dark) || a.id.localeCompare(b.id));

const SYSTEM_DARK = BUILTIN_THEMES.find((t) => t.id === "dark") ?? null;

export function applyTheme(d: HTMLElement, t: ThemeDef | null): void {
  for (const p of Array.from(d.style)) if (p.indexOf("--wm-") === 0) d.style.removeProperty(p);
  for (const k of ["theme", "radius", "shadows", "border", "gloss", "bar", "sidebar", "compose", "selection", "frame", "accent-light", "motion"]) d.removeAttribute("data-" + k);
  d.classList.toggle("dark", !!(t && t.dark));
  if (!t) return;
  const H = /^#[0-9a-f]{6}$/i;
  const lum = (h: string) => {
    const n = parseInt(h.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };
  const ink = (l: number) => (l > 0.6 ? "#000000" : "#ffffff");
  const set = (k: string, v: string) => d.style.setProperty("--wm-" + k, v);
  d.dataset.theme = t.id;
  const colors = t.colors as Record<string, string>;
  for (const k in colors) if (H.test(colors[k]!)) set(k, colors[k]!);
  if (H.test(colors.accent!) && H.test(colors.bg!) && Math.abs(lum(colors.accent!) - lum(colors.bg!)) < 0.35) {
    d.dataset.accentLight = "";
    set("on-accent", "var(--wm-fg)");
  } else set("on-accent", "var(--wm-bg)");
  if (typeof t.font === "string" && t.font.length <= 160) set("font", t.font);
  if (typeof t.radius === "number" && t.radius > 0) {
    d.dataset.radius = "";
    set("radius", Math.min(t.radius, 24) + "px");
  }
  if (typeof t.scale === "number" && t.scale !== 1) set("scale", String(Math.min(1.25, Math.max(0.85, t.scale))));
  if (t.shadows) d.dataset.shadows = t.shadows === "hard" ? "hard" : "";
  if (typeof t.border === "number" && t.border > 1) {
    d.dataset.border = "";
    set("border", Math.min(t.border, 3) + "px");
  }
  if (t.gloss) d.dataset.gloss = "";
  if (t.motion === "subtle" || t.motion === "bouncy" || t.motion === "playful") d.dataset.motion = t.motion;
  if (typeof t.speed === "number" && t.speed !== 1) set("speed", String(Math.min(2, Math.max(0.5, t.speed))));
  for (const k of ["bar", "sidebar", "compose"] as const) {
    const g = t[k];
    if (!Array.isArray(g) || !H.test(g[0]) || !H.test(g[1])) continue;
    d.dataset[k] = "";
    set(k, `linear-gradient(${g[0]}, ${g[1]})`);
    set(k + "-end", g[1]);
    set(k + "-fg", ink((lum(g[0]) + lum(g[1])) / 2));
  }
  for (const k of ["selection", "frame"] as const) {
    const c = t[k];
    if (typeof c !== "string" || !H.test(c)) continue;
    d.dataset[k] = "";
    set(k, c);
    set(k + "-fg", ink(lum(c)));
  }
}

export const PREFS_BOOT_SCRIPT = `try{var s=localStorage,p=s.getItem("webmail-theme"),a=null,x=${JSON.stringify(SYSTEM_DARK)};if(p==="system"){if(x&&matchMedia("(prefers-color-scheme: dark)").matches)a=x}else if(p&&p!=="light"){a=JSON.parse(s.getItem("webmail-theme-applied")||"null")}(${applyTheme.toString()})(document.documentElement,a);if(s.getItem("webmail-anim")==="off")document.documentElement.classList.add("no-anim")}catch(e){}`;
