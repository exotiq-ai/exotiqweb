import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

// Read real publish/update dates from MDX blog frontmatter so sitemap <lastmod> stays exact.
function getBlogLastModMap() {
  const map = new Map();
  const dir = path.resolve('src/content/blog');
  if (!fs.existsSync(dir)) return map;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.mdx')) continue;
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const slug = fm.match(/^slug:\s*"?([^"\n]+)"?/m)?.[1]?.trim() || file.replace(/\.mdx$/, '');
    const updated = fm.match(/^updatedDate:\s*"?([^"\n]+)"?/m)?.[1]?.trim();
    const published = fm.match(/^publishDate:\s*"?([^"\n]+)"?/m)?.[1]?.trim();
    const date = updated || published;
    if (date) map.set(`https://exotiq.ai/blog/${slug}/`, new Date(`${date}T00:00:00Z`).toISOString());
  }
  return map;
}

const blogLastMod = getBlogLastModMap();
const LEGAL_LASTMOD = {
  'https://exotiq.ai/terms/': '2026-10-07T00:00:00.000Z',
  'https://exotiq.ai/website-terms/': '2026-10-07T00:00:00.000Z',
  'https://exotiq.ai/privacy/': '2026-10-06T00:00:00.000Z',
  'https://exotiq.ai/cookies/': '2026-10-06T00:00:00.000Z',
  'https://exotiq.ai/sms-terms/': '2026-06-06T00:00:00.000Z',
};
const SITE_BUILD_DATE = new Date().toISOString();

export default defineConfig({
  site: 'https://exotiq.ai',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  build: {
    // Inline critical Tailwind CSS directly into <head> so the first viewport
    // renders off the initial HTML packet with zero render-blocking stylesheet round-trip.
    inlineStylesheets: 'always',
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/thanks/') &&
        !page.includes('/404') &&
        !page.includes('/admin') &&
        !page.includes('/blog/tag/'),
      serialize(item) {
        const url = item.url;
        const lastmod =
          blogLastMod.get(url) ||
          LEGAL_LASTMOD[url] ||
          SITE_BUILD_DATE;
        let priority = 0.7;
        let changefreq = 'monthly';
        if (url === 'https://exotiq.ai/') {
          priority = 1.0;
          changefreq = 'weekly';
        } else if (
          /\/(features|pricing|demo|faq|compare\/|solutions\/)/.test(url)
        ) {
          priority = 0.9;
          changefreq = 'weekly';
        } else if (url.includes('/blog/')) {
          priority = url === 'https://exotiq.ai/blog/' ? 0.85 : 0.8;
          changefreq = 'weekly';
        } else if (url.includes('/fleetcopilot/')) {
          priority = 0.8;
          changefreq = 'monthly';
        } else if (url in LEGAL_LASTMOD) {
          priority = 0.3;
          changefreq = 'yearly';
        }
        return {
          ...item,
          lastmod,
          changefreq,
          priority,
        };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: 'lightningcss',
    },
  },
});
