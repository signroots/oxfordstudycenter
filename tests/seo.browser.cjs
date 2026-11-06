const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.LANDING_URL || "http://127.0.0.1:5173";
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : {}),
  });
  try {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "api.oxfordstudycenter.com") {
        const endpoint = url.pathname.replace("/api/", "");
        if (endpoint === "courses/seo-test")
          return route.fulfill({
            json: {
              data: {
                _id: "seo-test",
                courseName: "Test Fashion Designing",
                description: "Test-only course content.",
                image: "/oweoc-logo.png",
              },
            },
          });
        return route.fulfill({ json: { data: [] } });
      }
      if (!["127.0.0.1", "localhost"].includes(url.hostname))
        return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    await page.goto(base + "/academy");
    await page.waitForFunction(() =>
      document.querySelector('link[rel="canonical"]'),
    );
    async function head() {
      await page.waitForTimeout(100);
      return page.evaluate(() => ({
        title: document.title,
        descriptions: [
          ...document.querySelectorAll('meta[name="description"]'),
        ].map((n) => n.content),
        canonical: [...document.querySelectorAll('link[rel="canonical"]')].map(
          (n) => n.href,
        ),
        robots: [...document.querySelectorAll('meta[name="robots"]')].map(
          (n) => n.content,
        ),
        images: [...document.querySelectorAll('meta[property="og:image"]')].map(
          (n) => n.content,
        ),
        schemas: [
          ...document.querySelectorAll('script[type="application/ld+json"]'),
        ].map((n) => JSON.parse(n.textContent)),
      }));
    }
    const home = await head();
    assert.match(home.title, /Fashion Design Institute in Kerala/);
    assert.equal(home.descriptions.length, 1);
    assert.match(home.descriptions[0], /women empowerment/);
    assert.deepEqual(home.canonical, ["https://oxfordstudycenter.com/academy"]);
    assert.equal(home.images.length, 1);
    assert.ok(
      home.schemas
        .flatMap((s) => s["@graph"])
        .some(
          (s) =>
            s["@type"] === "EducationalOrganization" &&
            s.address.addressLocality === "Wandoor",
        ),
    );
    assert.equal(
      (await context.request.get(base + "/oweoc-logo.png")).headers()[
        "content-type"
      ],
      "image/png",
    );
    await page.locator('a[href="/academy/courses"]').first().click();
    await page.waitForURL("**/academy/courses");
    const courses = await head();
    assert.match(courses.title, /Courses in Kerala/);
    assert.equal(courses.descriptions.length, 1);
    assert.equal(courses.images.length, 1);
    assert.ok(
      !courses.schemas
        .flatMap((s) => s["@graph"])
        .some((s) => s["@type"] === "WebSite"),
    );
    await page.goto(base + "/academy/course/seo-test");
    await page.waitForFunction(() =>
      document.title.includes("Test Fashion Designing"),
    );
    const detail = await head();
    assert.ok(
      detail.schemas
        .flatMap((s) => s["@graph"])
        .some(
          (s) => s["@type"] === "Course" && s.name === "Test Fashion Designing",
        ),
    );
    await page.goto(base + "/academy/courses?q=design");
    await page.waitForFunction(() =>
      document
        .querySelector('meta[name="robots"]')
        ?.content.includes("noindex"),
    );
    assert.deepEqual((await head()).canonical, [
      "https://oxfordstudycenter.com/academy/courses",
    ]);
    await page.goto(base + "/academy/not-a-page");
    await page.waitForFunction(() => document.title.includes("Page Not Found"));
    assert.deepEqual((await head()).robots, ["noindex, follow"]);
    assert.match(
      await (await context.request.get(base + "/robots.txt")).text(),
      /Sitemap: https:\/\/oxfordstudycenter.com\/sitemap.xml/,
    );
    assert.match(
      await (await context.request.get(base + "/sitemap.xml")).text(),
      /<urlset/,
    );
    console.log(
      "SEO checks passed: unique metadata, route cleanup, institution/course schema, canonicals, noindex, logo and crawler files.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
