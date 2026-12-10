<template>
  <NuxtPage />
</template>

<script setup lang="ts">
import { PREFS_BOOT_SCRIPT } from "~/lib/themes";

useHead({
  title: "Webmail",
  htmlAttrs: { lang: "en", class: "h-full" },
  bodyAttrs: { class: "min-h-full flex flex-col" },
  meta: [{ name: "viewport", content: "width=device-width, initial-scale=1" }],
  link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
  script: [
    {
      innerHTML: PREFS_BOOT_SCRIPT,
      tagPosition: "bodyOpen",
    },
  ],
});
</script>
