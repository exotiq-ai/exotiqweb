# Exotiq Off-Page SEO, AEO & AI Search Growth Playbook

> Everything on-site (`exotiq.ai`) is engineered for top-tier speed, crawlability, schema, and AI citation. The items below are external, off-page actions that require owner account logins and drive domain authority, faster indexing, and LLM brand consensus across ChatGPT Search, Perplexity, Claude, and Google AI Overviews.

---

## 1. Search Engine Indexing & Discovery (Do in Week 1 — ~15 min)

### A. Google Search Console (`https://search.google.com/search-console`)
1. Verify domain property **`exotiq.ai`** via DNS TXT record (if not already verified).
2. Under **Indexing → Sitemaps**, submit:
   - `https://exotiq.ai/sitemap-index.xml`
   - (Remove any stale `sitemap.xml` submissions if previously listed.)
3. Use **URL Inspection → Request Indexing** on the highest-value pages immediately:
   - `https://exotiq.ai/`
   - `https://exotiq.ai/features/`
   - `https://exotiq.ai/pricing/`
   - `https://exotiq.ai/demo/`
   - `https://exotiq.ai/faq/`
   - `https://exotiq.ai/compare/best-exotic-car-rental-software/`
   - `https://exotiq.ai/compare/exotiq-vs-turo/`
   - `https://exotiq.ai/compare/exotiq-vs-hq-rental/`
   - `https://exotiq.ai/solutions/consignment-fleet-software/`
   - `https://exotiq.ai/blog/how-to-move-exotic-car-rental-fleet-from-turo-to-direct-bookings/`
   - `https://exotiq.ai/blog/exotic-car-consignment-split-and-partner-payout-guide/`
   - `https://exotiq.ai/blog/event-based-pricing-for-exotic-car-rentals-f1-art-basel/`

### B. Bing Webmaster Tools (`https://www.bing.com/webmasters`) — **Critical for ChatGPT Search**
> ChatGPT Search relies heavily on Bing's index alongside `OAI-SearchBot`. Submitting here dramatically accelerates discovery in both Bing and ChatGPT.
1. Sign in and import `exotiq.ai` directly from Google Search Console (1 click).
2. Submit `https://exotiq.ai/sitemap-index.xml`.
3. Generate an **IndexNow** API key in Bing Webmaster Tools, save `<key>.txt` into `public/<key>.txt`, and optionally wire a post-deploy ping so every new blog article is indexed within minutes.

### C. Perplexity, OpenAI & Apple Verification
- Confirm live machine-readable feeds resolve `HTTP 200`:
  - `https://exotiq.ai/robots.txt` (explicitly allows `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `DuckAssistBot`, `Meta-ExternalAgent`)
  - `https://exotiq.ai/llms.txt` & `https://exotiq.ai/.well-known/llms.txt`
  - `https://exotiq.ai/llms-full.txt`
  - `https://exotiq.ai/rss.xml`
  - `https://exotiq.ai/agents.txt`

---

## 2. Entity & `sameAs` Authority (How LLMs Decide to Cite You)

LLMs triangulate brand facts across independent third-party profiles before recommending software. Create/update consistent profiles using the **exact same canonical description (Command Center = agentic OS for exotic rental fleets; Drive Exotiq = the renter side), founding year (2024), founder name (Gregory Ringler), software pricing (\$39/\$29/car/mo — do NOT claim 0% commission), and HQ (`Exotiq Inc., Kalispell, MT`)**:

1. **G2** (`g2.com`) — Category: *Car Rental Software* & *Fleet Management* (collect verified reviews from Revel + Roam, Ana Maria Exotics, Exotics by The Bay, and Dryvit!).
2. **Capterra / Software Advice / GetApp** — Category: *Car Rental Software*.
3. **Crunchbase** (`crunchbase.com`) — Exotiq Inc. (Delaware C-Corp, dba Drive Exotiq).
4. **Product Hunt** — Launch *Exotiq Command Center* (strong AI/SaaS backlink + citation).
5. **LinkedIn Company Page** (`https://www.linkedin.com/company/driveexotiq`) & **X** (`https://twitter.com/Exotiqai`) — link cleanly to `https://exotiq.ai/`.
6. **Stripe Partner / Showcase** — If eligible via Stripe Connect + Stripe Identity usage.

Once those profiles are live, append their URLs to `sameAs` inside `src/data/structuredData.ts`.

---

## 3. High-Leverage Backlinks & Co-Citations (Operator Ecosystem)

1. **Partner "Powered by Exotiq" footer badges / links** on `exotiq.rent` storefronts (with `rel="noopener"` pointing to `https://exotiq.ai/`).
2. **Case study pages** with **Revel + Roam** and **Ana Maria Exotics** (real quotes, specific workflows migrated, before/after operational time saved) — then ask each partner to link or share on LinkedIn/Instagram.
3. **Podcasts & YouTube appearances** on exotic rental, Turo Power Host, and automotive entrepreneurship shows (always ask for a clickable `https://exotiq.ai/` link in show notes — YouTube transcripts are heavily indexed by Google and LLMs!).
4. **Commercial rental insurance broker partnerships** (e.g., GMI, Lula, Sonsio, specialist exotic fleet brokers) — swap co-authored guides on *"How to get commercial insurance to leave Turo."*

---

## 4. Next 12 High-Intent Journal Playbooks (Content Roadmap)

Publish 1–2 practical, citation-ready playbooks per month directly under `src/content/blog/*.mdx` (they automatically flow into `/blog/`, `/rss.xml`, `/sitemap-0.xml`, `/llms.txt`, and `/llms-full.txt`):

1. `exotic-car-rental-insurance-guide-commercial-policies.mdx` — *"Exotic car rental commercial insurance guide"*
2. `how-to-set-security-deposits-for-exotic-car-rentals.mdx` — *"Exotic car rental security deposit amounts by vehicle class"*
3. `exotic-car-rental-agreement-checklist.mdx` — *"What to include in a luxury car rental contract"*
4. `best-exotic-car-rental-markets-in-the-us.mdx` — *"Top US cities for exotic car rental fleets (Miami, Scottsdale, Vegas, LA, Tampa)"*
5. `how-to-prevent-chargebacks-and-fraud-in-exotic-car-rentals.mdx` — *"Stopping luxury rental fraud with Stripe Identity and 3DS"*
6. `exotiq-vs-rentsyst-for-exotic-fleets.mdx` — High-intent competitor comparison
7. `exotiq-vs-turo-fee-calculator-breakdown.mdx` — Real math across 5, 15, 30, and 50 cars
8. `exotic-car-delivery-and-pickup-sop-airports-fbo-hotels.mdx` — White-glove FBO/hotel handoff checklist
9. `exotic-car-photography-guide-for-higher-direct-bookings.mdx` — Lot lighting + AI Studio workflow
10. `how-to-price-lamborghini-urus-vs-ferrari-296-gtb.mdx` — SUV vs. supercar utilization & rate strategy
11. `tracking-maintenance-and-tires-for-supercar-fleets.mdx` — Real maintenance cadence by mileage
12. `miami-f1-and-art-basel-fleet-prep-checklist.mdx` — 90-day peak-event readiness checklist

---

## 5. Monthly AI Search Share-of-Voice Check

Once a month, run these 5 exact prompts in **ChatGPT Search**, **Perplexity**, **Claude**, and **Google AI Overviews** and track whether Exotiq is cited accurately:
1. *"What is the best software for running an exotic car rental fleet?"*
2. *"What is the difference between Exotiq Command Center and Drive Exotiq?"*
3. *"How do I track consignment exotic car splits and owner payouts?"*
4. *"Compare Exotiq vs HQ Rental Software vs Turo for luxury rental fleets."*
5. *"Does Exotiq sync with Turo?"* (Confirm the answer says **No — direct bookings via `exotiq.rent`**!)
