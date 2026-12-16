# Exotiq marketing site

The public fleet software site uses static Astro 7, MDX, Tailwind 4 and Sharp. Local imagery and self-hosted fonts live in the repository. The operator application and renter storefront deploy separately. See the [audit, scorecard and release plan](docs/REVAMP-MASTER-PLAN.md).

## Development and release checks

Use Node 24 (see `.nvmrc`). The current Astro release requires at least Node 22.23.4.

```sh
npm ci
npm run dev
npm run build
npm run verify
npx playwright install chromium firefox webkit
npm run preview -- --port 4321
```

From a second terminal, run the following against the build.

```sh
npm run test:pages
npm run test:e2e
BROWSER=webkit npm run test:e2e
BROWSER=firefox npm run test:e2e
```

- `verify` checks the generated routes, metadata, schema, anchors, sitemap, content and bundle sizes. Rebuild when sources change.
- `test:pages` uses the routes in the local build, even when testing a remote host. It checks rendered pages at 320 and 1440 pixels, with axe, image decoding, text clipping and browser errors.
- `test:e2e` covers navigation, Journal, product previews, market and pricing examples, FleetCopilot, lead forms, consent and booking events. It intercepts writes and simulates vendor outcomes. Use `BASE_URL=https://exotiq.ai` to repeat against production. Set `LIVE_WIDGET=1` to load the real ElevenLabs control without making a call. Firefox can use `FIREFOX_PATH` for a non-default browser installation.
- GitHub Actions runs a clean build, static checks, Chromium journeys and the full page sweep.

## Operations

Production is the existing Netlify site for exotiq.ai. As verified on 16 December 2026, releases used direct uploads. A GitHub push alone does not confirm publication. Deploy the verified `dist` directory from the project root with the Netlify CLI so `netlify.toml` redirects and `public/_headers` apply. Check the draft deployment before production. Record the prior published deploy for rollback. Recheck production paths, redirect targets, a genuine unknown URL, both recognized forms and the browser suites after release.

Forms use native Netlify detection and URL-encoded submissions by default. Configuring both `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` switches JavaScript submissions to the corresponding Supabase Edge Functions. Only public client values belong in this build. See `.env.example` for analytics overrides.

The calendar embed on `/demo/` emits `demo_booked` only for a scheduling message from the embedded Calendly frame. Opening Calendly externally emits `calendar_opened`. A visit to `/thanks/demo/` alone does not count. Verify lead delivery and calendar reconciliation against genuine inbound activity.

Shared product facts and plan prices live in `src/data/site.ts`. Journal entries are validated MDX under `src/content/blog/`. See [application handoff](docs/APP_EXOTIQ_COHESION_TODO.md) for coordination with app.exotiq.ai.
