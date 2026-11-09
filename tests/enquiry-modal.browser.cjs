/* Dialog tests intercept all API calls; no real enquiries are sent. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.LANDING_URL || 'http://127.0.0.1:5173';
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  try {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    let postMode = 'success';
    const posts = [];
    await context.route('**/*', route => {
      const request = route.request(), url = new URL(request.url());
      if (url.hostname === 'api.oxfordstudycenter.com') {
        if (request.method() === 'POST') {
          posts.push(request.postDataJSON());
          return route.fulfill({ status: postMode === 'error' ? 500 : 200, json: { success: postMode !== 'error' } });
        }
        return route.fulfill({ json: { data: [] } });
      }
      if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const output = path.join(process.cwd(), '.tmp/enquiry-review');
    await fs.mkdir(output, { recursive: true });
    async function open(width) {
      if (width <= 540) await page.getByRole('button', { name: 'Open menu', exact: true }).click();
      await page.getByRole('button', { name: 'Enquire Now', exact: true }).click();
      const dialog = page.getByRole('dialog', { name: 'Enquire about OWEOC courses' });
      await dialog.waitFor();
      return dialog;
    }
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + '/');
      const dialog = await open(width);
      assert.equal(new URL(page.url()).pathname, '/');
      assert.equal(await dialog.locator('a[href="tel:+919447260668"]').count(), 1);
      assert.equal(await dialog.locator('a[href^="mailto:"], .ow-contact-aside, .ow-faqs').count(), 0);
      const layout = await dialog.locator('.ow-enquiry-panel').evaluate(el => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, bottom: r.bottom, viewport: innerWidth, height: innerHeight }; });
      assert.ok(layout.left >= 0 && layout.right <= width && layout.bottom <= layout.height);
      await page.waitForFunction(() => document.body.style.overflow === 'hidden');
      await dialog.getByRole('button', { name: 'Close enquiry', exact: true }).focus();
      await page.keyboard.press('Shift+Tab');
      assert.equal(await dialog.evaluate(el => el.contains(document.activeElement)), true);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Close enquiry');
      if (width === 390 || width === 1440) await page.screenshot({ path: path.join(output, 'modal-' + width + '.png') });
      if (width === 390 && process.env.AXE_PATH) {
        await page.addScriptTag({ path: process.env.AXE_PATH });
        const violations = await page.evaluate(async () => (await axe.run('.ow-enquiry-portal', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })));
        assert.deepEqual(violations, []);
      }
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('dialog').count(), 0);
      assert.equal(await page.evaluate(() => document.body.style.overflow), '');
      assert.equal(await page.evaluate(() => document.activeElement.matches('.ow-header-cta, .ow-menu-button')), true);
    }
    await page.goto(base + '/contact');
    const dialog = await open(1440);
    const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id));
    assert.equal(new Set(ids).size, ids.length, 'Page and modal fields need unique IDs');
    await dialog.getByLabel('First name').fill('Test');
    await dialog.getByLabel('Last name').fill('Enquiry');
    await dialog.getByLabel('Email address').fill('test@example.invalid');
    await dialog.getByLabel('Subject').fill('Test course enquiry');
    await dialog.getByLabel('Message *', { exact: true }).fill('Test-only enquiry; no production request.');
    postMode = 'error';
    const start = Date.now();
    await dialog.getByRole('button', { name: 'Send Message', exact: true }).click();
    await dialog.getByRole('button', { name: 'Sending your message…' }).waitFor();
    await dialog.locator('.ow-contact-toast--error').waitFor();
    assert.ok(Date.now() - start >= 2900);
    assert.equal(await dialog.getByLabel('First name').inputValue(), 'Test');
    postMode = 'success';
    await dialog.getByRole('button', { name: 'Send Message', exact: true }).click();
    await dialog.getByRole('heading', { name: 'Message sent.' }).waitFor();
    assert.equal(posts.length, 2);
    assert.equal(posts[1].submission_type, 'contact');
    assert.equal(await dialog.locator('.ow-contact-toast--success').count(), 1);
    await dialog.getByRole('button', { name: 'Close enquiry', exact: true }).click();
    assert.equal(await page.getByRole('heading', { name: 'Send us a Message' }).count(), 1);
    await open(1440);
    await page.locator('.ow-enquiry-overlay').click({ position: { x: 5, y: 5 } });
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.deepEqual(errors, []);
    console.log('Enquiry checks passed: five widths, phone-only contact details, keyboard trap, focus restoration, body scroll lock, unique form IDs, three-second loading, failure/retry/success and backdrop dismissal.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
