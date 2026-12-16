# Exotiq Marketing Website (`exotiq.ai`)

Static-first **Astro 5 + Tailwind CSS v4** marketing website for **Exotiq** — the operating system for exotic and luxury car rental fleets.

## Architecture Highlights
- **Sub-second performance:** 100% static HTML output (`output: 'static'`), inlined critical CSS (`inlineStylesheets: 'always'`), Sharp build-time AVIF/WebP image optimization, self-hosted `Dfaalt` / `Inter` / `Playfair Display` webfonts, and zero client-side UI framework hydration bloat.
- **Demo-led B2B conversion:** Unified funnel routing prospective fleet operators to a 30-minute founder walkthrough (`/demo` with inline Calendly embed → `/thanks/demo` conversion confirmation).
- **Content Collections Blog:** All Journal playbooks live in `src/content/blog/*.mdx` with Zod-validated frontmatter, automatic category/tag archive pages, and synced visible + JSON-LD `FAQPage` markup.
- **Privacy & Consent Mode v2:** Global Privacy Control (GPC)-aware cookie banner, cookieless GA4 denied defaults, and lazy opt-in loading for PostHog and Meta Pixel.

## Local Development

Requires **Node.js 22+**.

```bash
npm install
npm run dev        # Starts local dev server at http://localhost:4321
npm run build      # Runs astro check (TypeScript) + astro build -> dist/
npm run verify     # Runs automated HTML, SEO, content-guard, and bundle audits
npm run preview    # Previews the production dist/ build locally
```

## Environment Variables

Copy `.env.example` to `.env` for local overrides (all analytics defaults fall back gracefully if unset; contact/investor forms use Supabase Edge Functions):

- `PUBLIC_SUPABASE_URL` — Supabase project URL for contact/investor forms
- `PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `PUBLIC_GA_MEASUREMENT_ID` — GA4 Measurement ID (default: `G-E5GG9Y4151`)
- `PUBLIC_META_PIXEL_ID` — Meta Pixel ID (default: `2060347114601720`)
- `PUBLIC_POSTHOG_KEY` — PostHog project API key
- `PUBLIC_POSTHOG_HOST` — PostHog ingest host (default: `https://us.i.posthog.com`)

## Automated Netlify Deployment

This repository is pre-configured for **Netlify Git-backed automated deploys** via `netlify.toml` and `public/_headers`:
- **Build command:** `npm run build && npm run verify`
- **Publish directory:** `dist`
- **Node version:** `22`
- **CI:** `.github/workflows/ci.yml` runs typechecking, production build, and automated post-build audits on every push and PR.

## Companion App Handoff
See [`docs/APP_EXOTIQ_COHESION_TODO.md`](docs/APP_EXOTIQ_COHESION_TODO.md) for the coordinated updates to `app.exotiq.ai`.
