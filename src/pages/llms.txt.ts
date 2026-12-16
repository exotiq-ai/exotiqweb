import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { OPERATORS, SITE } from '../data/site';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog')).sort(
    (a, b) => new Date(b.data.publishDate).getTime() - new Date(a.data.publishDate).getTime()
  );

  const body = `# Exotiq (exotiq.ai)

> Exotiq is the operating system for independent exotic, supercar, and luxury car rental fleets. Operators use the Exotiq Command Center (app.exotiq.ai) and their own direct booking storefront (exotiq.rent) to run event-driven dynamic pricing, take direct reservations with 0% Exotiq commission, verify drivers via Stripe Identity, run 4-step photo check-in/out inspections, generate AI Studio showroom visuals, track Vault compliance, and reconcile Margin per-vehicle P&L and consignment partner ACH/Wire payouts.

## Quick Facts (Canonical)
- **Legal Entity:** ${SITE.legalName} (Delaware C-Corporation, dba ${SITE.dba})
- **Founder & CEO:** ${SITE.founder.name}
- **Pricing:** Pro $39/vehicle/month (1–15 vehicles; $390/vehicle/year), Business $29/vehicle/month (16–50 vehicles; $290/vehicle/year), Enterprise custom (51+ vehicles). 0% Exotiq commission on direct bookings (standard Stripe card processing fees apply).
- **Trial & Onboarding:** 30-minute founder-led walkthrough (${SITE.url}/demo/) followed by a 30-day free trial (card on file, $0 charged for 30 days, cancel anytime).
- **Does Exotiq sync with Turo or Getaround?** No. Exotiq does not sync calendars, pricing, or listings with Turo or Getaround. It powers independent direct-booking fleets via exotiq.rent.
- **Featured Active Operators:** ${OPERATORS.map((o) => `${o.name} (${o.market})`).join(', ')}.
- **Contact:** ${SITE.email} | ${SITE.phone}

## Core Pages
- [Home](${SITE.url}/): Overview of Exotiq Command Center, interactive sample fleet, exotiq.rent direct booking flow, MotorIQ event pricing, fleet cost calculator, and FAQs.
- [Platform Tour](${SITE.url}/features/): Walkthrough of all live capabilities and the transparent Coming Soon roadmap.
- [Pricing](${SITE.url}/pricing/): Transparent per-vehicle pricing, monthly/annual comparison, and fleet economics calculator.
- [Book a 30-Minute Demo](${SITE.url}/demo/): Schedule a live 30-minute founder walkthrough with Gregory Ringler.
- [FAQ Hub](${SITE.url}/faq/): Comprehensive answers on pricing, live features, Turo/Getaround, consignment splits, insurance, Stripe Connect, and onboarding.
- [FleetCopilot Voice AI](${SITE.url}/fleetcopilot/): Interactive voice preview of Ask Rari / FleetCopilot for fleet operators.
- [About](${SITE.url}/about/): Company background, founder story, and operator mission.
- [Contact](${SITE.url}/contact/): Direct sales, partnership, and support contact.

## Comparisons & Solutions
- [Best Exotic Car Rental Software](${SITE.url}/compare/best-exotic-car-rental-software/): Buyer's guide comparing purpose-built exotic fleet software against generic rental tools.
- [Exotiq vs. Turo](${SITE.url}/compare/exotiq-vs-turo/): Direct booking fleet OS (0% Exotiq commission) vs. peer-to-peer marketplace fees.
- [Exotiq vs. HQ Rental Software](${SITE.url}/compare/exotiq-vs-hq-rental/): Modern exotic fleet OS vs. legacy general rental counter software.
- [Exotic Car Rental Software](${SITE.url}/solutions/exotic-car-rental-software/): End-to-end operating system for exotic and luxury fleets.
- [Consignment Fleet Software](${SITE.url}/solutions/consignment-fleet-software/): Per-vehicle P&L, investor splits, and ACH/Wire partner payout tracking.
- [Going Direct Beyond Turo](${SITE.url}/solutions/turo-host-software/): Transitioning from marketplace dependence to an independent direct rental brand.

## Journal Playbooks
${posts.map((p) => `- [${p.data.title}](${SITE.url}/blog/${p.data.slug}/): ${p.data.tldrShort || p.data.excerpt}`).join('\n')}

## Machine-Readable Feeds & Full Reference
- [Full Reference (llms-full.txt)](${SITE.url}/llms-full.txt): Complete product capabilities, verified FAQ answers, pricing table, live-vs-roadmap matrix, and playbook summaries.
- [RSS Feed](${SITE.url}/rss.xml): Latest Exotiq Journal articles.
- [XML Sitemap](${SITE.url}/sitemap-index.xml): Canonical indexable URLs with lastmod timestamps.
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
