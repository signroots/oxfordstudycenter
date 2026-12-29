/* All requests to the production API are intercepted. Test data is never site content.
 * Start Vite, then run with PLAYWRIGHT_MODULE pointing to Playwright.
 * Optional: CHROME_PATH, AXE_PATH, LANDING_URL.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = path.join(process.cwd(), '.tmp/academy-review');
const base = process.env.LANDING_URL || 'http://127.0.0.1:5173';
const categories = ['School of Fashion Design', 'School of Beauty & Cosmetology', 'School of Computer Applications', 'School of Commerce & Financial Management'];
const courses = Array.from({ length: 12 }, (_, index) => ({ _id: 'course-' + index, courseName: index === 0 ? 'Test Advanced Diploma in Fashion Designing & Boutique Management' : 'Test programme ' + (index + 1), category: categories[index % 4], description: 'Test-only programme overview. This content exists only in the browser test.\n\nExplore the programme and contact the team for further details.', duration: index === 1 ? '' : '12 months', mode: index === 0 ? ['online', 'offline'] : [index % 2 ? 'online' : 'offline'], onlineAmount: index === 0 ? 75634 : index === 1 ? 0 : null, offlineAmount: index === 0 ? 35246 : 100, image: '/__fixture__/course-' + index + '.svg' }));
const news = Array.from({ length: 11 }, (_, index) => ({ _id: 'news-' + index, title: 'Test institution news ' + (index + 1), content: '<p>A test-only news article with <strong>formatted content</strong>.</p><p>Second paragraph.</p>', category: 'news', createdAt: '2026-10-10', image: '/__fixture__/news.svg' }));
const blogs = [{ _id: 'blog-0', title: 'Test creative learning story', content: '<h2>A test subheading</h2><p>Test article content.</p><script>window.__unsafeContent = true;</script><a href="javascript:alert(1)">Unsafe test link</a>', category: 'blog', image: '/__fixture__/blog.svg' }];
const gallery = Array.from({ length: 5 }, (_, index) => ({ _id: 'gallery-' + index, image: '/__fixture__/gallery-' + index + '.svg', caption: 'Test gallery moment ' + (index + 1), description: 'Test-only gallery description.' }));
const events = [{ _id: 'event-0', title: 'Test creative workshop', description: 'Test-only event description.', image: '/__fixture__/event.svg', location: 'Test venue', start_date: '2026-11-15' }];
const reviews = [{ _id: 'review-0', first_name: 'Test', last_name: 'Reviewer', description: 'This is a synthetic review used only in automated layout tests.', rating: 5 }];
const instructors = [{ _id: 'teacher-0', name: 'Test Instructor', specialization: 'Fashion Design', bio: 'Test-only instructor biography.', image: '/__fixture__/teacher.svg' }];
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="900"><rect width="800" height="900" fill="#a4cbed"/><path d="M0 650 800 250v650H0" fill="#477db1"/><circle cx="600" cy="200" r="180" fill="#d9efff"/><text x="50" y="460" font-family="sans-serif" font-size="28" fill="#10243b">TEST IMAGE — NOT SITE CONTENT</text></svg>';
let browser;
(async () => {
  await fs.mkdir(output, { recursive: true });
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' });
  let mode = 'populated';
  let postMode = 'success';
  const posts = [];
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.pathname.startsWith('/__fixture__/')) return route.fulfill({ contentType: 'image/svg+xml', body: svg });
    if (url.hostname === 'ipapi.co') return route.fulfill({ json: { country_calling_code: '+91' } });
    if (url.hostname === 'api.oxfordstudycenter.com') {
      const endpoint = url.pathname.replace('/api/', '');
      if (request.method() === 'POST') {
        posts.push({ endpoint, payload: request.postDataJSON() });
        return postMode === 'error' ? route.fulfill({ status: 500, json: { message: 'Test failure' } }) : route.fulfill({ json: { success: true } });
      }
      if (mode === 'failure' || (mode === 'partial' && endpoint === 'news/category/news')) return route.fulfill({ status: 503, json: { message: 'Test failure' } });
      if (mode === 'empty') return route.fulfill({ json: { data: [] } });
      let data;
      if (endpoint === 'courses') data = courses;
      else if (endpoint === 'courses/categories/all') data = categories;
      else if (endpoint.startsWith('courses/category/')) { await new Promise(resolve => setTimeout(resolve, 80)); data = courses.filter(course => course.category === decodeURIComponent(endpoint.slice('courses/category/'.length))); }
      else if (endpoint.startsWith('courses/')) { data = courses.find(course => course._id === endpoint.split('/').pop()); if (data?._id === 'course-0') data = { ...data, _id: '' }; }
      else if (endpoint === 'hero') data = [{ _id: 'hero-0', title: 'Test institution image', image: '/__fixture__/hero.svg' }];
      else if (endpoint === 'gallery') data = gallery;
      else if (endpoint.startsWith('gallery/')) { data = gallery.find(item => item._id === endpoint.split('/').pop()); if (data) data = { ...data, image_url: [data.image, '/__fixture__/detail-2.svg'] }; }
      else if (endpoint === 'events') data = events;
      else if (endpoint.startsWith('events/')) data = events.find(item => item._id === endpoint.split('/').pop());
      else if (endpoint === 'instructors') data = instructors;
      else if (endpoint === 'contact-management') data = reviews;
      else if (endpoint === 'news/category/news') data = news;
      else if (endpoint === 'news/category/blog') data = blogs;
      else if (endpoint.startsWith('news/')) data = [...news, ...blogs].find(item => item._id === endpoint.split('/').pop());
      return data === undefined ? route.fulfill({ status: 404, json: { message: 'Not found' } }) : route.fulfill({ json: { success: true, data } });
    }
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const results = [];
  const routes = [
    ['home', '/'], ['courses', '/courses'], ['category', '/courses/category/' + encodeURIComponent(categories[0])],
    ['course', '/course/course-0'], ['about', '/about'], ['contact', '/contact'], ['review', '/contact?type=review'],
    ['news', '/news'], ['blog', '/news?tab=blog'], ['news-detail', '/news/news-0'], ['blog-detail', '/blog/blog-0'],
    ['events', '/events-gallery'], ['gallery', '/events-gallery?tab=gallery'], ['event-detail', '/event/event-0'], ['gallery-detail', '/gallery/gallery-0'],
    ['verification', '/verification'], ['privacy', '/privacy-and-policy'], ['terms', '/terms-service'], ['trust', '/trust-safety'], ['not-found', '/no-such-page'],
  ];
  for (const [name, route] of process.env.INTERACTIONS_ONLY ? [] : routes) {
    await page.goto(base + route);
    await page.waitForFunction(() => !document.querySelector('.ow-loading-dot, .ow-skeleton-card'));
    await page.locator('h1').waitFor();
    assert.equal(await page.locator('h1').count(), 1, name + ' must have one heading');
    assert.equal(await page.locator('.ow-header').count(), 1, name + ' must have one header');
    assert.equal(await page.locator('.ow-footer').count(), 1, name + ' must have one footer');
    if (name === 'blog-detail') {
      assert.equal(await page.evaluate(() => window.__unsafeContent), undefined);
      assert.equal(await page.locator('.ow-rich-text a[href^="javascript:"]').count(), 0);
    }
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => scrollTo(0, 0));
      const layout = await page.evaluate(() => ({
        width: innerWidth, documentWidth: document.documentElement.scrollWidth,
        clipped: [...document.querySelectorAll('h1,h2,h3,p,.ow-button,.ow-hero-visual,.ow-form-card,.ow-search')].filter(element => {
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1);
        }).map(element => ({ tag: element.tagName, className: element.className, text: element.textContent.slice(0, 60) })),
      }));
      assert.ok(layout.documentWidth <= width, name + ': ' + JSON.stringify(layout));
      assert.deepEqual(layout.clipped, [], name + ': ' + JSON.stringify(layout));
      results.push({ page: name, width, layout: 'passed' });
      if (width === 390 || width === 1440) {
        await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 1000) { scrollTo(0, y); await new Promise(resolve => setTimeout(resolve, 35)); } scrollTo(0, 0); });
        await page.screenshot({ path: path.join(output, name + '-' + width + '.png'), fullPage: true });
      }
    }
    if (process.env.AXE_PATH) {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.addScriptTag({ path: process.env.AXE_PATH });
      const violations = await page.evaluate(async () => (await axe.run('.ow-site', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })));
      results.push({ page: name, accessibility: violations });
      // Save the complete report even if a later route needs correction.
      await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
    }
    console.log('Reviewed ' + name);
  }
  const violations = results.filter(result => result.accessibility?.length);
  assert.deepEqual(violations, [], JSON.stringify(violations));
  await page.goto(base + '/courses');
  await page.locator('.ow-course-card').first().waitFor();
  assert.equal(await page.locator('.ow-course-card').count(), 9);
  await page.getByRole('button', { name: 'Next page' }).click();
  assert.equal(await page.locator('.ow-course-card').count(), 3);
  await page.getByRole('searchbox', { name: 'Search courses' }).fill('programme 12');
  assert.equal(await page.locator('.ow-course-card').count(), 1);
  await page.getByRole('searchbox', { name: 'Search courses' }).fill('');
  await page.getByRole('button', { name: categories[0], exact: true }).click();
  await page.getByRole('button', { name: 'All programmes', exact: true }).click();
  await page.waitForFunction(() => !document.querySelector('.ow-loading-dot'));
  assert.equal(await page.locator('.ow-course-card').count(), 9);

  await page.goto(base + '/course/course-1');
  await page.getByRole('button', { name: 'Get fee details' }).click();
  assert.match(await page.getByRole('link', { name: 'Call us directly' }).getAttribute('href'), /^tel:\+\d+$/);
  await page.getByLabel('Full name', { exact: false }).fill('Test Enquirer');
  await page.getByLabel('Phone number', { exact: false }).fill('9876543210');
  postMode = 'error';
  await page.getByRole('button', { name: 'Submit enquiry' }).click();
  await page.getByRole('alert').waitFor();
  postMode = 'success';
  await page.getByRole('button', { name: 'Submit enquiry' }).click();
  await page.getByText('We will contact you shortly.').waitFor();
  assert.equal(posts.at(-1).endpoint, 'course-fee-enquiries');
  assert.deepEqual(posts.at(-1).payload, { fullName: 'Test Enquirer', phoneNumber: '9876543210', course: 'course-1' });
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto(base + '/course/course-3');
  await page.getByRole('button', { name: 'Get fee details' }).click();
  await page.getByLabel('Full name', { exact: false }).fill('Test Enquirer');
  await page.getByLabel('Phone number', { exact: false }).fill('9876543210');
  await page.getByLabel('Email (optional)').fill('test@example.invalid');
  await page.getByRole('button', { name: 'Submit enquiry' }).click();
  await page.getByText('We will contact you shortly.').waitFor();
  assert.equal(posts.at(-1).payload.email, 'test@example.invalid');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto(base + '/course/course-0');
  await page.getByText('₹75,634', { exact: true }).waitFor();
  await page.getByText('₹35,246', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Enroll Now' }).click();
  await page.getByRole('dialog').waitFor();
  await page.getByLabel('Full Name').fill('Test Enrollee');
  await page.getByLabel('Email Address', { exact: false }).fill('student@example.invalid');
  await page.getByLabel('Phone country code').selectOption('+91');
  await page.getByLabel('Phone Number', { exact: false }).fill('9999999999');
  await page.getByRole('button', { name: 'Submit Application' }).click();
  await page.getByRole('heading', { name: 'Enrollment Successful!' }).waitFor();
  assert.equal(posts.at(-1).endpoint, 'enroll');
  assert.equal(posts.at(-1).payload.course, courses[0].courseName);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Enroll Now');

  await page.goto(base + '/contact?type=review');
  assert.equal(await page.getByLabel('Message type').inputValue(), 'review');
  await page.getByLabel('First name').fill('Test');
  await page.getByLabel('Last name').fill('Reviewer');
  await page.getByLabel('Email address').fill('review@example.invalid');
  await page.getByLabel('Subject').fill('Test review');
  await page.getByLabel('Message *', { exact: true }).fill('Short');
  const previousPosts = posts.length;
  await page.getByRole('button', { name: 'Send Message', exact: true }).click();
  assert.equal(posts.length, previousPosts, 'Short messages must not be submitted');
  await page.getByLabel('Message *', { exact: true }).fill('This is a synthetic review for testing.');
  await page.getByLabel('Your rating').selectOption('4');
  postMode = 'error';
  await page.getByRole('button', { name: 'Send Message', exact: true }).click();
  await page.locator('.ow-form-error').waitFor();
  postMode = 'success';
  await page.getByRole('button', { name: 'Send Message', exact: true }).click();
  await page.getByRole('heading', { name: 'Message sent.' }).waitFor();
  assert.equal(posts.at(-1).payload.rating, 4);
  assert.equal(posts.at(-1).payload.submission_type, 'review');
  assert.equal(posts.at(-1).payload.telephone, '');
  assert.equal(posts.at(-1).endpoint, 'contact-management/submit');

  await page.goto(base + '/gallery/gallery-0');
  await page.getByRole('button', { name: 'View image 2' }).click();
  assert.equal(await page.getByRole('button', { name: 'View image 2' }).getAttribute('aria-pressed'), 'true');
  await page.goto(base + '/verification');
  assert.equal(await page.getByRole('link', { name: 'Open Verification Portal' }).getAttribute('href'), 'https://verify.oxfordstudycenter.com');
  await page.goto(base + '/blog');
  await page.waitForURL('**/news?tab=blog');
  await page.getByRole('button', { name: 'Blog & stories' }).waitFor();

  mode = 'partial';
  await page.goto(base + '/courses');
  await page.locator('.ow-course-card').first().waitFor();
  assert.equal(await page.locator('.ow-course-card').count(), 9);
  mode = 'empty';
  for (const route of ['/courses', '/news', '/events-gallery?tab=gallery']) {
    await page.goto(base + route);
    await page.locator('.ow-page-status h2').waitFor();
    assert.equal(await page.locator('.ow-course-card,.ow-editorial-card,.ow-gallery-card').count(), 0);
  }
  mode = 'failure';
  await page.goto(base + '/courses');
  await page.getByRole('button', { name: 'Try again' }).waitFor();
  mode = 'populated';
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.locator('.ow-course-card').first().waitFor();
  await page.goto(base + '/course/missing-course');
  await page.getByRole('heading', { name: 'This course isn’t available.' }).waitFor();
  assert.deepEqual(pageErrors, []);
  results.push({ interactions: 'passed', formPayloads: posts.map(post => ({ endpoint: post.endpoint, type: post.payload.submission_type || 'application' })), emptyAndFailureStates: 'passed', partialApiFailure: 'passed', missingDetails: 'passed', pageErrors });
  await fs.writeFile(path.join(output, process.env.INTERACTIONS_ONLY ? 'interaction-results.json' : 'results.json'), JSON.stringify(results, null, 2));
  console.log('All academy checks passed: ' + routes.length + ' pages × 5 widths, accessibility scans, and form/navigation checks.');
  await browser.close();
})().catch(async error => { console.error(error); await fs.writeFile(path.join(output, 'failure.txt'), String(error)); if (browser) await browser.close(); process.exitCode = 1; });
