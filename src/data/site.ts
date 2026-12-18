/**
 * Single source of truth for exotiq.ai URLs, pricing, operator proof,
 * live capabilities, roadmap, and legal registry.
 */

export const SITE = {
  name: 'exotiq',
  legalName: 'Exotiq Inc.',
  dba: 'Drive Exotiq',
  url: 'https://exotiq.ai',
  appUrl: 'https://app.exotiq.ai',
  loginUrl: 'https://app.exotiq.ai/auth',
  storefrontUrl: 'https://exotiq.rent',
  communityUrl: 'https://driveexotiq.com',
  demoCalendlyUrl: 'https://calendly.com/hello-exotiq/30min',
  investorDeckUrl: 'https://summary.exotiq.ai',
  email: 'hello@exotiq.ai',
  phone: '+1 970.343.9634',
  phoneHref: 'tel:+19703439634',
  address: 'Exotiq Inc., 1001 S Main St #6709, Kalispell, MT 59901',
  linkedin: 'https://www.linkedin.com/company/driveexotiq',
  twitter: 'https://twitter.com/Exotiqai',
  twitterHandle: '@Exotiqai',
  ogImage: 'https://exotiq.ai/og-exotiq-ai.jpg',
  founder: {
    name: 'Gregory Ringler',
    role: 'Founder & CEO',
  },
} as const;

export interface OperatorProof {
  name: string;
  market: string;
  /** Drop-in SVG/PNG logo path under /logos/operators/ when supplied by founder. */
  logo?: string;
}

// Confirmed active operators (Denver Exotic Rental Cars removed per founder direction).
export const OPERATORS: OperatorProof[] = [
  { name: 'Revel + Roam', market: 'Westlake Village, CA' },
  { name: 'Ana Maria Exotics', market: 'Florida Gulf Coast' },
  { name: 'Exotics by The Bay', market: 'Tampa, FL' },
  { name: 'Dryvit', market: 'Exotic Fleet Partner' },
];

export const TESTIMONIALS = [
  {
    name: 'Ed',
    company: 'Revel + Roam',
    market: 'Westlake Village, CA',
    quote:
      'I tried three other platforms before exotiq. None of them got it right. exotiq did, from the start. I made the call to switch halfway through the demo, and a month later I am glad I did. The operational gains were immediate.',
  },
] as const;

export interface PricingTier {
  id: 'pro' | 'business' | 'enterprise';
  name: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  vehicleRange: string;
  label: string;
  popular?: boolean;
  tagline: string;
  inheritLabel?: string;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 39,
    annualPrice: 390,
    vehicleRange: '1–15 vehicles',
    label: 'MOST POPULAR',
    popular: true,
    tagline: 'Core tools to run and grow an independent exotic rental fleet.',
    features: [
      'Command Center dashboard & Pulse live operations',
      'MotorIQ Event Demand Engine & dynamic pricing',
      'Bookings calendar, Customers CRM & 4-step photo check-in/out',
      'Direct booking storefront (exotiq.rent) with Stripe Connect & ID verification',
      'AI Studio image rendering for cohesive showroom listings',
      'Margin per-vehicle P&L & vehicle partner payout tracking',
      'Vault compliance & expiration alerts',
      'FleetCopilot & Ask Rari voice AI assistant',
      'Up to 2 locations · Chat support (24hr)',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    monthlyPrice: 29,
    annualPrice: 290,
    vehicleRange: '16–50 vehicles',
    label: 'VOLUME RATE',
    tagline: 'Lower per-vehicle pricing as your fleet scales across locations and teams.',
    inheritLabel: 'Everything in Pro, plus:',
    features: [
      'Up to 5 locations',
      'Priority chat & phone support',
      'White-glove fleet migration & staff onboarding',
      'Team roles, permissions & Mobile Ops Mode',
      'Advanced Margin & partner payout exports',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: null,
    annualPrice: null,
    vehicleRange: '51+ vehicles',
    label: 'CUSTOM',
    tagline: 'Tailored infrastructure for multi-market fleets and flagship luxury groups.',
    inheritLabel: 'Everything in Business, plus:',
    features: [
      'Unlimited locations',
      'Dedicated operator success lead',
      'Custom pricing models & market backtesting',
      'API & custom accounting integrations',
      'Quarterly fleet profitability reviews & SLA',
    ],
  },
];

export const PLAN_DIFFERENCES = [
  { feature: 'Vehicles', pro: '1–15', business: '16–50', enterprise: '51+' },
  { feature: 'Locations', pro: 'Up to 2', business: 'Up to 5', enterprise: 'Unlimited' },
  { feature: 'All Core Capabilities', pro: 'Included', business: 'Included', enterprise: 'Included' },
  { feature: 'Renter Checkout (exotiq.rent)', pro: 'Included', business: 'Included', enterprise: 'Included' },
  { feature: 'Onboarding & Migration', pro: 'Founder-led', business: 'White-glove', enterprise: 'Dedicated team' },
  { feature: 'Support', pro: '24hr chat', business: 'Priority + phone', enterprise: 'Dedicated (1hr)' },
  { feature: 'Drive Exotiq Marketplace', pro: 'Eligible at launch', business: 'Eligible at launch', enterprise: 'Priority placement' },
  { feature: 'API & Custom SLA', pro: '—', business: '—', enterprise: 'Included (99.9%)' },
] as const;

export interface FAQItem {
  question: string;
  answer: string;
}

// Single source of truth rendered visibly AND mirrored 1:1 into FAQPage JSON-LD.
export const CORE_FAQS: FAQItem[] = [
  {
    question: 'What is the difference between Exotiq Command Center and Drive Exotiq?',
    answer:
      'Exotiq Command Center (app.exotiq.ai) is the agentic operating system for fleet operators—handling pricing, bookings, CRM, inspections, compliance, partner payouts, and FleetCopilot AI. Drive Exotiq (driveexotiq.com and exotiq.rent) is the renter side, powering the booking experience and expanding curated marketplace for participating fleets.',
  },
  {
    question: 'How do onboarding and the 30-day free trial work?',
    answer:
      'Start by booking a 30-minute walkthrough directly with our founder. We tailor the Command Center to your fleet, help migrate your vehicles and existing records, and activate your 30-day free trial (card on file, $0 charged for 30 days, cancel anytime before the trial ends).',
  },
  {
    question: 'How does per-vehicle pricing work?',
    answer:
      'Command Center software is priced per vehicle: Pro is $39 per vehicle per month for 1–15 vehicles ($390/vehicle/year billed annually), Business is $29 per vehicle per month for 16–50 vehicles ($290/vehicle/year billed annually), and Enterprise is custom for 51+ vehicles. Every plan includes the core fleet tools. Standard payment processing fees apply, and any applicable Drive Exotiq service terms are covered during your walkthrough.',
  },
  {
    question: 'Does Exotiq sync with Turo or Getaround?',
    answer:
      'No. You take direct bookings through your own exotiq.rent storefront. Stripe handles payments and identity verification. If you also list on a marketplace, you’ll need to keep availability in sync yourself.',
  },
  {
    question: 'What is live in the Command Center today versus coming soon?',
    answer:
      'You can manage rates, direct bookings, payments, identity checks, inspections, documents and owner payouts today. Planned additions include automated insurance checks, per-trip coverage, a renter concierge and the Drive Exotiq marketplace.',
  },
  {
    question: 'Can I track consignment vehicles and partner payouts?',
    answer:
      'Yes. Margin calculates per-vehicle gross revenue, platform fees, vehicle expenses, operator net margin, and vehicle partner splits — tracking lifetime paid and pending ACH or Wire payouts per owner.',
  },
  {
    question: 'Is there a long-term contract?',
    answer:
      'You can cancel a monthly plan at any time. Pro and Business annual plans cost the equivalent of ten monthly payments.',
  },
];

export const ROI_DEFAULTS = {
  defaultFleetSize: 15,
  minFleetSize: 1,
  maxFleetSize: 60,
  defaultDailyRate: 1200,
  minDailyRate: 500,
  maxDailyRate: 2500,
  utilizationPct: 45,
  pricingLiftPct: 9,
} as const;

export const COMING_SOON = [
  {
    name: 'Insurance Verification',
    detail: 'Automated renter personal policy verification before keys leave the lot.',
  },
  {
    name: 'Embedded Insurance',
    detail: 'Native per-trip coverage built directly into the exotiq.rent checkout flow.',
  },
  {
    name: 'Rari AI Renter Concierge',
    detail: '24/7 branded AI concierge answering renter questions and trip logistics.',
  },
  {
    name: 'Drive Exotiq Marketplace',
    detail: 'A place for renters to discover cars from participating fleets.',
  },
] as const;

// Legal Hub registry — canonical URLs preserved from docs/legal/POLICY_ALIGNMENT_HANDOFF_2026-10.md
// Note: /dmca is intentionally omitted until U.S. Copyright Office Designated Agent filing is complete.
export interface LegalDocument {
  docId: string;
  title: string;
  url: string;
  version?: string;
  effective?: string;
}

export const RENTER_TERMS: LegalDocument = {
  docId: 'terms',
  title: 'Drive Exotiq Terms of Service',
  url: 'https://exotiq.rent/terms',
  version: '2.0.0',
  effective: 'October 6, 2026',
};

export const OPERATOR_TERMS: LegalDocument = {
  docId: 'operator-terms',
  title: 'Exotiq Command Center Platform Agreement',
  url: 'https://app.exotiq.ai/terms',
  effective: 'September 16, 2026',
};

export const SITE_DOCUMENTS: LegalDocument[] = [
  { docId: 'website-terms', title: 'Website Terms of Use', url: '/website-terms/' },
  { docId: 'privacy', title: 'Privacy Policy', url: '/privacy/' },
  { docId: 'cookies', title: 'Cookie Policy', url: '/cookies/' },
  { docId: 'sms', title: 'SMS and Text Messaging Policy', url: '/sms-terms/' },
];

export const LEGAL_CONTACTS = {
  support: 'support@exotiq.ai',
  legal: 'legal@exotiq.ai',
  privacy: 'privacy@exotiq.ai',
} as const;
