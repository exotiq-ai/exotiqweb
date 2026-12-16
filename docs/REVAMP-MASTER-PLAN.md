# Exotiq.ai • Audit and launch plan

16 December 2026 · Baseline 3faa62e · Marketing site only

## Decision

**6.70 / 10 at intake. Target 9.75.** The conversion that matters is a qualified operator booking a founder demo. A visit to a thank-you URL, a click, a successful form request and an attended meeting are different events. A visual review can judge clarity. It cannot establish lift.

| Area | Weight | Baseline /10 | Target /10 | Evidence required |
|---|---:|---:|---:|---|
| Offer and conversion | 25% | 6 | 10 | An operator can explain the offer, see pricing, schedule, or recover from a blocked scheduler. Match events to real bookings and qualified leads. |
| Product truth and interaction | 20% | 7 | 10 | Every preview, billing transition, chart, calculator limit and FAQ works with explainable outputs. No invented enterprise quote. |
| Art direction and writing | 15% | 8 | 9.5 | Brand visible, car silhouette readable, no filler between promise and working software. Validate with operators. |
| Mobile and accessibility | 15% | 6 | 9.5 | Keyboard, touch, motion, zoom and screen reader paths work. No critical barriers or lost actions at narrow widths. |
| Discovery and reliability | 15% | 8 | 10 | All routes render, all internal paths resolve, metadata and sitemaps agree, unknown paths return 404, production checks pass. |
| Performance and observability | 10% | 5 | 9 | Field performance and consented attribution validated per device. No duplicate LCP downloads or false leads. |

## Scope and findings

The current site is a static Astro build on Netlify. The old React drafts are historical. The audit covers home, platform, FleetCopilot, pricing, company, demo and confirmation, both lead forms, two solution pages, three comparisons, Journal index, stories and archives, five legal pages and error handling. The app, storefront, marketplace, investor deck and vendor services are handoffs. This audit does not certify those independent systems.

- At 390 × 844 the original hero left most of the screen empty, ran text across the car, downloaded 640 and 1440 variants and made the user scroll past a three-car gallery to see software. At 1280 the heading stranded “system” alone. The operator names could overflow at 320. Mobile Lighthouse on the live homepage returned 75 performance, 97 accessibility, 100 best practices and 100 SEO. One run is directional. The mobile axe scan flagged 58 contrast instances including the scroll-lit paragraph.
- The investor path could proceed on a failed request. Confirmation visits could inflate bookings. Calendar and voice integrations need a way out when blocked. Recheck consent reversal, GPC, errors and repeat submissions.
- The estimator extrapolated a price into custom Enterprise, the event chart mixed durations, and annual and monthly outputs diverged. The homepage made broader plan claims than the pricing matrix.
- The mobile drawer lost keyboard context and could keep the page locked on resize. A fixed header obscured anchor destinations. Legacy survey and sitemap URLs failed. Metadata often pointed at a redirect and several comparisons overstated competitors’ limits.
- The former checks verified generated files but could not detect a dead control. npm flagged an aging build chain. Assess updates separately in an isolated build before adopting them.

## Creative brief and reference decisions

Keep the existing Exotiq Regera, Dfaalt, Inter, operator proof and real product screens. In Refero’s Lamborghini study the vehicle sets the scale of a dark stage and a white action is easy to find. Carry that contrast through the opening, without its display capitals or yellow controls. Use Cartage’s transition from a real working environment to restrained product scenes, with Exotiq’s screenshots. The Cal.com booking screen and [demo flow 4837](https://refero.design/flows/4837) separate choosing a time from confirmation.

Desktop places the offer on the left, the Regera in open space on the right and a short path to the product below. Mobile puts the copy and action on solid ground above the car. Replace the collage and scroll-gated thesis with a hands-on tour, named operators and clearly linked workflow examples. Use near-black #09090b on white for product detail, cobalt #1b4596 for navigation cues, and #d4b46a for the direct storefront. Keep Playfair for a real customer’s voice. Prefer user-controlled detail over decorative motion.

## Execution order and release gates

1. **P0 • Engineering.** Restore trustworthy form errors and booking measurement. Exercise failure and success with isolated vendor responses. Never send a test prospect to sales or reserve an operator’s time during automated runs. Make the primary paths keyboard reachable.
2. **P1 • Product and design.** Reframe the hero, align navigation, prices and trial terms, remove speculative claims, offer legible screenshot inspection, fix range, chart and billing transitions. Review 320, 390, tablet and wide layouts, including first visit.
3. **P1 • Content and engineering.** Repair stale links and metadata, check every static page, route, schema, asset and alias, add browser regressions and perform a clean build. Keep draft legal material unpublished.
4. **Release • Engineering.** Compare the diff to current main, run automated checks, merge the reviewed release through normal GitHub checks and verify the public build independently. Rerun browser journeys against exotiq.ai. If a funnel fails, restore the preceding known-good Netlify deploy or revert the release through Git, then repeat the checks.
5. **Evidence • Growth and operations.** Reconcile the next genuine booking against Calendly and the next genuine inquiry against Netlify and the receiving inbox. Compare qualified demos per eligible visit, show rate and trial activation by source and device. Use the corrected events for a fresh baseline. Monitor field p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 over a 28-day window. Ask operators to find their price, inspect a handoff and book without coaching. Include a keyboard and screen-reader walkthrough on real devices. Close the final scoring gap only after these checks.

## Release candidate review

**9.25 / 10 provisionally.** The component scores in table order are 8.8, 9.5, 9.5, 9.5, 10 and 8. This is a weighted editorial assessment. It leaves half a point to the target for operator testing, qualified conversions, actual lead delivery and field performance. The 9.75 target is a decision rule, not an external award.

| Visitor path | Change and proof |
|---|---|
| First visit and product tour | One responsive hero request. The next screen offers six inspectable operating decisions. Reviewed at phone, tablet and desktop widths with and without the consent prompt. |
| Direct booking | The live demo storefront displays the same $5,500 daily rate as the renter example. It is separate from the Drive Exotiq community site. The footer points to the [verified company profile](https://www.linkedin.com/company/driveexotiq). |
| Pricing and plans | Annual and monthly estimates share one model. Tests include 1, 15, 16, 50, 51 and 60 cars, zero demand, negative scenarios, and custom quotes. |
| Booking and contact | The calendar exposed available times. Both lead transports were exercised with simulated acknowledgements and rejection. The investor path stays on the form when delivery fails. A thank-you refresh emits no new booking. The voice widget reached its call control. |
| Privacy and navigation | Checked consent changes, withdrawal, GPC, keyboard navigation, menu resize, zoom and five scrollable tables. Legal wording was preserved. |
| Search and education | Six Journal articles, shareable filters, template download, comparisons, solution pages and archives included in browser checks. All 42 indexable URLs matched the sitemap. |
| Engineering | Node 24 and Astro 7 passed a clean install, typecheck, static generation and build audit. npm reported zero known vulnerabilities at the time of the run. Chromium checked 44 pages at two sizes. The journey suites ran in Chromium, WebKit and Firefox. |

The live domain uses a direct Netlify upload. The GitHub workflow tests the source separately. Check that the public domain serves the release candidate, because CI alone cannot establish that. Preserve the previous deploy until the production smoke tests finish.
