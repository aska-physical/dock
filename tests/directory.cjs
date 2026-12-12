// Public directory sync, using fixtures only. Run against the local static server.
const { strict: assert } = require("node:assert");
const { chromium, webkit } = require("playwright");
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const base = process.env.BASE_URL || "http://127.0.0.1:8741/";
const api = "https://api.github.com/**";
const publicName = "directory-fixture-public";
const privateName = "directory-fixture-private";
const excluded = [".github", "shahid-site", "dock", "aska-site", "the-dock", "aska-physical.github.io"];
const repo = (name, extra = {}) => ({
  name,
  private: false,
  visibility: "public",
  description: "Directory fixture description. No Dock evidence or model is available.",
  html_url: "https://github.com/aska-physical/" + name,
  pushed_at: "2026-01-01T00:00:00Z",
  ...extra,
});

async function run() {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route(api, (route) => route.fulfill({ status: 503, body: "offline fixture" }));
    await page.goto(base);
    await page.waitForFunction(() => state.sync.status === "offline");
    const saved = await page.evaluate(() => state.projects.map((p) => p.slug));
    assert.ok(saved.length > 0, "The saved catalogue remains available offline");
    assert.equal(await page.locator("#projectCardsList .proj").count(), saved.length);
    assert.equal(await page.evaluate(() => state.projects.some((p) => p.fallback)), false);
    const registered = saved[0];
    await page.unroute(api);
    const requests = [];
    await page.route(api, async (route) => {
      const url = new URL(route.request().url());
      requests.push({
        path: url.pathname,
        perPage: url.searchParams.get("per_page"),
        page: url.searchParams.get("page"),
      });
      const number = url.searchParams.get("page");
      const body =
        number === "1"
          ? Array.from({ length: 100 }, () => repo(registered))
          : number === "2"
            ? [
                repo(publicName),
                repo(publicName),
                repo(privateName, { private: true, visibility: "private" }),
                ...excluded.map((name) => repo(name)),
              ]
            : [];
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
    });
    await page.reload();
    await page.waitForFunction(() => state.sync.status !== "pending");
    assert.equal(await page.evaluate(() => state.sync.status), "ok");
    assert.deepEqual(
      requests,
      [1, 2].map((number) => ({ path: "/orgs/aska-physical/repos", perPage: "100", page: String(number) })),
    );
    const slugs = await page.evaluate(() => state.projects.map((p) => p.slug));
    assert.equal(
      new Set(slugs.map((slug) => slug.toLowerCase())).size,
      slugs.length,
      "Duplicate repositories are merged once",
    );
    assert.deepEqual(
      slugs.filter((slug) => !saved.includes(slug)),
      [publicName],
    );
    for (const name of [privateName, ...excluded]) assert.ok(!slugs.includes(name), name + " is excluded");
    assert.equal(await page.locator("#proj-" + publicName).count(), 1);
    const fallback = await page.evaluate((slug) => state.projects.find((p) => p.slug === slug), publicName);
    assert.equal(fallback.fallback, true);
    assert.equal(fallback.rung, null);
    assert.deepEqual(fallback.kpis, []);
    assert.deepEqual(fallback.metrics, []);
    assert.ok(!fallback.calcConfig && !fallback.visualType);
    await page.evaluate((slug) => {
      location.hash = "#/" + slug;
    }, publicName);
    await page.locator("#projectSubpageView h1").waitFor();
    const detail = page.locator("#projectSubpageView");
    assert.match(await detail.textContent(), /Directory fixture description/);
    assert.equal(await detail.locator(".proof, #subpageCalcOutputs, input, canvas, #sec-bench, #sec-sizer").count(), 0);
    assert.equal(await detail.locator('a[href="https://github.com/aska-physical/' + publicName + '"]').count(), 1);
    // A failed fresh sync must recover the same saved catalogue without stale fixtures.
    await page.unroute(api);
    await page.route(api, (route) => route.fulfill({ status: 503, body: "offline fixture" }));
    await page.goto(base);
    await page.waitForFunction(() => state.sync.status === "offline");
    assert.deepEqual(await page.evaluate(() => state.projects.map((p) => p.slug)), saved);
    assert.deepEqual(errors, []);
    console.log("Directory pagination, public filtering, honest fallback pages and offline catalogue pass.");
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
