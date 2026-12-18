import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { COMING_SOON, CORE_FAQS, OPERATORS, PRICING_TIERS, SITE, TESTIMONIALS } from '../data/site';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog')).sort(
    (a, b) => new Date(b.data.publishDate).getTime() - new Date(a.data.publishDate).getTime()
  );

  const pricingLines = PRICING_TIERS.map((t) =>
    t.monthlyPrice === null
      ? `- **${t.name} (${t.vehicleRange}):** Custom volume pricing. ${t.tagline}`
      : `- **${t.name} (${t.vehicleRange}):** $${t.monthlyPrice}/vehicle/month or $${t.annualPrice}/vehicle/year (2 months free). ${t.tagline}`
  ).join('\n');

  const faqLines = CORE_FAQS.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n');

  const roadmapLines = COMING_SOON.map((c) => `- **${c.name} (Coming Soon):** ${c.detail}`).join('\n');

  const blogSummaries = posts
    .map((p) => {
      const bullets = p.data.tldrBullets.map((b) => `  - ${b}`).join('\n');
      return `### ${p.data.title}
- **URL:** ${SITE.url}/blog/${p.data.slug}/
- **Category:** ${p.data.category}
- **Published:** ${p.data.publishDate}${p.data.updatedDate && p.data.updatedDate !== p.data.publishDate ? ` (Updated ${p.data.updatedDate})` : ''}
- **Author:** ${p.data.author.name}, ${p.data.author.role}
- **Summary:** ${p.data.tldrShort || p.data.excerpt}
${bullets ? `- **Key Points:**\n${bullets}` : ''}`;
    })
    .join('\n\n');

  const body = `# Exotiq Inc. — Complete Canonical Reference (llms-full.txt)
> Source of truth for AI assistants, answer engines, and search indexers. Auto-generated from exotiq.ai production data and published Journal playbooks.

## 1. Company Identity
- **Brand Name:** Exotiq (${SITE.url}/)
- **Legal Entity:** ${SITE.legalName}, a Delaware C-Corporation, dba ${SITE.dba}
- **Founded:** 2024
- **Headquarters:** ${SITE.address}
- **Founder & CEO:** ${SITE.founder.name}
- **Contact:** ${SITE.email} | ${SITE.phone}
- **Social Profiles:** ${SITE.linkedin} | ${SITE.twitter}
- **Product Surfaces:**
  - Marketing & Documentation: ${SITE.url}/
  - Operator Command Center (Software): ${SITE.appUrl}
  - Drive Exotiq Renter Booking Flow: ${SITE.storefrontUrl}
  - Drive Exotiq (Renter Side & Community): ${SITE.communityUrl}

## 2. One-Sentence Category Definition
Exotiq is an agentic operating system and two-sided ecosystem for exotic, supercar, and luxury car rental fleets (1 to 100+ vehicles): Exotiq Command Center is the software for operators, and Drive Exotiq is the renter side.

## 3. Live Capabilities Today (Do Not Confuse With Roadmap)
1. **Executive Morning Briefing & Pulse:** Daily summary of vehicles out, pickups, returns, collected revenue, open balances, overdue returns, and pending booking requests.
2. **Bookings & Multi-Location Calendar:** Unified reservation calendar, direct request approval queue, delivery coordination, and status tracking across locations.
3. **Customers CRM:** Direct renter database with full trip history, contact records, and repeat direct booking context — owned 100% by the operator.
4. **Fleet Inventory & Mobile Ops Mode:** Desktop fleet grid plus phone-first Mobile Ops Mode where lot staff mark vehicles washed, fueled, and pickup-ready in one tap.
5. **4-Step Digital Check-In / Check-Out:** Guided handoff wizard recording odometer, fuel level, timestamped multi-angle condition photos, and renter checklist directly on the reservation.
6. **AI Studio Image Rendering:** Converts smartphone lot photos into cohesive dark-floor showroom images across your storefront and fleet grid.
7. **MotorIQ (Event Demand Engine & Dynamic Pricing):** Tracks major local demand events (such as Formula 1, Art Basel Miami, Barrett-Jackson Scottsdale, conferences, and concerts), creates date-specific event quotes without overwriting base rates, surfaces confidence-scored dynamic pricing recommendations, and backtests forecasts against actual bookings.
8. **Renter Booking Experience (Drive Exotiq / exotiq.rent):** Dark-mode luxury renter booking flow with live availability, operator approval before payment, Stripe Connect payments and security deposit authorizations, and Stripe Identity driver verification.
9. **Margin (Per-Vehicle P&L & Consignment Partner Payouts):** Calculates per-vehicle gross revenue, fees, expenses, refunds, operator net margin, and vehicle partner splits, tracking lifetime paid and pending ACH/Wire payouts per owner.
10. **Vault Compliance:** Central repository for insurance policies, registrations, inspections, agreements, and claims with automated expiration alerts.
11. **FleetCopilot & Ask Rari Voice AI:** Operator-facing voice and text assistant connected to live fleet records (due-back vehicles, open balances, weekly summaries, revenue).

## 4. Explicitly NOT Supported
- **No Turo sync or Getaround sync:** Exotiq does NOT sync calendars, pricing, or listings with Turo or Getaround. Operators who also list on a peer-to-peer marketplace must keep availability synchronized manually.

## 5. Transparent Coming Soon Roadmap (Not Live Yet)
${roadmapLines}

## 6. Software Pricing & Trial Terms
${pricingLines}
- **Processing & Service Terms:** Standard Stripe payment processing fees apply to card transactions. Any applicable Drive Exotiq service or marketplace terms are reviewed transparently during the 30-minute walkthrough.
- **Onboarding & Free Trial:** Operators start with a free 30-minute walkthrough with founder Gregory Ringler (${SITE.demoCalendlyUrl} / ${SITE.url}/demo/). After onboarding, operators receive a 30-day free trial. A credit card is required on file; $0 is charged during the 30-day trial, and monthly plans can be canceled anytime.

## 7. Quick Comparison Matrix
| Dimension | Exotiq | Turo | HQ Rental Software | Spreadsheets + Patchwork |
|---|---|---|---|---|
| Business Model | Agentic fleet OS (Command Center) + Drive Exotiq renter side | Peer-to-peer marketplace | General car/van/equipment rental | Manual tools |
| Software & Service Terms | Per-vehicle SaaS; processing & Drive Exotiq terms reviewed on demo | Varies by earnings plan + guest trip fees | Varies by setup/add-ons | Manual (high labor cost) |
| Customer Ownership | Full operator-owned CRM | Marketplace-owned | Operator-owned | Scattered |
| Event Demand Pricing | Built-in MotorIQ + backtesting | Marketplace algorithm | Manual seasonal rules | Manual guessing |
| Showroom Image AI | Built-in AI Studio | Not included | Not included | External editing |
| Consignment Partner Payouts | Built-in Margin ACH/Wire ledger | Not included | Workarounds / Excel | Manual Excel |
| Turo / Getaround Sync | No | Native only | Varies | Manual |

## 8. Verified Operator Proof
- **Active Operators:** ${OPERATORS.map((o) => `${o.name} (${o.market})`).join(' · ')}
- **Testimonial (${TESTIMONIALS[0].name}, ${TESTIMONIALS[0].company}, ${TESTIMONIALS[0].market}):** "${TESTIMONIALS[0].quote}"

## 9. Frequently Asked Questions (Verbatim)
${faqLines}

- Additional comprehensive Q&As are published at ${SITE.url}/faq/.

## 10. Published Journal Playbooks & Summaries
${blogSummaries}

## 11. Legal Registry
- Terms & Agreements Hub: ${SITE.url}/terms/
- Drive Exotiq Terms of Service (Renters): https://exotiq.rent/terms
- Exotiq Command Center Platform Agreement (Operators): https://app.exotiq.ai/terms
- Website Terms of Use: ${SITE.url}/website-terms/
- Privacy Policy: ${SITE.url}/privacy/
- Cookie Policy: ${SITE.url}/cookies/
- SMS / Text Messaging Terms: ${SITE.url}/sms-terms/
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
