/* GSAP and scrolling regression checks. Production API requests are intercepted. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.LANDING_URL || 'http://127.0.0.1:5173';
const courses = [
  { _id: 'motion-fashion-1', courseName: 'Test Fashion Programme', category: 'Fashion Design', duration: '1 year', mode: 'offline' },
  { _id: 'motion-fashion-2', courseName: 'Test Design Programme', category: 'Fashion Design', mode: 'online' },
  { _id: 'motion-beauty', courseName: 'Test Beauty Programme', category: 'Beauty & Cosmetology', mode: 'offline' },
];
let browser;
(async () => {
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'api.oxfordstudycenter.com') {
      const endpoint = url.pathname.replace('/api/', '');
      let data = [];
      if (endpoint === 'courses') data = courses;
      else if (endpoint === 'courses/categories/all') data = ['Fashion Design', 'Beauty & Cosmetology'];
      else if (endpoint.startsWith('courses/')) data = courses.find(course => course._id === endpoint.split('/').pop()) || [];
      return route.fulfill({ json: { success: true, data } });
    }
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return route.abort();
    return route.continue();
  });
  await context.addInitScript(() => {
    window.__motionStarts = [];
    new MutationObserver(records => records.forEach(record => {
      if (record.target.getAttribute('data-ow-motion') === 'revealing') window.__motionStarts.push(record.target.className);
    })).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-ow-motion'] });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const results = [];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '/academy');
    await page.waitForFunction(() => window.__motionStarts.some(name => name.includes('ow-hero-copy')));
    await page.waitForFunction(() => !document.querySelector('.ow-motion-revealing'));
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('lenis')), true);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    await page.mouse.move(width / 2, 300);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(80);
    const earlyScroll = await page.evaluate(() => scrollY);
    assert.ok(earlyScroll > 0 && earlyScroll < 320, 'Wheel input should ease gradually, rather than jump: ' + earlyScroll);
    await page.waitForFunction(() => Math.abs(scrollY - 360) < 4);
    await page.waitForTimeout(1300);
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - 360) < 4, 'Wheel distance should be reduced to 72%');
    await page.locator('.ow-hero .ow-actions a[href="#courses"]').click();
    await page.waitForFunction(() => {
      const target = document.getElementById('courses');
      return Math.abs(target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop)) < 4;
    });
    assert.ok(await page.evaluate(() => scrollY > 0));
    await page.waitForFunction(() => document.querySelector('.ow-header').classList.contains('is-scrolled'));
    await page.locator('.ow-course-card').first().waitFor();
    await page.waitForFunction(() => [...document.querySelectorAll('.ow-course-card')].some(card => card.dataset.owMotion === 'complete'));
    await page.getByRole('button', { name: 'Beauty & Cosmetology', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('.ow-course-card').length === 1);
    const course = page.locator('.ow-course-card');
    await course.getByRole('link', { name: 'View course: Test Beauty Programme', exact: true }).focus();
    assert.equal(await course.evaluate(element => getComputedStyle(element).opacity), '1');
    assert.equal(await course.evaluate(element => element.classList.contains('ow-motion-revealing')), false);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !document.querySelector('[data-ow-motion]') && !document.documentElement.classList.contains('lenis')); 
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    assert.equal(await course.evaluate(element => element.style.opacity), '');
    assert.equal(await course.evaluate(element => element.style.transform), '');
    await course.getByRole('link', { name: 'View course: Test Beauty Programme', exact: true }).click();
    await page.waitForURL('**/academy/course/motion-beauty');
    await page.getByRole('heading', { name: 'Test Beauty Programme', exact: true }).waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.equal(await page.locator('[data-ow-motion]').count(), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => document.querySelector('[data-ow-motion]'));
    await page.waitForFunction(() => !document.querySelector('.ow-motion-revealing'));
    await page.getByRole('button', { name: 'Enroll Now', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.classList.contains('lenis-stopped'));
    const lockedPosition = await page.evaluate(() => scrollY);
    await page.mouse.move(5, 400);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => scrollY), lockedPosition);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.documentElement.classList.contains('lenis-stopped'));
    results.push({ width, wheelEasing: 'passed', modalScrollLock: 'passed', entranceAnimations: 'passed', dynamicCards: 'passed', sectionScrolling: 'passed', focusVisibility: 'passed', reducedMotionToggle: 'passed', routeCleanup: 'passed' });
  }
  assert.deepEqual(errors, []);
  await fs.mkdir(path.join(process.cwd(), '.tmp/motion-review'), { recursive: true });
  await fs.writeFile(path.join(process.cwd(), '.tmp/motion-review/results.json'), JSON.stringify({ results, pageErrors: errors }, null, 2));
  console.log(JSON.stringify({ results, pageErrors: errors }, null, 2));
  await browser.close();
})().catch(async error => { console.error(error); if (browser) await browser.close(); process.exitCode = 1; });
