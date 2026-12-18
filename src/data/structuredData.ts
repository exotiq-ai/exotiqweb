import { SITE, PRICING_TIERS, type FAQItem } from './site';

export const IDS = {
  org: `${SITE.url}/#organization`,
  website: `${SITE.url}/#website`,
  software: `${SITE.url}/#software`,
  founder: `${SITE.url}/#founder`,
} as const;

// Netlify serves directory routes with a trailing slash. Use the final URL for
// the canonical, Open Graph and structured data, even when given a bare path.
export function pageUrl(path: string) {
  const url = new URL(path, SITE.url);
  if (url.origin === SITE.url && !url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) {
    url.pathname += '/';
  }
  return url.href;
}

// Custom quotes have no public price. Include published monthly & annual offers with unit specs.
const monthlyOffers = PRICING_TIERS.flatMap((plan) =>
  plan.monthlyPrice === null
    ? []
    : [
        {
          '@type': 'Offer',
          name: `${plan.name} (Monthly)`,
          price: plan.monthlyPrice,
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: pageUrl('/pricing'),
          description: `Per vehicle per month for ${plan.vehicleRange}. ${plan.tagline}`,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: plan.monthlyPrice,
            priceCurrency: 'USD',
            unitCode: 'MON',
            unitText: 'vehicle per month',
            referenceQuantity: {
              '@type': 'QuantitativeValue',
              value: 1,
              unitText: 'vehicle',
            },
          },
        },
      ]
);

export const founderSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': IDS.founder,
  name: SITE.founder.name,
  jobTitle: SITE.founder.role,
  worksFor: { '@id': IDS.org },
  url: pageUrl('/about'),
  knowsAbout: [
    'Exotic car rental operations',
    'Luxury fleet management',
    'Dynamic event pricing',
    'Direct booking storefronts',
    'Vehicle consignment and partner payouts',
  ],
};

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': IDS.org,
  name: SITE.name,
  alternateName: ['Exotiq', 'Exotiq AI', 'Drive Exotiq'],
  legalName: SITE.legalName,
  url: `${SITE.url}/`,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE.url}/icon-512.png`,
    width: 512,
    height: 512,
  },
  image: SITE.ogImage,
  description:
    'Exotiq builds the agentic operating system for exotic and luxury car rental fleets. Exotiq Command Center powers operator workflows (dynamic event pricing, bookings, CRM, 4-step photo inspections, Vault compliance, Margin partner payouts, and FleetCopilot AI), connected to Drive Exotiq on the renter side.',
  foundingDate: '2024',
  founder: { '@id': IDS.founder },
  areaServed: {
    '@type': 'Country',
    name: 'United States',
  },
  knowsAbout: [
    'Exotic car rental software',
    'Luxury fleet management',
    'Event-driven dynamic pricing',
    'Direct rental booking storefronts',
    'Vehicle consignment accounting',
    'Rental fleet compliance management',
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '1001 S Main St #6709',
    addressLocality: 'Kalispell',
    addressRegion: 'MT',
    postalCode: '59901',
    addressCountry: 'US',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: SITE.email,
      telephone: '+1-970-343-9634',
      availableLanguage: ['English'],
      url: pageUrl('/demo'),
    },
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'support@exotiq.ai',
      availableLanguage: ['English'],
      url: pageUrl('/contact'),
    },
  ],
  sameAs: [SITE.linkedin, SITE.twitter, SITE.storefrontUrl, SITE.communityUrl],
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': IDS.website,
  name: SITE.name,
  alternateName: 'Exotiq AI',
  url: `${SITE.url}/`,
  description: 'The agentic operating system for exotic and luxury rental fleets.',
  publisher: { '@id': IDS.org },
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
  '@id': IDS.software,
  name: 'Exotiq Command Center',
  alternateName: 'Exotiq',
  description:
    'Agentic operating system for exotic and luxury car rental operators: MotorIQ event demand pricing, Drive Exotiq / exotiq.rent renter booking experience, Stripe Connect, Stripe Identity verification, 4-step photo inspections, AI Studio image rendering, Margin per-vehicle P&L, consignment partner payouts, Vault compliance, and FleetCopilot AI.',
  url: `${SITE.url}/`,
  applicationCategory: 'BusinessApplication',
  applicationSubCategory: 'Car Rental & Fleet Management Software',
  operatingSystem: 'Web browser (desktop and mobile)',
  softwareVersion: '2026',
  screenshot: SITE.ogImage,
  audience: {
    '@type': 'BusinessAudience',
    audienceType: 'Exotic, supercar, and luxury car rental fleet operators',
  },
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'USD',
    lowPrice: Math.min(...monthlyOffers.map(({ price }) => price)),
    highPrice: Math.max(...monthlyOffers.map(({ price }) => price)),
    offerCount: monthlyOffers.length,
    offers: monthlyOffers,
    description:
      'Monthly software rates per vehicle ($39/car/mo for 1–15 vehicles, $29/car/mo for 16–50 vehicles). Annual billing saves 2 months. Enterprise pricing is available by request for 51+ vehicles. Standard payment processing fees apply; any Drive Exotiq service terms are covered during your demo.',
  },
  featureList: [
    'Executive Morning Briefing & Pulse live fleet operations',
    'MotorIQ Event Demand Engine with historical event backtesting',
    'Confidence-scored dynamic pricing & date-specific event quotes',
    'Connected renter booking experience (exotiq.rent / Drive Exotiq)',
    'Stripe Connect payments & security deposit authorization',
    'Stripe Identity driver verification',
    '4-step digital check-in/check-out with timestamped photo inspections',
    'Mobile Ops Mode for lot staff & turnaround tracking',
    'AI Studio signature dark-floor showroom image rendering',
    'Margin per-vehicle P&L & consignment partner ACH/Wire payouts',
    'Vault compliance tracking & expiration alerts',
    'FleetCopilot & Ask Rari voice AI operations assistant',
  ],
  provider: { '@id': IDS.org },
  author: { '@id': IDS.org },
};

export const pricingProductSchema = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Exotiq Command Center',
  description:
    'Exotiq Command Center fleet software with a 30-day free trial after onboarding (card on file, $0 charged for 30 days). Pro is $39/car/mo (1–15 vehicles), Business is $29/car/mo (16–50 vehicles), Enterprise is custom.',
  brand: { '@type': 'Brand', name: SITE.name },
  category: 'Software > Business & Productivity Software > Fleet Management Software',
  url: pageUrl('/pricing'),
  image: SITE.ogImage,
  offers: monthlyOffers,
};

export function webPageSchema(opts: {
  url: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'WebPage',
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.name,
    description: opts.description,
    inLanguage: 'en-US',
    isPartOf: { '@id': IDS.website },
    about: { '@id': IDS.software },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '[data-aeo-answer]'],
    },
  };
}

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

export function howToSchema(opts: {
  name: string;
  description: string;
  totalTime?: string;
  steps: Array<{ name: string; text: string }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: opts.name,
    description: opts.description,
    ...(opts.totalTime ? { totalTime: opts.totalTime } : {}),
    step: opts.steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function itemListSchema(opts: {
  name: string;
  items: Array<{ name: string; url: string; description?: string }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: opts.name,
    numberOfItems: opts.items.length,
    itemListElement: opts.items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: pageUrl(item.url),
      ...(item.description ? { description: item.description } : {}),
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
  category?: string;
  tags?: string[];
  wordCount?: number;
}) {
  const url = pageUrl(`/blog/${post.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    headline: post.title,
    description: post.description,
    url,
    inLanguage: 'en-US',
    image: {
      '@type': 'ImageObject',
      url: SITE.ogImage,
      width: 1200,
      height: 630,
    },
    datePublished: `${post.publishDate}T00:00:00Z`,
    dateModified: `${post.updatedDate || post.publishDate}T00:00:00Z`,
    ...(post.category ? { articleSection: post.category } : {}),
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(', ') } : {}),
    ...(post.wordCount ? { wordCount: post.wordCount } : {}),
    author:
      post.authorName === SITE.founder.name
        ? { '@id': IDS.founder, '@type': 'Person', name: post.authorName }
        : { '@type': 'Person', name: post.authorName },
    publisher: {
      '@id': IDS.org,
      '@type': 'Organization',
      name: SITE.legalName,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE.url}/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
    about: [
      { '@type': 'Thing', name: 'Exotic car rental fleet operations' },
      { '@type': 'Thing', name: 'Fleet management software' },
    ],
  };
}
