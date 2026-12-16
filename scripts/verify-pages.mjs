// Test the directory routes produced by the build, including non-indexable pages.
// Block third parties and all writes. Dedicated scripts exercise integration boundaries.
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const origin = new URL(process.env.BASE_URL || 'http://localhost:4321').origin;
const pages = readdirSync('dist', { recursive: true }).filter(name => name.endsWith('.html'))
  .map(name => '/' + name.replaceAll('\\', '/').replace(/index\.html$/, ''));
if (!pages.includes('/') || pages.length < 40) throw new Error('Run a complete production build first.');
const widths = [320, 1440];
const queue = widths.flatMap(width => pages.map(path => ({ path, width })));
const problems = [];
const browser = await chromium.launch();
async function worker() {
  const page = await browser.newPage({ baseURL: origin, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await page.route('**/*', route => {
    const req = route.request();
    if (req.method() === 'GET' && new URL(req.url()).origin === origin) return route.continue();
    return route.abort();
  });
  let current;
  const report = msg => problems.push([current, msg]);
  page.on('pageerror', e => report(e.message));
  page.on('response', r => {
    if (r.status() >= 400 && new URL(r.url()).origin === origin) report(r.status() + ' ' + r.url());
  });
  while (queue.length) {
    const { path, width } = queue.shift();
    current = width + ' ' + path;
    try {
      await page.setViewportSize({ width, height: width === 320 ? 680 : 900 });
      const result = await page.goto(path, { waitUntil: 'load' });
      if (result.status() !== 200 || new URL(page.url()).pathname !== path) report('Expected direct HTTP 200 at ' + path);
      if (await page.locator('main h1:visible').count() !== 1) report('Expected one visible heading');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(async img => {
          img.loading = 'eager';
          try { await img.decode(); } catch { /* Report broken currentSrc below. */ }
        }));
      });
      for (const issue of await page.evaluate(() => {
        const issues = [];
        for (const image of document.images) if (image.currentSrc && !image.naturalWidth) issues.push(image.currentSrc);
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('Page scrolls horizontally');
        // Body overflow clipping can conceal broken layouts, so inspect actual text too.
        for (const el of document.querySelectorAll('main *, header *, body > footer *')) {
          if (!el.offsetWidth || el.closest('dialog, .sr-only, [hidden], [aria-hidden=true]') ||
              ![...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim())) continue;
          // Responsive visually-hidden labels deliberately occupy a clipped pixel.
          if (el.offsetWidth <= 1 && getComputedStyle(el).position === 'absolute') continue;
          let parent = el.parentElement;
          while (parent && !['auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) parent = parent.parentElement;
          if (parent) continue;
          const box = el.getBoundingClientRect();
          if (box.right > innerWidth + 2 || box.left < -2 || el.scrollWidth > el.clientWidth + 3 && el.clientWidth) {
            issues.push('Clipped text ' + el.tagName + ' ' + el.textContent.trim().slice(0, 65));
          }
        }
        return issues;
      })) report(issue);
      await page.addScriptTag({ path: axe });
      const findings = await page.evaluate(async () => {
        const results = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        });
        return results.violations.map(v => [v.id, v.nodes.length, v.nodes[0].html.slice(0, 130), v.nodes[0].failureSummary.slice(0, 200)]);
      });
      for (const finding of findings) report(finding);
    } catch (error) { report(error.message); }
  }
  await page.close();
}
try {
  await Promise.all(Array.from({ length: 3 }, worker));
} finally {
  await browser.close();
}
console.log(`${pages.length} routes × ${widths.length} widths • ${problems.length} findings`);
for (const problem of problems) console.error(JSON.stringify(problem));
if (problems.length) process.exitCode = 1;
