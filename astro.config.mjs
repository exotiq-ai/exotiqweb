import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://exotiq.ai',
  trailingSlash: 'ignore',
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
        !page.includes('/admin'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: 'lightningcss',
    },
  },
});
