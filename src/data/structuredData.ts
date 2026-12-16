import { SITE, type FAQItem } from './site';

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  alternateName: 'Exotiq',
  legalName: SITE.legalName,
  url: `${SITE.url}/`,
  logo: `${SITE.url}/brand/exotiq-lockup-horizontal-white.svg`,
  description:
    'The operating system for exotic and luxury car rental fleets. Dynamic event pricing, direct bookings, photo check-in/out, compliance, partner payouts, and AI operations in one command center.',
  foundingDate: '2024-01-01',
  founders: [
    {
      '@type': 'Person',
      name: SITE.founder.name,
      jobTitle: SITE.founder.role,
    },
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '1001 S Main St #6709',
    addressLocality: 'Kalispell',
    addressRegion: 'MT',
    postalCode: '59901',
    addressCountry: 'US',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: SITE.email,
    availableLanguage: 'English',
  },
  sameAs: [SITE.linkedin, SITE.twitter],
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE.name,
  url: `${SITE.url}/`,
  description: 'The operating system for exotic and luxury rental fleets.',
  publisher: {
    '@type': 'Organization',
    name: SITE.name,
    url: `${SITE.url}/`,
  },
  inLanguage: 'en-US',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE.url}/blog?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export const softwareApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Exotiq Command Center',
  description:
    'Fleet operating system for exotic and luxury car rental operators: MotorIQ event demand pricing, direct booking storefront (exotiq.rent), Stripe Connect, Stripe Identity verification, 4-step photo inspections, AI Studio image rendering, Margin per-vehicle P&L, consignment partner payouts, Vault compliance, and FleetCopilot AI.',
  url: `${SITE.url}/`,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, iOS, Android',
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'USD',
    lowPrice: '29',
    highPrice: '39',
    offerCount: '3',
    availability: 'https://schema.org/InStock',
    priceValidUntil: '2027-12-31',
    description:
      'Per-vehicle pricing with all capabilities included: Pro $39/vehicle/mo (1–15 vehicles), Business $29/vehicle/mo (16–50 vehicles), Enterprise custom (51+). 0% commission on direct bookings.',
  },
  featureList: [
    'Executive Morning Briefing & Pulse live fleet operations',
    'MotorIQ Event Demand Engine with historical event backtesting',
    'Confidence-scored dynamic pricing & date-specific event quotes',
    'Direct booking storefront (exotiq.rent) with 0% commission',
    'Stripe Connect payments & security deposit authorization',
    'Stripe Identity driver verification',
    '4-step digital check-in/check-out with timestamped photo inspections',
    'Mobile Ops Mode for lot staff & turnaround tracking',
    'AI Studio signature dark-floor showroom image rendering',
    'Margin per-vehicle P&L & consignment partner ACH/Wire payouts',
    'Vault compliance tracking & expiration alerts',
    'FleetCopilot & Ask Rari voice AI operations assistant',
  ],
  screenshot: SITE.ogImage,
  author: {
    '@type': 'Organization',
    name: SITE.legalName,
  },
};

export const pricingProductSchema = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Exotiq Command Center',
  description:
    'Per-vehicle operating system for exotic and luxury car rental fleets. All capabilities included, 0% direct booking commission, 30-day free trial after onboarding.',
  brand: { '@type': 'Brand', name: SITE.name },
  url: `${SITE.url}/pricing`,
  image: SITE.ogImage,
  offers: [
    {
      '@type': 'Offer',
      name: 'Pro',
      price: '39',
      priceCurrency: 'USD',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      url: `${SITE.url}/pricing`,
      description: '$39/vehicle/month (1–15 vehicles). All capabilities included. Annual billing saves 2 months.',
    },
    {
      '@type': 'Offer',
      name: 'Business',
      price: '29',
      priceCurrency: 'USD',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      url: `${SITE.url}/pricing`,
      description: '$29/vehicle/month (16–50 vehicles). Volume rate with white-glove migration and up to 5 locations.',
    },
    {
      '@type': 'Offer',
      name: 'Enterprise',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: `${SITE.url}/pricing`,
      description: 'Custom volume pricing for fleets of 51+ vehicles with unlimited locations and dedicated SLA.',
    },
  ],
};

export function breadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Always pass the exact FAQ items visibly rendered on the page. */
export function faqPageSchema(items: readonly FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function articleSchema(post: {
  title: string;
  description: string;
  slug: string;
  publishDate: string;
  updatedDate?: string;
  authorName: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    url: `${SITE.url}/blog/${post.slug}`,
    image: SITE.ogImage,
    datePublished: post.publishDate,
    dateModified: post.updatedDate || post.publishDate,
    author: {
      '@type': 'Person',
      name: post.authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.legalName,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE.url}/brand/exotiq-lockup-horizontal-white.svg`,
      },
    },
  };
}
