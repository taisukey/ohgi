import { defineConfig } from 'vitepress'

// ohgi Pages, built with VitePress (migration branch).
// Language scheme: filename pairs, no locale routing —
// demo.md -> demo.html (JA), demo.en.md -> demo.en.html (EN),
// so every URL stays exactly as it was before the migration.
export default defineConfig({
  base: '/ohgi/',
  title: 'ohgi',
  description: 'A sunburst & icicle viewer for the composition of a tree.',
  // Markdown under public/ is verbatim cargo (it preserves the .md
  // URLs), never a page source.
  srcExclude: ['public/**/*.md'],
  // The repo's own docs/ folder sits at the root of this VitePress
  // tree; rewrites keep its pages at their long-standing /docs/ URLs
  // without moving the source files.
  rewrites: {
    'missing.md': 'docs/missing.md',
    'missing.en.md': 'docs/missing.en.md',
    'logo.md': 'docs/logo.md'
  },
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
  themeConfig: {
    logo: { light: '/assets/logo-b-fan.svg', dark: '/assets/logo-b-fan-dark.svg' },
    search: { provider: 'local' },
    nav: [
      { text: 'Home', link: 'https://taisukey.github.io/' },
      { text: 'Demo', link: '/demo.html' },
      { text: 'Playground', link: '/playground.html' },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    sidebar: [
      {
        text: 'ohgi',
        items: [
          { text: 'Top — README', link: '/' },
          { text: '日本語 README', link: '/README.ja' },
          { text: 'Demo', link: '/demo.html' },
          { text: 'デモ（日本語）', link: '/demo' },
          { text: 'Showcase', link: '/sample-showcase.html' },
          { text: '見本帳', link: '/sample-showcase' },
          { text: 'Meeting sample', link: '/sample-meeting.html' },
          { text: '会議の見本', link: '/sample-meeting' }
        ]
      },
      {
        text: 'Docs',
        items: [
          { text: '欠けの文法', link: '/docs/missing' },
          { text: 'Missing values', link: '/docs/missing.en' },
          { text: 'Logo', link: '/docs/logo' },
          { text: 'Accessibility', link: '/ACCESSIBILITY' },
          { text: 'Changelog', link: '/CHANGELOG' },
          { text: 'Security', link: '/SECURITY' }
        ]
      }
    ]
  }
})
