// Run against the built website or production. Never send a real lead, event, or booking.
// All writes, tracker requests and calendar responses are intercepted before network access.
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';

const base = new URL(process.env.BASE_URL || 'http://localhost:4321');
const engine = process.env.BROWSER || 'chromium';
const browser = await ({ chromium, firefox, webkit })[engine].launch({
  executablePath: engine === 'firefox' ? process.env.FIREFOX_PATH : undefined,
});
const requests = [];
const errors = [];
const events = [];
let responseStatus = 503;
let calendarBlocked = false;
let pixelLoads = 0;

async function openPage({ gpc = false, width = 390, height = 844 } = {}) {
  const page = await browser.newPage({
    baseURL: base.origin, viewport: { width, height }, serviceWorkers: 'block', reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  await page.exposeFunction('recordEvent', name => events.push(name));
  await page.addInitScript(enableGpc => {
    if (enableGpc) Object.defineProperty(navigator, 'globalPrivacyControl', { value: true });
    // Read the site's actual gtag calls before a confirmation navigation can unload the page.
    window.dataLayer = [];
    window.dataLayer.push = function (...values) {
      for (const value of values) if (value[0] === 'event') window.recordEvent(value[1]);
      return Array.prototype.push.apply(this, values);
    };
  }, gpc);
  await page.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Headers': 'apikey, authorization, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ headers });
    if (req.method() === 'POST' && (url.origin === base.origin || url.pathname.includes('/functions/v1/handle-'))) {
      const payload = req.postDataJSON();
      requests.push(payload.formData || payload);
      if (!responseStatus) return route.abort();
      if (url.origin === base.origin) {
        const id = payload['form-name'] === 'contact' ? 'contact-form' : 'investor-form';
        const body = responseStatus === 200 ? '<p>Thank you</p>' : `<form id='${id}' method='POST'></form>`;
        return route.fulfill({ status: responseStatus, contentType: 'text/html', body });
      }
      return route.fulfill({ status: responseStatus, json: { success: responseStatus === 200 }, headers });
    }
    if (req.method() !== 'GET') return route.abort();
    if (url.origin === base.origin) return route.continue();
    if (url.hostname === 'assets.calendly.com') {
      if (calendarBlocked) return route.abort();
      return route.fulfill({
        contentType: 'application/javascript',
        body: `const widget = document.getElementById('calendly-inline-container');
          const frame = document.createElement('iframe');
          frame.src = widget.dataset.url;
          widget.appendChild(frame);`,
      });
    }
    if (url.hostname === 'calendly.com') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<button id="schedule">Confirm</button><script>
          parent.postMessage({event:'calendly.event_type_viewed'}, '*');
          document.getElementById('schedule').onclick = () => {
            for (let i = 0; i < 2; i++) parent.postMessage({event:'calendly.event_scheduled'}, '*');
          };
        </script>`,
      });
    }
    if (url.hostname === 'connect.facebook.net') pixelLoads++;
    return route.fulfill({ body: '', contentType: req.resourceType() === 'script' ? 'application/javascript' : 'text/html', headers });
  });
  return page;
}

try {
  const page = await openPage({ width: 320, height: 480 });
  await page.goto('/contact/?utm_source=qa');
  const storedCampaign = () => page.evaluate(() => sessionStorage.getItem('exotiq_attribution'));
  const preferences = () => page.evaluate(() => JSON.parse(localStorage.getItem('exotiq_cookie_preferences')));
  const focused = () => page.evaluate(() => document.activeElement.id);
  assert.equal(await storedCampaign(), null);
  const buttons = await page.locator('#cookie-banner button').evaluateAll(els => els.map(el => el.offsetTop));
  assert.equal(new Set(buttons).size, 1);
  await page.locator('#cb-customize').focus();
  await page.keyboard.press('Enter');
  assert.equal(await focused(), 'cm-close');
  await page.keyboard.press('Escape');
  assert.equal(await focused(), 'cb-customize');
  assert.ok(await page.locator('#cookie-banner').isVisible());
  await page.click('#cb-accept');
  assert.equal(JSON.parse(await storedCampaign()).utm_source, 'qa');
  await page.waitForFunction(() => window.posthog?.has_opted_in_capturing());
  await page.locator('[data-open-cookie-settings]').last().click();
  await page.click('#cm-essential');
  await page.waitForFunction(() => window.posthog?.has_opted_out_capturing());
  assert.equal(await storedCampaign(), null);
  assert.equal((await preferences()).marketing, false);
  assert.deepEqual(await page.evaluate(() => window.fbq.queue.at(-1)), ['consent', 'revoke']);
  assert.equal(pixelLoads, 1);
  console.log('PASS 320px banner, keyboard cancel, acceptance and revocation, PostHog, Meta, campaign cleanup');

  await page.click('#contact-submit');
  assert.equal(requests.length, 0);
  await page.fill('#firstName', 'Test');
  await page.fill('#lastName', 'Operator');
  await page.fill('#email', 'test@example.invalid');
  await page.selectOption('#subject', 'partnership');
  await page.selectOption('#fleetSize', '51+');
  await page.fill('#message', 'Testing');
  await page.fill('#phone', 'x');
  assert.equal(await page.locator('#phone').evaluate(el => el.checkValidity()), false);
  await page.fill('#phone', '+1 (555) 123-4567');
  await page.check('#smsMkt');
  await page.fill('#phone', '');
  assert.ok(await page.locator('#sms-consent-group').isHidden());
  assert.ok(!(await page.isChecked('#smsMkt')));
  await page.fill('#phone', '+1 (555) 123-4567');
  await page.check('#smsTx');
  await page.click('#contact-submit');
  await page.waitForSelector('#contact-error');
  assert.equal(await focused(), 'contact-error');
  assert.equal(await page.inputValue('#message'), 'Testing');
  assert.equal(requests.length, 1);
  assert.equal(requests[0].fleetSize, '51+');
  assert.ok(requests[0].smsConsentTransactional);
  assert.ok(!requests[0].smsConsentMarketing);
  responseStatus = 200;
  await page.click('#contact-submit');
  await page.waitForSelector('#contact-success');
  assert.equal(await focused(), 'contact-success');
  assert.equal(requests.length, 2);
  assert.ok(!events.includes('contact_form'));
  assert.ok(!(await page.evaluate(() => window.fbq.queue.some(e => e[1] === 'Lead'))));
  console.log('PASS contact validation, SMS opt-in/reset, error with preserved input, retry, no post-revoke lead tracking');

  await page.goto('/investors/');
  assert.ok(await page.locator('#cookie-banner').isHidden());
  await page.locator('[data-open-cookie-settings]').last().click();
  await page.check('#cm-analytics');
  await page.click('#cm-save');
  await page.fill('#inv-name', 'Onlyname');
  await page.fill('#inv-email', 'test@example.invalid');
  await page.click('#inv-submit');
  assert.equal(requests.length, 2);
  await page.fill('#inv-name', 'Test Investor');
  for (const status of [503, 0, 201]) {
    responseStatus = status;
    await page.click('#inv-submit');
    await page.waitForSelector('#inv-error');
    assert.equal(await focused(), 'inv-error');
    assert.equal(new URL(page.url()).pathname, '/investors/');
  }
  assert.equal(requests.length, 5);
  assert.ok(!events.includes('investor_form'));
  responseStatus = 200;
  await page.click('#inv-submit');
  await page.waitForURL('https://summary.exotiq.ai/**');
  assert.equal(requests.length, 6);
  assert.equal(events.filter(e => e === 'investor_form').length, 1);
  await page.close();
  console.log('PASS investor validation, server rejection, offline retry and acknowledged deck navigation');

  const demo = await openPage({ gpc: true });
  calendarBlocked = true;
  await demo.goto('/demo/?fleet=999&rate=xyz&plan=fake&utm_campaign=qa');
  await demo.click('#cb-customize');
  assert.ok(await demo.isDisabled('#cm-marketing'));
  await demo.check('#cm-analytics');
  await demo.click('#cm-save');
  assert.ok(await demo.locator('#demo-context-pill').isHidden());
  await demo.getByText('Having trouble loading the calendar?').waitFor();
  const fallback = demo.locator('#calendly-fallback a');
  assert.equal(await fallback.getAttribute('href'), 'https://calendly.com/hello-exotiq/30min');
  await fallback.click({ trial: true });
  assert.equal(await demo.evaluate(() => sessionStorage.getItem('exotiq_attribution')), null);
  assert.equal(pixelLoads, 1);

  calendarBlocked = false;
  await demo.goto('/demo/?fleet=15&rate=1200&plan=pro');
  const pill = await demo.innerText('#demo-context-pill');
  for (const text of ['PRO', '15 vehicles', '$1,200/day']) assert.ok(pill.includes(text));
  await demo.locator('#calendly-fallback').waitFor({ state: 'hidden' });
  await demo.waitForFunction(() => window.posthog?.has_opted_in_capturing());
  await demo.evaluate(() => {
    window.dispatchEvent(new MessageEvent('message', {
      origin: 'https://calendly.com', source: window, data: { event: 'calendly.event_scheduled' },
    }));
  });
  assert.equal(new URL(demo.url()).pathname, '/demo/');
  await demo.frameLocator('#calendly-inline-container iframe').locator('#schedule').click();
  await demo.waitForURL('**/thanks/demo/');
  await demo.goto('/thanks/demo/?meeting=bogus&email=redacted');
  await demo.reload();
  assert.equal(new URL(demo.url()).search, '');
  assert.equal(events.filter(e => e === 'demo_booked').length, 1);
  assert.equal(pixelLoads, 1);
  console.log('PASS GPC, calendar fallback, valid context, foreign frame ignored, single booking, refresh and direct visits');
  assert.deepEqual(errors, []);
  console.log(`Conversion checks passed on ${base.origin} (${engine}). All writes, third-party responses and bookings simulated.`);
} finally {
  await browser.close();
}
