/* Contact feedback checks use intercepted requests; no real messages are sent. */
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.LANDING_URL || 'http://127.0.0.1:5173';
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    let mode = 'success';
    let posts = 0;
    await context.route('**/*', async route => {
      const request = route.request(), url = new URL(request.url());
      if (url.hostname === 'api.oxfordstudycenter.com') {
        if (request.method() === 'POST') {
          posts++;
          const current = mode;
          if (current === 'slow') await new Promise(resolve => setTimeout(resolve, 3800));
          return route.fulfill({ status: current === 'error' ? 500 : 200, json: { success: current !== 'error' } });
        }
        return route.fulfill({ json: { data: [] } });
      }
      if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    async function fill() {
      await page.locator('[name="first_name"]').fill('Test');
      await page.locator('[name="last_name"]').fill('Sender');
      await page.locator('[name="email"]').fill('test@example.com');
      await page.locator('[name="subject"]').fill('Test enquiry');
      await page.locator('textarea[name="description"]').fill('Test-only enquiry. Do not submit to a real backend.');
    }
    await page.goto(base + '/academy/contact');
    await fill();
    const start = Date.now();
    await page.getByRole('button', { name: 'Send Message', exact: true }).click();
    await page.waitForTimeout(2200);
    assert.equal(await page.getByRole('button', { name: 'Sending your message…' }).isDisabled(), true);
    assert.equal(await page.locator('.ow-contact-toast').count(), 0);
    assert.equal(await page.locator('[name="first_name"]').isDisabled(), true);
    assert.equal(posts, 1);
    await page.getByRole('heading', { name: 'Message sent.', exact: true }).waitFor();
    assert.ok(Date.now() - start >= 2900);
    assert.match(await page.locator('.ow-contact-toast [role="status"]').innerText(), /sent successfully/);
    assert.ok(await page.locator('.ow-contact-toast').evaluate(el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }));
    await page.getByRole('button', { name: 'Dismiss notification' }).click();
    assert.equal(await page.locator('.ow-contact-toast').count(), 0);
    await page.getByRole('button', { name: 'Send another message' }).click();
    await fill();
    await page.setViewportSize({ width: 1440, height: 900 });
    mode = 'error';
    await page.getByRole('button', { name: 'Send Message', exact: true }).click();
    await page.locator('.ow-contact-toast--error [role="alert"]').waitFor();
    assert.equal(await page.locator('[name="first_name"]').inputValue(), 'Test');
    assert.equal(await page.getByRole('button', { name: 'Send Message', exact: true }).isEnabled(), true);
    assert.equal(posts, 2);
    mode = 'slow';
    await page.getByRole('button', { name: 'Send Message', exact: true }).click();
    await page.waitForTimeout(3200);
    assert.equal(await page.getByRole('button', { name: 'Sending your message…' }).isDisabled(), true);
    assert.equal(await page.locator('.ow-contact-toast').count(), 0);
    await page.getByRole('heading', { name: 'Message sent.', exact: true }).waitFor();
    assert.equal(posts, 3);
    await page.waitForFunction(() => !document.querySelector('.ow-contact-toast'), null, { timeout: 8000 });
    assert.deepEqual(errors, []);
    console.log('Contact checks passed: minimum 3-second loading, slow-response handling, duplicate prevention, success/error toasts, retry, dismissal and auto-hide.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
