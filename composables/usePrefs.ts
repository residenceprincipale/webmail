import { BUILTIN_THEMES, COLOR_KEYS, parseTheme, type ThemeDef } from "~/lib/themes";

let wired = false;
let audio: AudioContext | null = null;

const store = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string): void { try { localStorage.setItem(k, v); } catch { return; } },
};

function loadCustom(): ThemeDef[] {
  try {
    const raw = JSON.parse(store.get("webmail-custom-themes") ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((t) => {
      const id = typeof t?.id === "string" && /^custom-[a-z0-9]+$/.test(t.id) ? t.id : null;
      const parsed = id ? parseTheme(id, t) : null;
      return parsed ? [{ ...parsed, custom: true }] : [];
    });
  } catch {
    return [];
  }
}

export function usePrefs() {
  const theme = useState<string>("wm-theme", () => "light");
  const customThemes = useState<ThemeDef[]>("wm-custom-themes", () => []);
  const preview = useState<ThemeDef | null>("wm-theme-preview", () => null);
  const systemDark = useState<boolean>("wm-system-dark", () => false);
  const sounds = useState<boolean>("wm-sounds", () => true);
  const animations = useState<boolean>("wm-anim", () => true);
  const notify = useState<boolean>("wm-notify", () => false);

  const themes = computed(() => [...BUILTIN_THEMES, ...customThemes.value]);
  const resolved = computed<ThemeDef | null>(() => {
    if (preview.value) return preview.value;
    if (theme.value === "system") return systemDark.value ? (themes.value.find((t) => t.id === "dark") ?? null) : null;
    return themes.value.find((t) => t.id === theme.value) ?? null;
  });
  const dark = computed({
    get: () => resolved.value?.dark ?? false,
    set: (v: boolean) => { theme.value = v ? "dark" : "light"; },
  });

  if (import.meta.client && !wired) {
    wired = true;
    customThemes.value = loadCustom();
    theme.value = store.get("webmail-theme") ?? "light";
    sounds.value = store.get("webmail-sounds") !== "off";
    animations.value = store.get("webmail-anim") !== "off";
    notify.value = store.get("webmail-notify") === "on" && "Notification" in window && Notification.permission === "granted";

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    systemDark.value = mq.matches;
    mq.addEventListener("change", (e) => { systemDark.value = e.matches; });

    watch(theme, (v) => store.set("webmail-theme", v));
    watch(customThemes, (v) => store.set("webmail-custom-themes", JSON.stringify(v)), { deep: true });
    watch(
      resolved,
      (v) => {
        const root = document.documentElement;
        for (const k of COLOR_KEYS) root.style.removeProperty(`--wm-${k}`);
        root.style.removeProperty("--wm-font");
        if (v) {
          root.dataset.theme = v.id;
          for (const k of COLOR_KEYS) root.style.setProperty(`--wm-${k}`, v.colors[k]);
          if (v.font) root.style.setProperty("--wm-font", v.font);
        } else {
          delete root.dataset.theme;
        }
        root.classList.toggle("dark", v?.dark ?? false);
        if (!preview.value) store.set("webmail-theme-applied", JSON.stringify(v));
      },
      { immediate: true, deep: true },
    );
    watch(sounds, (v) => store.set("webmail-sounds", v ? "on" : "off"));
    watch(
      animations,
      (v) => {
        document.documentElement.classList.toggle("no-anim", !v);
        store.set("webmail-anim", v ? "on" : "off");
      },
      { immediate: true },
    );
    watch(notify, (v) => store.set("webmail-notify", v ? "on" : "off"));
  }

  function saveCustomTheme(t: ThemeDef) {
    const next = { ...t, custom: true };
    const i = customThemes.value.findIndex((x) => x.id === t.id);
    customThemes.value = i >= 0
      ? customThemes.value.map((x) => (x.id === t.id ? next : x))
      : [...customThemes.value, next];
    theme.value = t.id;
  }

  function deleteCustomTheme(id: string) {
    customThemes.value = customThemes.value.filter((t) => t.id !== id);
    if (theme.value === id) theme.value = "light";
  }

  function playSound(kind: "mail" | "sent") {
    if (!import.meta.client || !sounds.value) return;
    try {
      audio ??= new AudioContext();
      const notes = kind === "mail" ? [660, 880] : [520];
      notes.forEach((freq, i) => {
        const at = audio!.currentTime + i * 0.12;
        const osc = audio!.createOscillator();
        const gain = audio!.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.15, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);
        osc.connect(gain).connect(audio!.destination);
        osc.start(at);
        osc.stop(at + 0.3);
      });
    } catch {
      return;
    }
  }

  return { theme, themes, resolved, preview, dark, sounds, animations, notify, playSound, saveCustomTheme, deleteCustomTheme };
}
