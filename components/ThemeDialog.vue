<template>
  <div class="wm-fade fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" @keydown.esc="close">
    <div role="dialog" aria-modal="true" :aria-label="t('theme')" class="wm-pop wm-window max-h-[85dvh] w-full max-w-[560px] overflow-y-auto bg-white p-5 sm:p-6">
      <template v-if="!draft">
        <h2 class="mb-4 text-lg font-medium">{{ t("theme") }}</h2>
        <div role="radiogroup" :aria-label="t('theme')" class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            v-for="opt in options"
            :key="opt.id"
            role="radio"
            :aria-checked="theme === opt.id"
            :class="`cursor-pointer border p-1.5 text-left ${theme === opt.id ? 'border-black outline outline-2 outline-black' : 'border-neutral-300 hover:bg-neutral-100'}`"
            @click="theme = opt.id"
          >
            <span class="flex h-12 overflow-hidden border border-neutral-300">
              <span
                v-for="(c, i) in opt.swatches"
                :key="i"
                class="flex flex-1 items-center justify-center gap-1 text-sm"
                :style="{ background: c.bg, color: c.fg, fontFamily: opt.font, borderRadius: opt.radius ? `${opt.radius}px` : undefined }"
              >
                Aa
                <span class="h-3 w-3" :style="{ background: c.accent }" />
                <span class="h-3 w-3" :style="{ background: c.muted }" />
              </span>
            </span>
            <span class="mt-1.5 block truncate px-0.5 text-sm" :style="{ fontFamily: opt.font }">{{ opt.label }}</span>
          </button>
        </div>

        <template v-if="customs.length">
          <h3 class="mb-2 mt-5 text-xs text-neutral-700">{{ t("myThemes") }}</h3>
          <ul class="divide-y divide-neutral-300 border border-neutral-300">
            <li v-for="c in customs" :key="c.id" class="flex items-center gap-2 px-3 py-2 text-sm">
              <span class="h-4 w-4 shrink-0 border border-neutral-300" :style="{ background: c.colors.bg }" />
              <span class="flex-1 truncate">{{ themeName(c, locale) }}</span>
              <button class="cursor-pointer px-2 py-1 hover:bg-neutral-100" @click="edit(c)">{{ t("editTheme") }}</button>
              <button class="cursor-pointer px-2 py-1 hover:bg-neutral-100" @click="exportTheme(c)">{{ t("exportTheme") }}</button>
              <button :aria-label="t('deleteTheme')" :title="t('deleteTheme')" class="flex cursor-pointer p-1 hover:bg-neutral-100" @click="deleteCustomTheme(c.id)">
                <TrashIcon />
              </button>
            </li>
          </ul>
        </template>

        <p v-if="error" role="alert" class="mt-3 border border-neutral-300 px-3 py-2 text-xs">{{ error }}</p>
        <p class="mt-4 text-xs text-neutral-700">{{ t("themeHelp") }}</p>
        <div class="mt-4 flex flex-wrap justify-end gap-2">
          <label class="cursor-pointer px-3 py-2 text-sm hover:bg-neutral-100">
            {{ t("importTheme") }}
            <input type="file" accept="application/json,.json" class="sr-only" @change="importTheme">
          </label>
          <button class="cursor-pointer border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-100" @click="create">
            {{ t("createTheme") }}
          </button>
          <button class="cursor-pointer bg-black px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700" @click="close">
            {{ t("close") }}
          </button>
        </div>
      </template>

      <form v-else class="flex flex-col gap-3" @submit.prevent="save">
        <h2 class="text-lg font-medium">{{ isNew ? t("createTheme") : t("editTheme") }}</h2>
        <label class="text-xs text-neutral-700">
          {{ t("themeNameL") }}
          <input
            v-model="draftName"
            required
            maxlength="40"
            class="mt-1 w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black"
          >
        </label>
        <label class="flex cursor-pointer items-center gap-2 text-sm">
          <input v-model="draft.dark" type="checkbox" class="wm-check cursor-pointer">
          {{ t("darkThemeL") }}
        </label>
        <label class="text-xs text-neutral-700">
          {{ t("fontL") }}
          <select
            v-model="fontChoice"
            class="mt-1 w-full cursor-pointer border border-neutral-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          >
            <option v-for="f in FONT_PRESETS" :key="f.key" :value="f.value" :style="{ fontFamily: f.value }">{{ t(f.key) }}</option>
            <option value="">{{ t("fontCustom") }}</option>
          </select>
        </label>
        <input
          v-if="fontChoice === ''"
          v-model="fontCustom"
          :aria-label="t('fontCustom')"
          :placeholder="t('fontCustomPh')"
          maxlength="160"
          class="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black"
        >
        <h3 class="mt-2 text-xs text-neutral-700">{{ t("styleL") }}</h3>
        <label class="flex items-center gap-3 text-sm">
          <span class="w-40 shrink-0">{{ t("radiusL") }}</span>
          <input v-model.number="draft.radius" type="range" min="0" :max="RADIUS_MAX" step="1" class="flex-1 cursor-pointer" :style="{ accentColor: 'var(--wm-accent, #000000)' }">
          <span class="w-12 text-right text-xs text-neutral-700" style="font-variant-numeric: tabular-nums">{{ draft.radius ?? 0 }}px</span>
        </label>
        <label class="flex items-center gap-3 text-sm">
          <span class="w-40 shrink-0">{{ t("scaleL") }}</span>
          <input v-model.number="draft.scale" type="range" :min="SCALE_MIN" :max="SCALE_MAX" step="0.05" class="flex-1 cursor-pointer" :style="{ accentColor: 'var(--wm-accent, #000000)' }">
          <span class="w-12 text-right text-xs text-neutral-700" style="font-variant-numeric: tabular-nums">{{ Math.round((draft.scale ?? 1) * 100) }}%</span>
        </label>
        <label class="flex items-center gap-3 text-sm">
          <span class="w-40 shrink-0">{{ t("shadowsL") }}</span>
          <select v-model="draft.shadows" class="flex-1 cursor-pointer border border-neutral-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black">
            <option :value="false">{{ t("shadowNone") }}</option>
            <option :value="true">{{ t("shadowSoft") }}</option>
            <option value="hard">{{ t("shadowHard") }}</option>
          </select>
        </label>
        <label class="flex items-center gap-3 text-sm">
          <span class="w-40 shrink-0">{{ t("motionL") }}</span>
          <select v-model="draft.motion" class="flex-1 cursor-pointer border border-neutral-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black" @change="replay++">
            <option v-for="m in MOTIONS" :key="m" :value="m">{{ t(MOTION_LABELS[m]) }}</option>
          </select>
          <button type="button" class="cursor-pointer border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-100" @click="replay++">
            {{ t("motionTry") }}
          </button>
        </label>
        <label class="flex items-center gap-3 text-sm">
          <span class="w-40 shrink-0">{{ t("speedL") }}</span>
          <input v-model.number="draft.speed" type="range" :min="SPEED_MIN" :max="SPEED_MAX" step="0.1" class="flex-1 cursor-pointer" :style="{ accentColor: 'var(--wm-accent, #000000)' }" @change="replay++">
          <span class="w-12 text-right text-xs text-neutral-700" style="font-variant-numeric: tabular-nums">{{ Math.round((draft.speed ?? 1) * 100) }}%</span>
        </label>
        <ul v-if="replay" :key="replay" aria-hidden="true" class="wm-fade flex gap-2">
          <li v-for="i in 4" :key="i" :style="{ '--i': i * 2 }" class="h-6 flex-1 rounded bg-neutral-100" />
          <li class="wm-pop h-6 w-16 rounded bg-black" />
        </ul>
        <h3 class="mt-2 text-xs text-neutral-700">{{ t("colorsL") }}</h3>
        <div class="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
          <label v-for="k in COLOR_KEYS" :key="k" class="flex items-center gap-2 text-sm">
            <input v-model="draft.colors[k]" type="color" class="h-8 w-10 shrink-0 cursor-pointer border border-neutral-300 bg-transparent p-0.5">
            <span class="flex-1 truncate">{{ t(COLOR_LABELS[k]) }}</span>
            <span class="text-xs text-neutral-700" style="font-variant-numeric: tabular-nums">{{ draft.colors[k] }}</span>
          </label>
        </div>
        <details :open="advancedOpen" class="mt-2 border border-neutral-300">
          <summary class="cursor-pointer px-3 py-2 text-sm">{{ t("advancedL") }}</summary>
          <div class="flex flex-col gap-3 border-t border-neutral-300 px-3 py-3">
            <label class="flex items-center gap-3 text-sm">
              <span class="w-40 shrink-0">{{ t("borderL") }}</span>
              <input v-model.number="draft.border" type="range" min="1" :max="BORDER_MAX" step="1" class="flex-1 cursor-pointer" :style="{ accentColor: 'var(--wm-accent, #000000)' }">
              <span class="w-12 text-right text-xs text-neutral-700" style="font-variant-numeric: tabular-nums">{{ draft.border ?? 1 }}px</span>
            </label>
            <label class="flex cursor-pointer items-center gap-2 text-sm">
              <input v-model="draft.gloss" type="checkbox" class="wm-check cursor-pointer">
              {{ t("glossL") }}
            </label>
            <div v-for="k in GRADIENT_KEYS" :key="k" class="flex h-8 items-center gap-2 text-sm">
              <label class="flex flex-1 cursor-pointer items-center gap-2">
                <input :checked="!!draft[k]" type="checkbox" class="wm-check cursor-pointer" @change="toggleGradient(k)">
                {{ t(EXTRA_LABELS[k]) }}
              </label>
              <template v-if="draft[k]">
                <input
                  v-for="i in [0, 1]"
                  :key="i"
                  v-model="draft[k]![i]"
                  type="color"
                  :aria-label="`${t(EXTRA_LABELS[k])} ${i + 1}`"
                  class="h-8 w-10 shrink-0 cursor-pointer border border-neutral-300 bg-transparent p-0.5"
                >
              </template>
            </div>
            <div v-for="k in SOLID_KEYS" :key="k" class="flex h-8 items-center gap-2 text-sm">
              <label class="flex flex-1 cursor-pointer items-center gap-2">
                <input :checked="!!draft[k]" type="checkbox" class="wm-check cursor-pointer" @change="toggleSolid(k)">
                {{ t(EXTRA_LABELS[k]) }}
              </label>
              <input
                v-if="draft[k]"
                v-model="draft[k]"
                type="color"
                :aria-label="t(EXTRA_LABELS[k])"
                class="h-8 w-10 shrink-0 cursor-pointer border border-neutral-300 bg-transparent p-0.5"
              >
            </div>
          </div>
        </details>
        <div class="mt-2 flex justify-end gap-2">
          <button type="button" class="cursor-pointer px-3 py-2 text-sm hover:bg-neutral-100" @click="stopEdit">
            {{ t("cancel") }}
          </button>
          <button type="submit" class="cursor-pointer bg-black px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700">
            {{ t("save") }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  BORDER_MAX, COLOR_KEYS, DEFAULT_FONT, FONT_PRESETS, GRADIENT_KEYS, LIGHT_COLORS, MOTIONS, RADIUS_MAX, SCALE_MAX, SCALE_MIN, SOLID_KEYS, SPEED_MAX, SPEED_MIN,
  cleanFont, parseTheme, themeName, type ColorKey, type Motion, type ThemeDef,
} from "~/lib/themes";
import type { TKey } from "~/lib/i18n";
import { TrashIcon } from "./mail-ui";

const emit = defineEmits<{ (e: "close"): void }>();
const { t, locale } = useI18n();
const { theme, themes, resolved, preview, saveCustomTheme, deleteCustomTheme } = usePrefs();

const COLOR_LABELS: Record<ColorKey, TKey> = {
  bg: "colorBg",
  fg: "colorFg",
  accent: "colorAccent",
  surface: "colorSurface",
  "surface-2": "colorSurface2",
  line: "colorLine",
  "line-strong": "colorLineStrong",
  muted: "colorMuted",
  soft: "colorSoft",
  hover: "colorHover",
};

const MOTION_LABELS: Record<Motion, TKey> = {
  subtle: "motionSubtle",
  smooth: "motionSmooth",
  bouncy: "motionBouncy",
  playful: "motionPlayful",
};

const EXTRA_LABELS: Record<(typeof GRADIENT_KEYS)[number] | (typeof SOLID_KEYS)[number], TKey> = {
  bar: "barL",
  sidebar: "sidebarL",
  compose: "composeBtnL",
  selection: "selectionL",
  frame: "frameL",
};

const darkBuiltin = computed(() => themes.value.find((x) => x.id === "dark")?.colors ?? LIGHT_COLORS);
const options = computed(() => [
  { id: "system", label: t("themeSystem"), swatches: [LIGHT_COLORS, darkBuiltin.value], font: DEFAULT_FONT, radius: 0 },
  { id: "light", label: t("themeLight"), swatches: [LIGHT_COLORS], font: DEFAULT_FONT, radius: 0 },
  ...themes.value.map((x) => ({
    id: x.id,
    label: themeName(x, locale.value),
    swatches: [x.colors],
    font: x.font ?? DEFAULT_FONT,
    radius: x.radius ?? 0,
  })),
]);
const customs = computed(() => themes.value.filter((x) => x.custom));

const draft = ref<ThemeDef | null>(null);
const draftName = ref("");
const isNew = ref(false);
const advancedOpen = ref(false);
const replay = ref(0);
const error = ref<string | null>(null);
const fontChoice = ref<string>(DEFAULT_FONT);
const fontCustom = ref("");
const draftFont = computed(() => (fontChoice.value === "" ? cleanFont(fontCustom.value) : fontChoice.value));

watch(
  [draft, draftFont],
  ([d, font]) => { preview.value = d ? { ...d, colors: { ...d.colors }, font } : null; },
  { deep: true },
);

function setFont(font: string | undefined) {
  const f = font ?? DEFAULT_FONT;
  const preset = FONT_PRESETS.some((p) => p.value === f);
  fontChoice.value = preset ? f : "";
  fontCustom.value = preset ? "" : f;
}

function startDraft(x: ThemeDef | null, id: string) {
  const c = x ? (JSON.parse(JSON.stringify(x)) as ThemeDef) : null;
  setFont(c?.font);
  advancedOpen.value = !!c && (!!c.gloss || (c.border ?? 1) > 1 || [...GRADIENT_KEYS, ...SOLID_KEYS].some((k) => c[k]));
  draft.value = {
    dark: false,
    colors: { ...LIGHT_COLORS },
    ...c,
    id,
    name: "",
    radius: c?.radius ?? 0,
    scale: c?.scale ?? 1,
    shadows: c?.shadows ?? false,
    border: c?.border ?? 1,
    motion: c?.motion ?? "bouncy",
    speed: c?.speed ?? 1,
  };
}

function create() {
  isNew.value = true;
  draftName.value = "";
  startDraft(resolved.value, `custom-${Date.now().toString(36)}`);
}

function edit(x: ThemeDef) {
  isNew.value = false;
  draftName.value = themeName(x, locale.value);
  startDraft(x, x.id);
}

function toggleGradient(k: (typeof GRADIENT_KEYS)[number]) {
  const d = draft.value!;
  d[k] = d[k] ? undefined : [d.colors.accent, d.colors.accent];
}

function toggleSolid(k: (typeof SOLID_KEYS)[number]) {
  const d = draft.value!;
  d[k] = d[k] ? undefined : k === "selection" ? d.colors.hover : d.colors.accent;
}

function stopEdit() {
  draft.value = null;
}

function save() {
  if (!draft.value) return;
  saveCustomTheme({ ...draft.value, name: draftName.value.trim().slice(0, 40), font: draftFont.value });
  draft.value = null;
}

function exportTheme(x: ThemeDef) {
  const name = themeName(x, locale.value);
  const out: Partial<ThemeDef> = { ...x, name };
  delete out.id;
  delete out.custom;
  const body = JSON.stringify(out, null, 2) + "\n";
  const slug = name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "theme";
  const url = URL.createObjectURL(new Blob([body], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function importTheme(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  error.value = null;
  if (!file || file.size > 10_000) {
    error.value = t("importFailed");
    return;
  }
  try {
    const parsed = parseTheme(`custom-${Date.now().toString(36)}`, JSON.parse(await file.text()));
    if (!parsed) throw new Error("invalid");
    saveCustomTheme(parsed);
  } catch {
    error.value = t("importFailed");
  }
}

function close() {
  draft.value = null;
  emit("close");
}

onUnmounted(() => { preview.value = null; });
</script>
