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
  shadows?: boolean;
  custom?: boolean;
};

export const RADIUS_MAX = 24;
export const SCALE_MIN = 0.85;
export const SCALE_MAX = 1.25;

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
  return {
    id,
    name,
    dark: r.dark === true,
    colors: Object.fromEntries(COLOR_KEYS.map((k) => [k, (withAccent[k] as string).toLowerCase()])) as Record<ColorKey, string>,
    font: cleanFont(r.font),
    radius: num(r.radius, 0, RADIUS_MAX),
    scale: num(r.scale, SCALE_MIN, SCALE_MAX),
    shadows: r.shadows === true,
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
  delete d.dataset.theme;
  delete d.dataset.radius;
  delete d.dataset.shadows;
  d.classList.toggle("dark", !!(t && t.dark));
  if (!t) return;
  d.dataset.theme = t.id;
  const colors = t.colors as Record<string, string>;
  for (const k in colors) if (/^#[0-9a-f]{6}$/i.test(colors[k]!)) d.style.setProperty("--wm-" + k, colors[k]!);
  if (typeof t.font === "string" && t.font.length <= 160) d.style.setProperty("--wm-font", t.font);
  if (typeof t.radius === "number" && t.radius > 0) {
    d.dataset.radius = "";
    d.style.setProperty("--wm-radius", Math.min(t.radius, 24) + "px");
  }
  if (typeof t.scale === "number" && t.scale !== 1) d.style.setProperty("--wm-scale", String(Math.min(1.25, Math.max(0.85, t.scale))));
  if (t.shadows) d.dataset.shadows = "";
}

export const PREFS_BOOT_SCRIPT = `try{var s=localStorage,p=s.getItem("webmail-theme"),a=null,x=${JSON.stringify(SYSTEM_DARK)};if(p==="system"){if(x&&matchMedia("(prefers-color-scheme: dark)").matches)a=x}else if(p&&p!=="light"){a=JSON.parse(s.getItem("webmail-theme-applied")||"null")}(${applyTheme.toString()})(document.documentElement,a);if(s.getItem("webmail-anim")==="off")document.documentElement.classList.add("no-anim")}catch(e){}`;
