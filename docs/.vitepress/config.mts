import { defineConfig } from 'vitepress'
import { readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// ohgi Pages, built with VitePress.
// Language scheme: filename pairs, no locale routing —
// demo.md -> demo.html (JA), demo.en.md -> demo.en.html (EN),
// so every URL stays exactly as it was before the migration.

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// The repo's own docs/ folder sits at the root of this VitePress
// tree; rewrites keep its pages at their long-standing /docs/ URLs
// without moving the source files.
const REWRITES: Record<string, string> = {
  'missing.md': 'docs/missing.md',
  'missing.en.md': 'docs/missing.en.md',
  'logo.md': 'docs/logo.md',
  'logo.ja.md': 'docs/logo.ja.md'
}
const servedPath = (rel: string) => REWRITES[rel] ?? rel

// --- language pair map ---------------------------------------------------
// A page's language is derived from the actual set of source files,
// never from the filename alone: the bare stem is Japanese when it has
// an ".en" sibling, English otherwise. One explicit exception, folded
// in below: the entrance pair spans two stems (index.md is the English
// README face, README.ja.md its Japanese pair). Values in the map are
// served paths (rewrites applied), so PairLink links and sidebar keys
// use the URLs the pages are actually on.
const EXCLUDED_DIRS = new Set(['public', '.vitepress', 'node_modules'])

function scanMarkdown(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (EXCLUDED_DIRS.has(name)) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) scanMarkdown(full, out)
    else if (name.endsWith('.md'))
      out.push(relative(srcDir, full).split('\\').join('/'))
  }
  return out
}

type LangMap = Record<string, { en?: string; ja?: string }>
const langMap: LangMap = {}
const bareFiles: string[] = []
for (const rel of scanMarkdown(srcDir)) {
  const suffixed = rel.match(/^(.*)\.(ja|en)\.md$/)
  if (suffixed) {
    ;(langMap[suffixed[1]] ??= {})[suffixed[2] as 'en' | 'ja'] =
      servedPath(rel)
  } else {
    bareFiles.push(rel)
  }
}
for (const rel of bareFiles) {
  const stem = rel.replace(/\.md$/, '')
  const entry = (langMap[stem] ??= {})
  // A bare file next to an ".en" sibling is the Japanese page; a bare
  // file with no pair (ACCESSIBILITY / CHANGELOG / SECURITY / the
  // rewritten logo guide / SKILL) is English.
  if (entry.en && !entry.ja) entry.ja = servedPath(rel)
  else if (!entry.en && !entry.ja) entry.en = servedPath(rel)
  else if (!entry.en) entry.en = servedPath(rel)
}
// The entrance exception: index.md (EN) and README.ja.md (JA) are one
// pair across two stems. Fold them into a single entry so the switcher
// offers both on both pages; the sidebar keys below are generated from
// the entry's values, so both URLs still resolve to their sidebars.
if (langMap['index']?.en && langMap['README']?.ja) {
  langMap['index'].ja = langMap['README'].ja
  delete langMap['README']
}

// PairLink matches page.relativePath (a source path) against the map's
// served paths; this source -> served table bridges the rewritten docs.
const sourceMap: Record<string, string> = { ...REWRITES }

// --- per-language sidebars -----------------------------------------------
// The same sections and items as the old single sidebar, split by
// language: a page lists only pages of its own language. (The old
// sidebar's English labels pointed at the Japanese URLs; each side
// now links its own language's pages.) The Docs section held only
// the missing-values guide in Japanese until 2026-12-25; Logo,
// Accessibility, Changelog and Security have Japanese versions now
// (Security was split from one bilingual file), so both Docs
// sections list the same five documents.
// VitePress resolves the multi-sidebar object by '/'-segment count and,
// among keys of equal length, in config order (first prefix match wins),
// so keys are emitted longest-first within each segment group: suffixed
// keys ('/demo-photo.en') precede the bare stem keys they would also
// prefix-match, and '/demo-photo' precedes '/demo'.
// The sidebar is the family's book tree (the Rex-docs shape): a Portal
// link at the very top (the cover), then one chapter per tool in
// family order — keifu · ohgi · holon · keifu-3d · keifu-tui ·
// keifu-balloon · chatmap. The Portal link is rendered by the theme's
// sidebar-nav-before slot (see theme/index.ts), not by an item in
// this data: a linked item here would enter VitePress's flat prev/next
// list and surface as a new-tab "next" pager on every page the
// sidebar does not list. The ohgi chapter is expanded and holds this
// site's own sections and their pages exactly as before, nested one
// level in; each sibling chapter is collapsed and lists only that
// tool's principal pages (its guide and headline samples, in the
// labels its own sidebar uses), at the version in this sidebar's
// language where one exists.
// Family links carry target: '_self' on the item itself: VPLink honours
// an item's own target over its external-link default, so moving
// between chapters stays in the same tab with no theme override.
const FAM = 'https://taisukey.github.io'
const famPage = (text: string, path: string) => ({
  text,
  link: FAM + path,
  target: '_self'
})
const famChapter = (
  text: string,
  path: string,
  items: ReturnType<typeof famPage>[]
) => ({
  text,
  link: FAM + path,
  target: '_self',
  collapsed: true,
  items
})
const sidebarEn = [
  famChapter('keifu', '/keifu/', [
    famPage('Guide', '/keifu/guide.html'),
    famPage('Grammar', '/keifu/grammar.html'),
    famPage('Converters', '/keifu/converters.html'),
    famPage('Performance', '/keifu/performance.en.html'),
    famPage('Samples', '/keifu/samples.en.html')
  ]),
  {
    text: 'ohgi',
    collapsed: false,
    items: [
      { text: 'Top — README', link: '/' },
      { text: 'Demo', link: '/demo.en.html' },
      { text: 'Showcase', link: '/sample-showcase.en.html' },
      { text: 'Meeting sample', link: '/sample-meeting.en.html' },
      { text: 'Gauge sample', link: '/sample-gauge.en.html' },
      {
        text: 'Docs',
        items: [
          { text: 'Missing values', link: '/docs/missing.en' },
          { text: 'Logo', link: '/docs/logo' },
          { text: 'Accessibility', link: '/ACCESSIBILITY' },
          { text: 'Changelog', link: '/CHANGELOG' },
          { text: 'Security', link: '/SECURITY' }
        ]
      }
    ]
  },
  famChapter('holon', '/holon/', [
    famPage('Demo', '/holon/demo.en.html'),
    famPage('Photo demo', '/holon/demo-photo.en.html'),
    famPage('Meeting sample', '/holon/sample-meeting.en.html'),
    famPage('Fridge sample', '/holon/sample-fridge.en.html'),
    famPage('CSV format', '/holon/docs/csv-format.html'),
    famPage('Measured, not promised', '/holon/docs/measured.html')
  ]),
  famChapter('keifu-3d', '/keifu-3d/index.en.html', [
    famPage('Viewer', '/keifu-3d/proto3d2.en.html'),
    famPage('README', '/keifu-3d/README.html'),
    famPage('SKILL', '/keifu-3d/skills/keifu-3d/SKILL.html')
  ]),
  famChapter('keifu-tui', '/keifu-tui/', [
    famPage('Camp-gear sample', '/keifu-tui/sample-camp-gear.en.html'),
    famPage('Meeting-ledger sample', '/keifu-tui/sample-meeting.en.html'),
    famPage('Missing quantities', '/keifu-tui/docs/missing.html'),
    famPage('Architecture spec', '/keifu-tui/docs/architecture-spec.html'),
    famPage('Measured', '/keifu-tui/docs/measured.html')
  ]),
  famChapter('keifu-balloon', '/keifu-balloon/index.en.html', [
    famPage(
      'Sample: morning standup',
      '/keifu-balloon/sample-standup.en.html'
    ),
    famPage(
      'Sample: family video call',
      '/keifu-balloon/sample-family.en.html'
    ),
    famPage('Playground', '/keifu-balloon/playground.en.html'),
    famPage(
      'Playback from audio',
      '/keifu-balloon/whisper-proto/balloon.en.html'
    ),
    famPage('Embed — the embed player', '/keifu-balloon/EMBED.en.html'),
    famPage('Skin specification', '/keifu-balloon/SKIN.en.html')
  ]),
  famChapter('chatmap', '/chatmap/', [
    famPage('Examples', '/chatmap/examples/'),
    famPage('Chat map (English)', '/chatmap/examples/chat-en.html'),
    famPage('Parts list (English)', '/chatmap/examples/bom-en.html'),
    famPage(
      'Cross-meeting search (English)',
      '/chatmap/sample-meeting-search.en.html'
    ),
    famPage('Quote drawer (English)', '/chatmap/sample-quote-drawer.en.html')
  ])
]
const sidebarJa = [
  famChapter('keifu', '/keifu/index.ja.html', [
    famPage('ガイド', '/keifu/guide.ja.html'),
    famPage('文法', '/keifu/grammar.ja.html'),
    famPage('変換', '/keifu/converters.ja.html'),
    famPage('性能', '/keifu/performance.html'),
    famPage('見本', '/keifu/samples.html')
  ]),
  {
    text: 'ohgi',
    collapsed: false,
    items: [
      { text: '日本語 README', link: '/README.ja' },
      { text: 'デモ（日本語）', link: '/demo' },
      { text: '見本帳', link: '/sample-showcase' },
      { text: '会議の見本', link: '/sample-meeting' },
      { text: '計器の見本', link: '/sample-gauge' },
      {
        text: 'ドキュメント',
        items: [
          { text: '欠けの文法', link: '/docs/missing' },
          { text: 'ロゴ', link: '/docs/logo.ja' },
          { text: 'アクセシビリティ', link: '/ACCESSIBILITY.ja' },
          { text: '変更履歴', link: '/CHANGELOG.ja' },
          { text: 'セキュリティ', link: '/SECURITY.ja' }
        ]
      }
    ]
  },
  famChapter('holon', '/holon/README.ja.html', [
    famPage('デモ', '/holon/demo.html'),
    famPage('写真デモ', '/holon/demo-photo.html'),
    famPage('会議の見本', '/holon/sample-meeting.html'),
    famPage('冷蔵庫の見本', '/holon/sample-fridge.html'),
    famPage('CSV形式', '/holon/docs/csv-format.ja.html'),
    famPage('実測の記録', '/holon/docs/measured.ja.html')
  ]),
  famChapter('keifu-3d', '/keifu-3d/', [
    famPage('ビューア', '/keifu-3d/proto3d2.html'),
    famPage('日本語 README', '/keifu-3d/README.ja.html'),
    famPage('SKILL', '/keifu-3d/skills/keifu-3d/SKILL.ja.html')
  ]),
  famChapter('keifu-tui', '/keifu-tui/README.ja.html', [
    famPage('キャンプ道具の見本', '/keifu-tui/sample-camp-gear.html'),
    famPage('会議台帳の見本', '/keifu-tui/sample-meeting.html'),
    famPage('欠けの個数', '/keifu-tui/docs/missing.ja.html'),
    famPage('設計仕様', '/keifu-tui/docs/architecture-spec.ja.html'),
    famPage('実測', '/keifu-tui/docs/measured.ja.html')
  ]),
  famChapter('keifu-balloon', '/keifu-balloon/', [
    famPage('見本：朝のスタンドアップ', '/keifu-balloon/sample-standup.html'),
    famPage('見本：家族のビデオ通話', '/keifu-balloon/sample-family.html'),
    famPage('プレイグラウンド', '/keifu-balloon/playground.html'),
    famPage('音声からの再生', '/keifu-balloon/whisper-proto/balloon.html'),
    famPage('埋め込み版の案内', '/keifu-balloon/EMBED.html'),
    famPage('スキン仕様', '/keifu-balloon/SKIN.html')
  ]),
  famChapter('chatmap', '/chatmap/index-ja.html', [
    famPage('作例一覧', '/chatmap/examples/index-ja.html'),
    famPage('チャット地図（日本語）', '/chatmap/examples/chat-ja.html'),
    famPage('部品表（日本語）', '/chatmap/examples/bom-ja.html'),
    famPage('発話の横断検索', '/chatmap/sample-meeting-search.html'),
    famPage('引用ドロワー', '/chatmap/sample-quote-drawer.html')
  ])
]

// --- per-language nav ------------------------------------------------------
// The top nav is a single global array in VitePress, so the per-language
// variants live here as custom fields and LangNav.vue (theme) swaps
// theme.nav reactively by the current page's language. The targets
// differ (Demo and Playground point at the current language's pages),
// and so do the labels: Japanese pages get Japanese labels — Demo is
// the site's own word デモ (the Japanese sidebar's wording), Home and
// Playground take the plain katakana forms ホーム / プレイグラウンド.
// The Playground links keep the full-URL
// external form so the VitePress router leaves the outside pages alone
// (f1d6911). The plain `nav` in themeConfig below stays as the fallback
// for pages the pair map does not cover (e.g. the 404 page).
const navEn = [
  { text: 'Home', link: 'https://taisukey.github.io/', target: '_self' },
  { text: 'Demo', link: '/demo.en.html' },
  {
    text: 'Playground',
    link: 'https://taisukey.github.io/ohgi/playground.en.html',
    target: '_self'
  },
  { text: 'studiotico.com', link: 'https://studiotico.com' }
]
const navJa = [
  { text: 'ホーム', link: 'https://taisukey.github.io/', target: '_self' },
  { text: 'デモ', link: '/demo.html' },
  {
    text: 'プレイグラウンド',
    link: 'https://taisukey.github.io/ohgi/playground.html',
    target: '_self'
  },
  { text: 'studiotico.com', link: 'https://studiotico.com' }
]

const sidebarByKey: Record<string, typeof sidebarEn> = {}
{
  const entries: [string, typeof sidebarEn][] = []
  for (const langs of Object.values(langMap)) {
    if (langs.en) entries.push(['/' + langs.en.replace(/\.md$/, ''), sidebarEn])
    if (langs.ja) entries.push(['/' + langs.ja.replace(/\.md$/, ''), sidebarJa])
  }
  // The entrance's route is '/', which no stem key prefix-matches; the
  // bare '/' key is its catch-all and sorts last (fewest segments).
  entries.push(['/', sidebarEn])
  entries.sort((a, b) => {
    const seg = b[0].split('/').length - a[0].split('/').length
    return seg !== 0 ? seg : b[0].length - a[0].length
  })
  for (const [key, sidebar] of entries) sidebarByKey[key] = sidebar
}

export default defineConfig({

  // Replace the default theme's sidebar with a copy whose
  // visually-hidden aria label follows the page language
  // (see theme/VPSidebar.vue and theme/page-lang.ts).
  vite: {
    resolve: {
      alias: [
        {
          find: /^.*\/VPSidebar\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/VPSidebar.vue', import.meta.url)
          )
        }
      ]
    }
  },
  base: '/ohgi/',
  // Per-page <html lang>, resolved centrally at build time from the
  // same pair map as the sidebars: VitePress derives the attribute
  // only from locale path prefixes, which this filename-pair scheme
  // does not use, so every page would ship the site-wide default.
  // ctx.pageData.relativePath is a source path; langMap values are
  // served paths, so the rewritten docs are bridged via sourceMap,
  // exactly as PairLink bridges them at runtime. LangNav.vue keeps
  // the attribute correct after SPA navigation.
  transformHtml(html, _id, ctx) {
    const rel = ctx.pageData.relativePath
    const servedRel = sourceMap[rel] ?? rel
    for (const langs of Object.values(langMap)) {
      for (const lang of ['en', 'ja'] as const) {
        if (
          langs[lang] === servedRel ||
          langs[lang] === rel ||
          langs[lang] === ctx.page
        ) {
          return html.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
        }
      }
    }
    return html
  },
  title: 'ohgi',
  description: 'A sunburst & icicle viewer for the composition of a tree.',
  // Markdown under public/ is verbatim cargo (it preserves the .md
  // URLs), never a page source.
  srcExclude: ['public/**/*.md'],
  rewrites: REWRITES,
  head: [
    ['link', { rel: 'icon', href: '/ohgi/assets/logo-d-appicon.svg' }],
    // Cloudflare Web Analytics: the family shares one beacon
    // (same token as the portal entrance, taisukey.github.io).
    [
      'script',
      {
        type: 'module',
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': '{"token": "19c172fd8ada47ccb23fe0aa09e2aa4d"}'
      }
    ]
  ],
  // Body links into the family (anything under taisukey.github.io)
  // open in the same tab. VitePress's link plugin adds target="_blank"
  // to every external link that carries no target yet, and its client
  // router leaves any link that HAS a target attribute alone -- so
  // pre-setting target="_self" on family links before that rule
  // renders them gives same-tab navigation with no router hijack.
  // Links anywhere else keep the default new-tab behaviour.
  markdown: {
    config(md) {
      const renderLinkOpen = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        const href = token.attrGet('href') ?? ''
        if (
          href === 'https://taisukey.github.io' ||
          href.startsWith('https://taisukey.github.io/')
        ) {
          token.attrSet('target', '_self')
        }
        return renderLinkOpen
          ? renderLinkOpen(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options)
      }
    }
  },
  themeConfig: {
    logo: { light: '/assets/logo-b-fan.svg', dark: '/assets/logo-b-fan-dark.svg' },
    search: { provider: 'local' },
    // Custom fields: the language pair map and the source -> served
    // path table, built above and read by PairLink.
    langMap,
    sourceMap,
    navEn,
    navJa,
    nav: [
      { text: 'Home', link: 'https://taisukey.github.io/', target: '_self' },
      { text: 'Demo', link: '/demo.html' },
      { text: 'Playground', link: 'https://taisukey.github.io/ohgi/playground.html', target: '_self' },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    sidebar: sidebarByKey
  }
})
