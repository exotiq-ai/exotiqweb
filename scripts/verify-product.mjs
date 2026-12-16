// Exercise public product journeys without placing calls, booking meetings or sending analytics.
// LIVE_WIDGET=1 loads the real ElevenLabs widget and stops before starting a call.
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';

const engine = process.env.BROWSER || 'chromium';
const origin = new URL(process.env.BASE_URL || 'http://localhost:4321').origin;
const live = process.env.LIVE_WIDGET === '1';
const browser = await ({ chromium, firefox, webkit })[engine].launch({
  executablePath: engine === 'firefox' ? process.env.FIREFOX_PATH : undefined,
});
const failures = [];
const txt = async locator => (await locator.innerText()).trim();

async function checkPreviews(scope, page) {
  const dialog = page.locator('dialog.product-viewer');
  for (const link of await scope.locator('[data-product-preview]:visible').all()) {
    await link.scrollIntoViewIfNeeded();
    await page.waitForFunction(img => img.complete && img.naturalWidth > 0, await link.locator('img').elementHandle());
    await link.press('Enter');
    await dialog.waitFor({ state: 'visible' });
    const full = dialog.locator('img');
    await page.waitForFunction(img => img.complete && img.naturalWidth > 0, await full.elementHandle());
    assert.equal(await full.getAttribute('src'), await link.evaluate(a => a.href));
    assert.equal(await full.getAttribute('alt'), await link.locator('img').getAttribute('alt'));
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.ok(await link.evaluate(a => a === document.activeElement), 'Return focus to the preview link');
  }
}

async function checkFAQ(page) {
  const items = page.locator('details[data-faq]');
  assert.ok(await items.count() >= 6);
  for (const item of await items.all()) {
    const initial = await item.locator('p').isVisible();
    await item.locator('summary').press('Enter');
    assert.equal(await item.locator('p').isVisible(), !initial);
    await item.locator('summary').press('Space');
    assert.equal(await item.locator('p').isVisible(), initial);
  }
}

async function checkFleet(page, monthly) {
  const field = name => page.locator(`[data-fe-${name}]`);
  async function set(name, value) {
    await field(name).evaluate((input, value) => {
      input.value = String(value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  }
  const money = n => '$' + n.toLocaleString('en-US');
  await set('rate', 1200);
  await set('utilization', 45);
  await set('lift-pct', 9);
  for (const [cars, tier, year, month] of [
    [1, 'Pro', 390, 39], [15, 'Pro', 390, 39], [16, 'Business', 290, 29],
    [50, 'Business', 290, 29], [51, 'Enterprise'], [60, 'Enterprise'],
  ]) {
    await set('cars', cars);
    const lift = Math.round(cars * 365 * 1200 * 45 * 9 / 10000);
    const cost = cars * (monthly ? month * 12 : year);
    assert.ok((await txt(field('plan'))).startsWith(tier));
    assert.equal(await txt(field('cost')), year ? money(cost) : 'Custom');
    assert.equal(await txt(field('lift')), money(lift));
    assert.equal(await txt(field('net')), year ? money(lift - cost) : 'By quote');
    const demo = new URL(await field('cta').getAttribute('href'), origin);
    assert.equal(demo.pathname, '/demo/');
    assert.equal(demo.searchParams.get('fleet'), String(cars));
    assert.equal(demo.searchParams.get('rate'), '1200');
  }
  await field('rate').press('End');
  await field('utilization').press('End');
  await field('lift-pct').press('End');
  assert.equal(await txt(field('lift')), '$10,950,000');
  await field('cars').press('Home');
  await field('rate').press('Home');
  await field('lift-pct').press('Home');
  assert.equal(await txt(field('rate-out')), '$500');
  assert.equal(await txt(field('net')), monthly ? '-$468' : '-$390');
  await field('lift-pct').press('ArrowRight');
  await field('utilization').press('Home');
  assert.equal(await txt(field('lift')), '$0');
}

async function checkProduct(width) {
  const page = await browser.newPage({
    baseURL: origin, viewport: { width, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => failures.push(error.message));
  let widgetRequests = 0;
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() !== 'GET') return route.abort();
    if (url.origin === origin) return route.continue();
    if (url.href === 'https://elevenlabs.io/convai-widget/index.js') {
      if (++widgetRequests === 1) return route.abort();
      if (!live) return route.fulfill({
        contentType: 'application/javascript',
        body: `customElements.define('elevenlabs-convai', class extends HTMLElement {
          connectedCallback() { this.innerHTML = '<button>Start a call</button>'; }
        });`,
      });
    }
    if (live && (url.hostname === 'elevenlabs.io' || url.hostname.endsWith('.elevenlabs.io'))) return route.continue();
    return route.abort();
  });

  await page.goto('/');
  await page.locator('#cb-essential').press('Enter');
  await page.locator('#cookie-banner').waitFor({ state: 'hidden' });
  const stage = page.locator('[data-cc-stage]');
  const selected = stage.locator('[role=tab][aria-selected=true]');
  assert.equal(await stage.getByRole('tab').count(), 6);
  for (const [key, match] of Object.entries({
    briefing: /4,710/, demand: /Miami/, pricing: /1,225/, fleet: /Porsche/, margin: /11,120/, vault: /12 days/,
  })) {
    const tab = stage.locator(`[data-stage-btn="${key}"]`);
    await tab.click();
    assert.equal(await selected.getAttribute('data-stage-btn'), key);
    assert.equal(await stage.getByRole('tabpanel').getAttribute('data-stage-panel'), key);
    assert.match(await txt(stage.locator('[data-stage-desc-out]')), match);
    const preview = stage.getByRole('tabpanel');
    assert.ok(await preview.locator('[data-product-preview]:visible').count());
    await checkPreviews(preview, page);
  }
  for (const [key, id] of [['ArrowRight', 'briefing'], ['ArrowLeft', 'vault'], ['Home', 'briefing'], ['End', 'vault']]) {
    await selected.press(key);
    assert.equal(await selected.getAttribute('data-stage-btn'), id);
    assert.equal(await selected.evaluate(el => el === document.activeElement), true);
  }
  await checkPreviews(page.locator('main section:not(#command-center)'), page);
  for (const [key, lift] of Object.entries({ vegas: '39.6', scottsdale: '31.8', la: '24.0', miami: '24.4' })) {
    const button = page.locator(`[data-dw-city="${key}"]`);
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    const model = page.locator('[data-dw-model]:visible');
    assert.equal(await model.getAttribute('data-dw-model'), key);
    assert.equal(await model.locator('[data-dw-bar]').count(), 7);
    assert.ok((await txt(model.locator('[data-dw-quote]'))).includes('+' + lift + '%'));
  }
  for (const key of ['checkin', 'vault', 'rari', 'booking']) {
    const button = page.locator(`[data-wf="${key}"]`);
    await button.press('Space');
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    const example = page.locator('[data-wf-example]:visible');
    assert.equal(await example.getAttribute('data-wf-example'), key);
    assert.equal(await example.locator('li').count(), 3);
  }
  await checkFAQ(page);
  assert.equal(await page.locator('[data-fe-annual]').isChecked(), false);
  await checkFleet(page, true);
  await page.locator('[data-fe-annual]').press('Space');
  await checkFleet(page, false);

  await page.goto('/pricing/');
  for (const mode of ['annual', 'monthly', 'annual']) {
    const monthly = mode === 'monthly';
    const toggle = page.locator(`[data-billing-btn="${mode}"]`);
    await toggle.press('Enter');
    assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
    assert.deepEqual((await page.locator('[data-price-value]').allInnerTexts()).map(s => s.trim()), monthly ? ['$39', '$29'] : ['$390', '$290']);
    await checkFleet(page, monthly);
  }
  await page.locator('[data-fe-annual]').press('Space');
  assert.equal(await page.locator('[data-billing-btn="monthly"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await txt(page.locator('[data-price-value]').first()), '$39');
  const plans = await page.locator('[data-track-cta="pricing_card_demo_click"]').evaluateAll(links => links.map(link => new URL(link.href).searchParams.get('plan')));
  assert.deepEqual(plans, ['pro', 'business', 'enterprise']);
  await checkFAQ(page);

  await page.goto('/features/');
  const chapters = page.getByRole('navigation', { name: 'Platform tour' }).getByRole('link');
  assert.equal(await chapters.count(), 8);
  for (const link of await chapters.all()) {
    const hash = await link.getAttribute('href');
    await link.click();
    await page.waitForURL('**/' + hash);
    assert.ok(await page.locator(hash).getByRole('heading').first().isVisible());
  }
  assert.equal(await page.locator('[data-product-preview]').count(), 10);
  await checkPreviews(page.locator('main'), page);

  await page.goto('/fleetcopilot/');
  await checkPreviews(page.locator('main'), page);
  const voice = page.locator('#btn-launch-rari');
  assert.equal(widgetRequests, 0, 'Do not load voice before opt-in');
  await voice.click();
  await page.getByRole('button', { name: 'Retry voice demo' }).waitFor();
  assert.equal(await page.locator('elevenlabs-convai').count(), 0);
  await voice.click();
  await page.locator('elevenlabs-convai').getByRole('button', { name: /start a call/i }).waitFor();
  assert.equal(widgetRequests, 2);
  assert.ok(await voice.isDisabled());
  await page.close();
  console.log(`✓ ${engine} ${width}px: product preview, widgets, FAQ, pricing, calculator, features and ${live ? 'live' : 'stubbed'} voice controls`);
}

try {
  for (const width of [390, 1366]) await checkProduct(width);
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
