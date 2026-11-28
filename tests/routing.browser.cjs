/* Root routes and legacy links, with all API requests intercepted. */
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.LANDING_URL || 'http://127.0.0.1:5173';
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    await context.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.hostname === 'api.oxfordstudycenter.com') return route.fulfill({ json: { data: [] } });
      if (!['localhost', '127.0.0.1'].includes(u.hostname)) return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + '/');
      await page.getByRole('heading', { name: /Turn your/ }).waitFor();
      assert.equal(new URL(page.url()).pathname, '/');
      const nav = page.getByRole('navigation', { name: 'Main navigation', includeHidden: true });
      assert.deepEqual(await nav.locator('a').allTextContents(), ['Home', 'About', 'Courses', 'Events', 'Gallery', 'Contact']);
      for (const [label, target] of [['Contact', '/contact'], ['About', '/about'], ['Courses', '/courses'], ['Events', '/events'], ['Gallery', '/gallery'], ['Home', '/']]) {
        if (width === 390) await page.getByRole('button', { name: 'Open menu' }).click();
        await nav.getByRole('link', { name: label, exact: true }).click();
        await page.waitForURL(base + target);
        await page.locator('h1').waitFor();
        assert.equal(await nav.locator('[aria-current="page"]').innerText(), label);
        if (width === 390) assert.equal(await page.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
      }
    }
    for (const [old, target] of [['/academy', '/'], ['/academy/contact?type=review', '/contact?type=review'], ['/academy/courses/category/Fashion%20Design?q=diploma', '/courses/category/Fashion%20Design?q=diploma'], ['/academy#courses', '/#courses'], ['/academy/news?tab=blog', '/news?tab=blog'], ['/events-gallery', '/events'], ['/events-gallery?tab=gallery', '/gallery']]) {
      await page.goto(base + old);
      await page.waitForURL(base + target);
      await page.locator('h1').waitFor();
    }
    await page.goto(base + '/');
    await page.waitForFunction(() => document.querySelector('link[rel="canonical"]')?.href === 'https://oxfordstudycenter.com/');
    assert.deepEqual(await page.locator('a[href^="/academy"]').allTextContents(), []);
    await page.getByRole('link', { name: 'View all categories' }).click();
    await page.waitForURL(base + '/courses/category/');
    const categoryCards = page.locator('.ow-category-list-card');
    assert.equal(await categoryCards.count(), 4);
    assert.deepEqual(await categoryCards.locator('h3').allTextContents(), ['Fashion Designing', 'Cosmetology', 'Information Technology', 'Others']);
    await categoryCards.filter({ hasText: 'Others' }).click();
    await page.waitForURL(base + '/courses/category/Others');
    const sitemap = await (await context.request.get(base + '/sitemap.xml')).text();
    assert.ok(sitemap.includes('<loc>https://oxfordstudycenter.com/</loc>'));
    assert.ok(!sitemap.includes('/academy'));
    assert.deepEqual(errors, []);
    console.log('Root routing checks passed: five-item navigation, mobile menu, active states, legacy queries/hash redirects, canonical URLs and sitemap.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
