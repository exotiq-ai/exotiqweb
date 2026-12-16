import { SITE, PRICING_TIERS, type FAQItem } from './site';

// Netlify serves directory routes with a trailing slash. Use the final URL for
// the canonical, Open Graph and structured data, even when given a bare path.
export function pageUrl(path: string) {
  const url = new URL(path, SITE.url);
  if (url.origin === SITE.url && !url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) {
    url.pathname += '/';
  }
  return url.href;
}

// Custom quotes have no public price. Only include published monthly offers.
const monthlyOffers = PRICING_TIERS.flatMap((plan) => plan.monthlyPrice === null ? [] : [{
  '@type': 'Offer',
  name: plan.name,
  price: plan.monthlyPrice,
  priceCurrency: 'USD',
  url: pageUrl('/pricing'),
  description: `Per vehicle per month for ${plan.vehicleRange}. ${plan.tagline}`,
}]);

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  alternateName: 'Exotiq',
  legalName: SITE.legalName,
  url: `${SITE.url}/`,
  logo: `${SITE.url}/brand/exotiq-mark-black.svg`,
  description:
    'The operating system for exotic and luxury car rental fleets. Dynamic event pricing, direct bookings, photo check-in/out, compliance, partner payouts, and AI operations in one command center.',
  founder: [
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
      urlTemplate: `${SITE.url}/blog/?q={search_term_string}`,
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
  operatingSystem: 'Web',
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'USD',
    lowPrice: Math.min(...monthlyOffers.map(({ price }) => price)),
    highPrice: Math.max(...monthlyOffers.map(({ price }) => price)),
    offerCount: monthlyOffers.length,
    offers: monthlyOffers,
    description:
      'Monthly rates per vehicle. Enterprise pricing is available by request. Exotiq charges 0% commission on direct bookings.',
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
    'Fleet software with 0% direct booking commission and a 30-day free trial after onboarding. Enterprise pricing is available by request.',
  brand: { '@type': 'Brand', name: SITE.name },
  url: pageUrl('/pricing'),
  image: SITE.ogImage,
  offers: monthlyOffers,
};

export function breadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: pageUrl(item.url),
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
    url: pageUrl(`/blog/${post.slug}`),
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
        url: `${SITE.url}/brand/exotiq-mark-black.svg`,
      },
    },
  };
}
