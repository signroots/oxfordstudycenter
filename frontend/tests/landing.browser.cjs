/* Browser regression checks. Fixtures are test-only and never shipped as site content.
 * Start Vite, then run with Playwright available:
 * PLAYWRIGHT_MODULE=/path/to/playwright node tests/landing.browser.cjs
 * Optional: CHROME_PATH, LANDING_URL, AXE_PATH.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.LANDING_URL || 'http://127.0.0.1:5173';
const output = path.join(process.cwd(), '.tmp/landing-review');
const categories = ['School of Fashion Design', 'School of Beauty & Cosmetology', 'School of Computer Applications', 'School of Commerce & Financial Management'];
const courses = Array.from({ length: 6 }, (_, index) => ({
  _id: 'test-course-' + index,
  courseName: index === 0 ? 'Test Advanced Fashion Designing & Boutique Management Programme' : 'Test programme ' + (index + 1),
  category: categories[index < 3 ? 0 : index - 2],
  description: 'Test-only programme description for layout and integration checks.',
  duration: index === 1 ? '' : '12 months',
  mode: index % 2 ? 'online' : 'offline',
  image: '/__fixture__/image-' + index + '.svg',
}));
const gallery = Array.from({ length: 5 }, (_, index) => ({ _id: 'test-gallery-' + index, image: '/__fixture__/image-' + index + '.svg', caption: 'Test gallery item ' + (index + 1) }));
const reviews = Array.from({ length: 4 }, (_, index) => ({ _id: 'test-review-' + index, first_name: 'Test', last_name: 'Reviewer ' + (index + 1), description: 'A synthetic review used only to verify the layout and carousel. This is not a published student testimonial.', rating: index === 2 ? undefined : 5 - index, subject: 'Test learning experience' }));
const photo = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#a1c9e8"/><path d="M0 750 800 200v800H0" fill="#447cb4"/><circle cx="570" cy="260" r="170" fill="#d9efff"/><text x="50" y="500" font-family="sans-serif" font-size="30" fill="#10243b">TEST IMAGE — NOT SITE CONTENT</text></svg>';
const results = [];
let browser;
(async () => {
  await fs.mkdir(output, { recursive: true });
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  let scenario = 'populated';
  let submissions = [];
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/__fixture__/')) return route.fulfill({ contentType: 'image/svg+xml', body: photo });
    if (url.hostname === 'ipapi.co') return route.fulfill({ json: { country_calling_code: '+91' } });
    if (url.hostname === 'api.oxfordstudycenter.com') {
      const endpoint = url.pathname.replace('/api/', '');
      if (route.request().method() === 'POST') {
        submissions.push({ endpoint, payload: route.request().postDataJSON() });
        return route.fulfill({ json: { success: true } });
      }
      if (scenario === 'failure') return route.abort('failed');
      if (scenario === 'empty') return route.fulfill({ json: { data: [] } });
      let data = [];
      if (endpoint === 'courses') data = courses;
      else if (endpoint === 'courses/categories/all') data = categories;
      else if (endpoint.startsWith('courses/category/')) data = courses.filter(c => c.category === decodeURIComponent(endpoint.slice('courses/category/'.length)));
      else if (endpoint.startsWith('courses/')) data = courses.find(c => c._id === endpoint.split('/').pop());
      else if (endpoint === 'gallery') data = gallery;
      else if (endpoint === 'hero') data = [{ _id: 'test-hero', title: 'Test institution image', image: '/__fixture__/hero.svg' }];
      else if (endpoint === 'contact-management') data = reviews;
      return route.fulfill({ json: { success: true, data } });
    }
    // All external traffic is blocked; tests cannot submit to production.
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/');
  await page.locator('.ow-course-card').first().waitFor();
  await page.locator('.ow-review').first().waitFor();
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.locator('.ow-course-card').count(), 6);
  assert.equal(await page.locator('.ow-showcase-item').count(), 5);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 800) { scrollTo(0, y); await new Promise(resolve => setTimeout(resolve, 60)); } scrollTo(0, 0); });
    await page.waitForTimeout(150);
    const layout = await page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      heading: getComputedStyle(document.querySelector('h1')).fontSize,
      stickyCTA: getComputedStyle(document.querySelector('.ow-mobile-enquiry')).display,
      clippedContent: [...document.querySelectorAll('.oweoc-home h1, .oweoc-home h2, .oweoc-home h3, .oweoc-home p, .oweoc-home .ow-button, .ow-hero-visual')].filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1); }).map(el => ({ tag: el.tagName, className: el.className, text: el.textContent.slice(0, 60) })),
      imageCount: [...document.images].filter(image => image.complete && image.naturalWidth > 0).length,
    }));
    assert.ok(layout.document <= width, JSON.stringify(layout));
    assert.ok(layout.body <= width, JSON.stringify(layout));
    assert.deepEqual(layout.clippedContent, [], JSON.stringify(layout));
    await page.screenshot({ path: path.join(output, 'populated-' + width + '.png'), fullPage: true });
    await page.screenshot({ path: path.join(output, 'hero-' + width + '.png') });
    results.push({ width, ...layout, passed: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  assert.equal(await page.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.locator('#ow-navigation').getByRole('link', { name: 'Courses', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
  await page.waitForURL('**/courses');
  await page.goto(base + '/');
  await page.locator('.ow-course-card').first().waitFor();
  await page.getByRole('button', { name: categories[1], exact: true }).click();
  assert.equal(await page.locator('.ow-course-card').count(), 1);
  assert.equal(await page.locator('.ow-course-card h3').innerText(), courses[3].courseName);
  await page.getByRole('button', { name: 'All programmes', exact: true }).click();
  assert.equal(await page.locator('.ow-course-card').count(), 6);
  assert.equal(await page.locator('.ow-school-flagship').getAttribute('href'), '/courses/category/' + encodeURIComponent(categories[0]));
  await page.getByRole('button', { name: 'Next testimonials' }).click();
  assert.equal(await page.locator('.ow-review').count(), 2);
  assert.deepEqual(await page.locator('.ow-review-author strong').allTextContents(), ['Nitheesh Tn', 'Haseeba Parangodath']);
  await page.getByRole('button', { name: 'Previous testimonials' }).click();
  assert.deepEqual(await page.locator('.ow-review-author strong').allTextContents(), ['Punnya K', 'Anju Abhijith', 'Aparna Anandu']);
  assert.equal(await page.locator('#stories .ow-stars').count(), 0, 'Unprovided star ratings must stay hidden');
  assert.equal(await page.locator('#stories a.ow-google-review-source').count(), 3);
  assert.match(await page.locator('#stories').getByRole('link', { name: 'Give a Review', exact: true }).getAttribute('href'), /google\.com\/search/);

  await page.getByRole('button', { name: 'Apply for a demo' }).click();
  await page.getByRole('dialog').waitFor();
  await page.getByLabel('Choose course for demo').selectOption(courses[0]._id);
  await page.getByLabel('Full Name').fill('Test Demo');
  await page.getByLabel('Email Address', { exact: false }).fill('test@example.invalid');
  await page.getByLabel('Phone country code').selectOption('+91');
  await page.getByLabel('Phone Number', { exact: false }).fill('9999999999');
  await page.getByRole('button', { name: 'Submit Application' }).click();
  await page.getByText('Test Demo', { exact: true }).waitFor();
  assert.equal(submissions.length, 1);
  assert.equal(submissions[0].endpoint, 'demo');
  assert.equal(submissions[0].payload.course, courses[0].courseName);
  assert.equal(submissions[0].payload.phoneNumber, '+919999999999');
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Apply for a demo');

  await page.getByRole('link', { name: 'View course: ' + courses[0].courseName, exact: true }).click();
  await page.waitForURL('**/course/' + courses[0]._id);
  await page.getByRole('heading', { name: courses[0].courseName, exact: true }).waitFor();
  assert.equal(await page.locator('body').evaluate(el => el.classList.contains('oweoc-home-active')), false);
  assert.equal(await page.locator('.ow-header').count(), 1);
  await page.goBack();
  await page.locator('.ow-course-card').first().waitFor();
  await page.locator('.ow-mobile-enquiry').getByRole('link', { name: 'Enquire Now' }).click();
  await page.waitForURL('**/contact');
  await page.getByRole('heading', { name: 'Send us a Message' }).waitFor();
  assert.equal(await page.locator('body').evaluate(el => el.classList.contains('oweoc-home-active')), false);

  await page.goto(base + '/');
  await page.locator('.ow-course-card').first().waitFor();
  if (process.env.AXE_PATH) {
    await page.addScriptTag({ path: process.env.AXE_PATH });
    const axe = await page.evaluate(async () => {
      const result = await axe.run('.oweoc-home', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
      return result.violations.map(item => ({ id: item.id, impact: item.impact, description: item.description, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) }));
    });
    results.push({ accessibility: axe });
    await fs.writeFile(path.join(output, 'accessibility.json'), JSON.stringify(axe, null, 2));
    assert.equal(axe.length, 0, JSON.stringify(axe));
  }
  scenario = 'empty';
  await page.reload();
  await page.locator('.ow-review-author').getByText('Punnya K', { exact: true }).waitFor();
  assert.equal(await page.locator('.ow-course-card').count(), 0);
  await page.screenshot({ path: path.join(output, 'empty-mobile.png'), fullPage: true });
  scenario = 'failure';
  await page.reload();
  await page.locator('.ow-review-author').getByText('Punnya K', { exact: true }).waitFor();
  await page.getByText('We couldn’t load the course list.', { exact: false }).waitFor();
  await page.screenshot({ path: path.join(output, 'failure-mobile.png'), fullPage: true });
  scenario = 'populated';
  await page.locator('#courses').getByRole('button', { name: 'Try again' }).click();
  await page.locator('.ow-course-card').first().waitFor();
  await page.locator('.ow-review').first().waitFor();
  assert.deepEqual(errors, []);
  results.push({ navigation: 'passed', categoryFilters: 'passed', testimonialPagination: 'passed', demoSubmissionMock: 'passed', focusRestoration: 'passed', emptyAndFailureStates: 'passed', retries: 'passed', pageErrors: errors });
  await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
})().catch(async error => { console.error(error); await fs.writeFile(path.join(output, 'failure.txt'), String(error)); if (browser) await browser.close(); process.exitCode = 1; });
