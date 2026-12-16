// Verify visitor paths with real browser events. No posts, outbound calls or analytics.
import assert from 'node:assert/strict';
import { chromium, webkit, firefox } from 'playwright';

const engine = process.env.BROWSER || 'chromium';
const origin = new URL(process.env.BASE_URL || 'http://localhost:4321').origin;
const browser = await ({ chromium, webkit, firefox })[engine].launch(
  engine === 'firefox' ? { executablePath: process.env.FIREFOX_PATH } : {}
);
const page = await browser.newPage({
  baseURL: origin, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block',
});
page.setDefaultTimeout(10000);
await page.route('**/*', route => {
  const request = route.request();
  if (request.method() === 'GET' && new URL(request.url()).origin === origin) return route.continue();
  return route.abort();
});
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const current = () => new URL(page.url());
async function follow(selector, path) {
  const link = page.locator(selector).first();
  await Promise.all([page.waitForURL(url => url.pathname === path), link.click()]);
  await page.locator('main h1').waitFor();
}
const menu = page.locator('#mobile-nav-drawer');
const trigger = page.locator('#mobile-menu-toggle');
async function resize(width, height) {
  await page.setViewportSize({ width, height });
}
try {
  await page.goto('/');
  await page.locator('#cb-essential').click();
  const photo = page.locator('.hero-photo img');
  await photo.evaluate(img => img.decode());
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource')
    .filter(entry => entry.name.includes('koenigsegg-regera')).length), 1, 'One hero request on initial load');
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    await resize(width, height);
    const left = await page.locator('.hero-demo').boundingBox();
    const right = await page.locator('.hero-tour').boundingBox();
    assert.ok(left.y + left.height < height && right.x + right.width <= width + 1, 'Hero actions visible at ' + width);
    const nav = await page.locator('#nav-pill').evaluate(el => el.scrollWidth - el.clientWidth);
    assert.ok(nav <= 1, 'Header clipped at ' + width);
  }
  await page.locator('.hero-tour').click();
  await page.waitForURL('**/#command-center');
  assert.ok((await page.locator('#tour-title').boundingBox()).y > 78);
  await page.locator('[data-track-cta="intro_economics_click"]').click();
  await page.waitForURL('**/#economics');
  await follow('#economics a[href="/pricing/"]', '/pricing/');
  await follow('header a[aria-label="exotiq home"]', '/');
  await follow('.hero-demo', '/demo/');
  await page.locator('#calendly-direct-fallback').waitFor();
  await resize(320, 480);
  await trigger.click();
  await menu.waitFor({ state: 'visible' });
  for (let i = 0; i < 11; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await menu.evaluate(el => el.contains(document.activeElement) || document.activeElement === document.body));
  }
  await menu.locator('button').focus();
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.id === 'mobile-menu-toggle');
  await trigger.click();
  await resize(1000, 800);
  await menu.waitFor({ state: 'hidden' });
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'hidden');
  await resize(375, 688);
  await trigger.click();
  await follow('#mobile-nav-drawer a[href="/blog/"]', '/blog/');
  const cards = page.locator('[data-blog-card]:visible');
  const search = page.locator('#blog-search');
  await search.waitFor();
  const count = await cards.count();
  assert.ok(count > 0);
  for (const btn of await page.locator('[data-cat-btn]').all()) {
    await btn.click();
    assert.equal(await btn.getAttribute('aria-pressed'), 'true');
    const category = await btn.getAttribute('data-cat-btn');
    assert.ok(await cards.count() > 0);
    if (category !== 'all') assert.ok(await cards.evaluateAll((els, cat) => els.every(el => el.dataset.cat === cat), category));
  }
  await search.fill('unmatched-sample-34958');
  await page.locator('#blog-empty').waitFor();
  assert.equal(await cards.count(), 0);
  await page.locator('#blog-reset').click();
  assert.equal(await cards.count(), count);
  await search.fill('dynamic pricing');
  assert.ok(await cards.count() > 0 && await cards.count() < count);
  await page.reload();
  await search.waitFor();
  assert.equal(await search.inputValue(), 'dynamic pricing');
  const story = cards.first().locator('h2 a');
  const path = await story.getAttribute('href');
  await follow('[data-blog-card]:visible h2 a', path);
  const tag = await page.locator('main a[href^="/blog/tag/"]').first().getAttribute('href');
  await follow('main a[href^="/blog/tag/"]', tag);
  assert.ok(await page.locator(`main a[href="${path}"]`).count());
  await follow('body > footer a[href="/cookies/"]', '/cookies/');
  await page.locator('main [data-open-cookie-settings]').click();
  await page.locator('#cookie-modal').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#cookie-modal').waitFor({ state: 'hidden' });
  await follow('body > footer a[href="/terms/"]', '/terms/');
  await page.locator('#operator-terms').waitFor();
  await page.locator('#renter-terms').waitFor();
  await page.goto('/404.html');
  await follow('main a[href="/"]', '/');
  assert.equal(current().pathname, '/');
  assert.deepEqual(errors, []);
  console.log(engine + ' • first visit, responsive CTA, tour, cost, demo, navigation, Journal, policies, recovery passed');
} finally {
  await browser.close();
}
