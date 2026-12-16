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
  'blog/index.html',
  'blog/ai-pricing-vs-manual-pricing-for-rental-fleets/index.html',
  'blog/turo-dynamic-pricing-playbook-2026/index.html',
  'compare/best-exotic-car-rental-software/index.html',
  'compare/exotiq-vs-turo/index.html',
  'compare/exotiq-vs-hq-rental/index.html',
  'solutions/exotic-car-rental-software/index.html',
  'solutions/turo-host-software/index.html',
  'terms/index.html',
  'website-terms/index.html',
  'privacy/index.html',
  'cookies/index.html',
  'sms-terms/index.html',
  '404.html',
  'sitemap-index.xml',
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
];

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');

  // Single <h1> check
  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length !== 1) {
    fail(`${rel}: expected exactly 1 <h1>, found ${h1Matches.length}`);
  }

  // Title, meta description, canonical
  if (!/<title>[^<]+<\/title>/i.test(html)) {
    fail(`${rel}: missing <title>`);
  }
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) {
    fail(`${rel}: missing meta description`);
  }
  if (!/<link\s+rel="canonical"\s+href="https:\/\/exotiq\.ai/i.test(html)) {
    fail(`${rel}: missing or invalid canonical URL`);
  }

  // No duplicate Organization JSON-LD
  const ldBlocks = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  let orgCount = 0;
  for (const m of ldBlocks) {
    try {
      const parsed = JSON.parse(m[1]);
      if (parsed['@type'] === 'Organization') orgCount++;
    } catch (err) {
      fail(`${rel}: invalid JSON-LD block (${err.message})`);
    }
  }
  if (orgCount > 1) {
    fail(`${rel}: duplicate Organization JSON-LD (${orgCount} found)`);
  }

  // Forbidden strings
  for (const { label, regex } of forbiddenPatterns) {
    if (regex.test(html)) {
      fail(`${rel}: matched forbidden pattern — ${label}`);
    }
  }
}

// Verify /terms preserves #renter-terms and #operator-terms anchors
const termsHtml = fs.existsSync(path.join(DIST, 'terms/index.html'))
  ? fs.readFileSync(path.join(DIST, 'terms/index.html'), 'utf8')
  : '';
if (!termsHtml.includes('id="renter-terms"') || !termsHtml.includes('id="operator-terms"')) {
  fail('terms/index.html: missing required #renter-terms or #operator-terms anchor IDs');
}

// Verify /thanks/demo is noindex
const thanksHtml = fs.existsSync(path.join(DIST, 'thanks/demo/index.html'))
  ? fs.readFileSync(path.join(DIST, 'thanks/demo/index.html'), 'utf8')
  : '';
if (!/noindex/i.test(thanksHtml)) {
  fail('thanks/demo/index.html: must contain noindex robots meta');
}

// Check public txt files for forbidden strings
for (const txtName of ['llms.txt', 'llms-full.txt', 'ai-content.txt', 'ai-training-content.txt', 'agents.txt']) {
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
  if (name.toLowerCase().includes('posthog') || buf.includes('posthog')) {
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
