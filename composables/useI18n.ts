import { STRINGS, type Locale, type TKey } from "~/lib/i18n";

let wired = false;

export function useI18n() {
  const locale = useState<Locale>("wm-locale", () => "en");

  if (import.meta.client && !wired) {
    wired = true;
    effectScope(true).run(() => {
      let saved: string | null;
      try { saved = localStorage.getItem("webmail-locale"); } catch { saved = null; }
      if (saved === "fr" || saved === "en") locale.value = saved;
      watch(locale, (v) => { try { localStorage.setItem("webmail-locale", v); } catch { return; } });
    });
  }

  const t = (key: TKey): string => STRINGS[locale.value][key];
  const dateLocale = computed(() => (locale.value === "fr" ? "fr-FR" : "en-US"));
  return { t, locale, dateLocale };
}
