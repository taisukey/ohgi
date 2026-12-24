<script setup lang="ts">
import { watchEffect } from 'vue'
import { useData } from 'vitepress'

// Top-nav language split for the filename-pair scheme (no locale
// routing, URLs unchanged). VitePress offers a single global
// themeConfig.nav, so config.mts carries the two variants as the
// custom fields navEn / navJa, and this renderless component —
// mounted once in the layout — reactively assigns the variant that
// matches the current page's language, resolved through
// theme.langMap / theme.sourceMap exactly as PairLink resolves it.
// The swap goes through Vue reactivity, so the nav follows the
// language on direct load and after SPA navigation alike; the
// desktop menu and the mobile nav screen both read theme.nav, so
// both follow. Pages the pair map does not cover (e.g. the 404
// page) keep the plain `nav` from themeConfig.
const { page, theme } = useData()

type NavItem = { text: string; link: string }
type LangMap = Record<string, { en?: string; ja?: string }>

watchEffect(() => {
  const t = theme.value as {
    nav?: NavItem[]
    navEn?: NavItem[]
    navJa?: NavItem[]
    langMap?: LangMap
    sourceMap?: Record<string, string>
  }
  const rel = page.value.relativePath
  const servedRel = t.sourceMap?.[rel] ?? rel
  for (const langs of Object.values(t.langMap ?? {})) {
    if (langs.en === servedRel || langs.en === rel) {
      if (t.navEn) t.nav = t.navEn
      return
    }
    if (langs.ja === servedRel || langs.ja === rel) {
      if (t.navJa) t.nav = t.navJa
      return
    }
  }
})
</script>

<template></template>
