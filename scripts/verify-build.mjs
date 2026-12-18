#!/usr/bin/env node
/**
 * Post-build automated verification for exotiq.ai static output (dist/).
 * Checks:
 *  1. Every expected route & legal/compare/blog page exists in dist/
 *  2. True 404.html and sitemap-index.xml exist; /dmca is absent
 *  3. Every HTML page has exactly one <h1>, a valid <title>, <meta description>, and canonical link
 *  4. No page emits duplicate Organization JSON-LD schemas
 *  5. Zero forbidden/stale claims across all built HTML and public txt files
 *     (e.g., Denver Exotic Rental Cars, Turo/Getaround sync claims, DMCA placeholder, hello@exotiq.com)
 *  6. Asset & JS payload budgets remain lean
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { parse } from 'parse5';

const DIST = path.resolve('dist');
const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

if (!fs.existsSync(DIST)) {
  console.error('❌ dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

// 1. Required routes & artifacts
const requiredFiles = [
  'index.html',
  'features/index.html',
  'pricing/index.html',
  'demo/index.html',
  'thanks/demo/index.html',
  'fleetcopilot/index.html',
  'about/index.html',
  'contact/index.html',
  'investors/index.html',
  'faq/index.html',
  'blog/index.html',
  'blog/ai-pricing-vs-manual-pricing-for-rental-fleets/index.html',
  'blog/turo-dynamic-pricing-playbook-2026/index.html',
  'blog/how-to-move-exotic-car-rental-fleet-from-turo-to-direct-bookings/index.html',
  'blog/exotic-car-consignment-split-and-partner-payout-guide/index.html',
  'blog/event-based-pricing-for-exotic-car-rentals-f1-art-basel/index.html',
  'compare/best-exotic-car-rental-software/index.html',
  'compare/exotiq-vs-turo/index.html',
  'compare/exotiq-vs-hq-rental/index.html',
  'solutions/exotic-car-rental-software/index.html',
  'solutions/consignment-fleet-software/index.html',
  'solutions/turo-host-software/index.html',
  'terms/index.html',
  'website-terms/index.html',
  'privacy/index.html',
  'cookies/index.html',
  'sms-terms/index.html',
  '404.html',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'rss.xml',
  'robots.txt',
  'llms.txt',
  'llms-full.txt',
];

for (const rel of requiredFiles) {
  const full = path.join(DIST, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing required build output: dist/${rel}`);
  }
}

// Ensure /dmca is NOT published until Copyright Office filing is complete
if (fs.existsSync(path.join(DIST, 'dmca/index.html')) || fs.existsSync(path.join(DIST, 'dmca.html'))) {
  fail('dist/dmca must NOT be published until U.S. Copyright Office filing is completed.');
}

// 2. Walk all files in dist/
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));

// Forbidden regressions in built HTML & AI txt files
const forbiddenPatterns = [
  { label: 'Removed operator (Denver Exotic Rental Cars)', regex: /denver exotic rental cars/i },
  { label: 'Unfiled DMCA placeholder', regex: /\[DMCA Designated Agent\]/i },
  { label: 'Wrong email domain (hello@exotiq.com)', regex: /hello@exotiq\.com/i },
  { label: 'Broken Enterprise Calendly 404 link', regex: /calendly\.com\/exotiq\/enterprise/i },
  {
    label: 'Affirmative Turo sync claim',
    regex: /(?<!not\s)(?<!no\s)(?<!never\s)(?<!does exotiq\s)(?<!doesn't\s)\b(?:syncs|integrates|connects)\s+(?:directly\s+)?with\s+turo\b/i,
  },
  {
    label: 'Affirmative Getaround sync claim',
    regex: /(?<!not\s)(?<!no\s)(?<!never\s)(?<!does exotiq\s)(?<!doesn't\s)\b(?:syncs|integrates|connects)\s+(?:directly\s+)?with\s+getaround\b/i,
  },
  {
    label: 'Legacy Turo/Getaround sync feature bullet',
    regex: /\b(?:real-time|two-way|2-way|automated)\s+(?:turo|getaround)\s+sync\b/i,
  },
  { label: 'External Google Fonts stylesheet request', regex: /fonts\.googleapis\.com/i },
  {
    label: 'Stale 0% commission/fee promise (removed per pricing strategy)',
    regex: /(?:^|[^0-9])0%\s*(?:<[^>]+>\s*)*(?:exotiq\s+|direct\s+|booking\s+|platform\s+|marketplace\s+)*(?:commission|fee|fees)\b/i,
  },
  {
    label: 'Stale zero/no commission promise (removed per pricing strategy)',
    regex: /\b(?:zero|no)\s+(?:direct\s+|booking\s+|exotiq\s+|platform\s+)*(?:booking\s+)?commission\b|\bcommission[- ]free\b|\bexotiq\s+(?:takes|charges)\s+(?:no|zero)\s+commission\b/i,
  },
  {
    label: 'Stale "0%" inside Direct booking commission row',
    regex: /direct booking commission[\s\S]{0,120}(?:^|[^0-9])0%(?![0-9])/i,
  },
];

const origin = 'https://exotiq.ai';
const pages = new Map();
const routes = new Set();
const titles = new Set();
const assets = new Set(allFiles.map((file) => '/' + path.relative(DIST, file).split(path.sep).join('/')));

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes || []) yield* elements(child);
}
function attr(node, key) {
  return node.attrs.find((a) => a.name === key)?.value;
}
function visibleText(node) {
  if (!node || node.attrs?.some(({ name, value }) => name === 'aria-hidden' && value === 'true')) return '';
  return node.value ?? (node.childNodes || []).map(visibleText).join('');
}
function clean(text) {
  return text.replace(/\s+/g, ' ').trim();
}

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  const route = '/' + rel.replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');
  const tags = [...elements(parse(html))];
  const getTags = (name) => tags.filter((el) => el.tagName === name);
  const meta = (name) => getTags('meta').filter((el) =>
    attr(el, 'name') === name || attr(el, 'property') === name
  ).map((el) => attr(el, 'content'));
  const ids = tags.map((el) => attr(el, 'id')).filter(Boolean);
  const links = new Set();
  if (new Set(ids).size !== ids.length) fail(rel + ': duplicate element IDs');
  for (const el of tags) {
    if (el.tagName === 'img' && attr(el, 'alt') === undefined) fail(rel + ': missing image alt attribute');
    if (el.tagName === 'a') links.add(attr(el, 'href'));
    if (el.tagName === 'link' && attr(el, 'rel') !== 'canonical') {
      if (attr(el, 'href')) links.add(attr(el, 'href'));
      const imgSrcset = attr(el, 'imagesrcset');
      if (imgSrcset) {
        for (const source of imgSrcset.split(',')) links.add(source.trim().split(/\s+/)[0]);
      }
    }
    if (attr(el, 'src')) links.add(attr(el, 'src'));
    const srcset = attr(el, 'srcset');
    if (srcset && !srcset.includes('data:')) {
      for (const source of srcset.split(',')) links.add(source.trim().split(/\s+/)[0]);
    }
  }
  links.add(meta('og:image')[0]);
  links.add(meta('twitter:image')[0]);
  pages.set(route, { ids: new Set(ids), links });

  if (getTags('h1').length !== 1) fail(rel + ': expected exactly one h1');
  const title = clean(visibleText(getTags('title')[0]));
  if (!title || titles.has(title)) fail(rel + ': title missing or reused');
  titles.add(title);
  if (meta('description').length !== 1 || !meta('description')[0]?.trim()) fail(rel + ': invalid description');
  const noindex = route === '/404.html' || route === '/thanks/demo/' || route.startsWith('/blog/tag/');
  if (meta('robots').length !== 1 || /\bnoindex\b/i.test(meta('robots')[0]) !== noindex) {
    fail(rel + ': unexpected robots directive');
  }
  if (!noindex) {
    routes.add(origin + route);
    const alternates = getTags('link').filter((el) => attr(el, 'rel') === 'alternate');
    const hasEnUs = alternates.some((el) => attr(el, 'hreflang') === 'en-US' && attr(el, 'href') === origin + route);
    const hasXDef = alternates.some((el) => attr(el, 'hreflang') === 'x-default' && attr(el, 'href') === origin + route);
    if (!hasEnUs || !hasXDef) fail(rel + ': missing en-US or x-default hreflang alternate');
  }
  if (!meta('og:image:alt')[0]?.trim()) fail(rel + ': missing og:image:alt');
  const canonicals = getTags('link').filter((el) => attr(el, 'rel') === 'canonical');
  if (canonicals.length !== 1 || attr(canonicals[0], 'href') !== origin + route ||
      meta('og:url')[0] !== origin + route) {
    fail(rel + ': canonical and og:url must match ' + origin + route);
  }

  const schemas = [];
  for (const node of getTags('script').filter((el) => attr(el, 'type') === 'application/ld+json')) {
    try {
      schemas.push(JSON.parse(visibleText(node)));
    } catch (err) {
      fail(rel + ': invalid JSON-LD (' + err.message + ')');
    }
  }
  const ofType = (type) => schemas.filter((schema) => schema['@type'] === type);
  if (ofType('Organization').length > 1) fail(rel + ': duplicate Organization JSON-LD');
  for (const { itemListElement } of ofType('BreadcrumbList')) {
    const crumbs = itemListElement.map((item) => item.item);
    if (crumbs.at(-1) !== origin + route || new Set(crumbs).size !== crumbs.length) {
      fail(rel + ': duplicate or incorrect breadcrumb URL');
    }
    crumbs.forEach((url) => links.add(url));
  }
  // Compare visible questions and answers with the actual JSON-LD, not just its presence.
  const details = getTags('details').filter((el) => attr(el, 'data-faq') !== undefined);
  const questions = ofType('FAQPage').flatMap((schema) => schema.mainEntity);
  if (details.length !== questions.length) fail(rel + ': visible and structured FAQ counts differ');
  questions.forEach((item, i) => {
    const nodes = details[i] ? [...elements(details[i])] : [];
    const text = (tag) => clean(visibleText(nodes.find((el) => el.tagName === tag)));
    if (text('summary') !== clean(item.name) || text('p') !== clean(item.acceptedAnswer.text)) {
      fail(rel + ': FAQ differs from JSON-LD for ' + item.name);
    }
  });
  for (const { label, regex } of forbiddenPatterns) {
    if (regex.test(html)) fail(rel + ': matched forbidden pattern — ' + label);
  }
}

const redirectLinks = new Set();
for (const [route, { links }] of pages) {
  for (const link of links) {
    if (!link || link === '#' || !URL.canParse(link, origin + route)) {
      fail(route + ': missing or invalid link ' + link);
      continue;
    }
    const { origin: host, pathname, hash } = new URL(link, origin + route);
    if (host !== origin || assets.has(pathname)) continue;
    const target = pages.get(pathname) ?? pages.get(pathname + '/');
    if (!target) fail(route + ': broken internal link ' + link);
    else if (hash && !target.ids.has(decodeURIComponent(hash.slice(1)))) fail(route + ': missing anchor ' + link);
    if (!pages.has(pathname) && target) redirectLinks.add(pathname);
  }
}
if (redirectLinks.size) fail('Use trailing slashes to avoid Netlify 301 redirects: ' + [...redirectLinks].join(', '));

// Each indexable page must appear exactly once, using its actual final URL.
const locations = (name) => [...fs.readFileSync(path.join(DIST, name), 'utf8')
  .matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (assets.has('/sitemap-index.xml')) {
  const included = new Set();
  for (const map of locations('sitemap-index.xml')) {
    const url = new URL(map);
    if (url.origin !== origin || !assets.has(url.pathname)) {
      fail('Invalid sitemap reference: ' + map);
      continue;
    }
    const mapXml = fs.readFileSync(path.join(DIST, url.pathname), 'utf8');
    const urlBlocks = [...mapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    for (const block of urlBlocks) {
      if (!/<lastmod>[^<]+<\/lastmod>/.test(block[1])) {
        fail('Sitemap entry missing <lastmod>: ' + block[1].slice(0, 100));
      }
    }
    for (const entry of locations(url.pathname)) {
      if (!routes.has(entry) || included.has(entry)) fail('Unexpected or duplicate sitemap URL: ' + entry);
      included.add(entry);
    }
  }
  for (const entry of routes) if (!included.has(entry)) fail('Missing from sitemap: ' + entry);
}

// Verify /terms preserves #renter-terms and #operator-terms anchors
const termsHtml = fs.existsSync(path.join(DIST, 'terms/index.html'))
  ? fs.readFileSync(path.join(DIST, 'terms/index.html'), 'utf8')
  : '';
if (!termsHtml.includes('id="renter-terms"') || !termsHtml.includes('id="operator-terms"')) {
  fail('terms/index.html: missing required #renter-terms or #operator-terms anchor IDs');
}

// Verify rss.xml and dynamic llms*.txt contain live blog posts
const rssXml = fs.existsSync(path.join(DIST, 'rss.xml')) ? fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8') : '';
if (!rssXml.includes('<rss version="2.0"') || !rssXml.includes('how-to-move-exotic-car-rental-fleet-from-turo-to-direct-bookings')) {
  fail('rss.xml: missing valid RSS 2.0 header or newly published playbook');
}
const llmsTxt = fs.existsSync(path.join(DIST, 'llms.txt')) ? fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8') : '';
if (!llmsTxt.includes('consignment-fleet-software') || !llmsTxt.includes('/faq/')) {
  fail('llms.txt: missing newly published /faq/ or consignment-fleet-software references');
}
for (const txtName of ['llms.txt', 'llms-full.txt', 'ai-content.txt', 'ai-training-content.txt', 'agents.txt', 'rss.xml']) {
  const full = path.join(DIST, txtName);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  for (const { label, regex } of forbiddenPatterns) {
    if (regex.test(content)) {
      fail(`${txtName}: matched forbidden pattern — ${label}`);
    }
  }
}

// 3. Asset & JS size budget summary
const jsFiles = allFiles.filter((f) => f.endsWith('.js'));
let coreJsGzip = 0;
let lazyJsGzip = 0;
for (const f of jsFiles) {
  const buf = fs.readFileSync(f);
  const gz = zlib.gzipSync(buf).length;
  const name = path.basename(f);
  // PostHog is dynamically imported only after analytics consent
  if (name.toLowerCase().includes('posthog') || (name.startsWith('module.') && buf.includes('posthog'))) {
    lazyJsGzip += gz;
  } else {
    coreJsGzip += gz;
  }
}

const totalDistBytes = allFiles.reduce((acc, f) => acc + fs.statSync(f).size, 0);
const largestFiles = allFiles
  .map((f) => ({ rel: path.relative(DIST, f), bytes: fs.statSync(f).size }))
  .sort((a, b) => b.bytes - a.bytes)
  .slice(0, 8);

if (coreJsGzip > 25 * 1024) {
  warn(`Core first-load JS gzip is ${(coreJsGzip / 1024).toFixed(1)} KB (target < 25 KB)`);
}

console.log(`\n📊 Exotiq Astro Build Verification`);
console.log(`   Indexable pages  : ${routes.size}`);
console.log(`   HTML pages built : ${htmlFiles.length}`);
console.log(`   Core JS (gzip)   : ${(coreJsGzip / 1024).toFixed(2)} KB`);
console.log(`   Lazy JS (gzip)   : ${(lazyJsGzip / 1024).toFixed(2)} KB (consent-gated PostHog)`);
console.log(`   Total dist/ size : ${(totalDistBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`   Largest built assets:`);
for (const item of largestFiles) {
  console.log(`     - ${item.rel} (${(item.bytes / 1024).toFixed(1)} KB)`);
}

if (warnings.length > 0) {
  console.log('\n⚠️  Warnings:');
  for (const w of warnings) console.log(`   - ${w}`);
}

if (errors.length > 0) {
  console.error(`\n❌ Verification failed with ${errors.length} error(s):`);
  for (const e of errors) console.error(`   - ${e}`);
  process.exit(1);
}

console.log('\n✅ All Exotiq build, SEO, content-guard, and asset checks passed!\n');
