// Browser smoke test. Start the static server as described in README.md.
const { strict: assert } = require("node:assert");
const { chromium, webkit } = require("playwright");
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const base = process.env.BASE_URL || "http://127.0.0.1:8741/";
const cases = [
  ["kerf-box-beam", "totalMeters"],
  ["funi-frame", "coolantC"],
  ["venturi-collars", "ductU"],
  ["funi-floors", "spanM"],
  ["rapid-geobinder", "yardTemp"],
  ["optifab", "itMw"],
  ["taper-lock-node", "nodeCount"],
];

async function run() {
  const browser = await engine.launch();
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
      hasTouch: true,
    });
    const at = (selector) => page.locator(selector);
    const text = (selector) => at(selector).textContent();
    const mode = (name) => at('[data-action="set-lens"][data-value="' + name + '"]').click();
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => errors.push(e.message));
    // Offline first. The curated library and all seven examples must remain available.
    await page.route("https://api.github.com/**", (r) => r.fulfill({ status: 503, body: "offline" }));
    await page.goto(base);
    await page.waitForFunction(() => state.sync.status === "offline");
    const notes = await page.evaluate(() => Object.keys(RESEARCH_NOTES).length);
    assert.ok(notes >= 19);
    const catalogue = 15 + notes;
    assert.equal(await at(".pin").count(), cases.length);
    assert.equal(await at("#projectCardsList .proj").count(), catalogue);
    assert.equal(await at(".research-note").count(), notes);
    assert.equal(await text("#testResult"), "1 flat vs 7 hollow");
    for (const slug of ["funi-frame", "funi-floors"]) {
      assert.match(await text("#proj-" + slug + " .proof"), /Modeled only/);
    }
    for (const expanded of [false, true]) {
      if (expanded) await at("#splitView").click();
      await page.waitForFunction(() => !!document.querySelector(".pointers circle")?.getAttribute("cx"));
      for (const [i, [slug]] of cases.entries()) {
        const r = await at(".pointers circle").nth(i).boundingBox();
        await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
        assert.equal(await at("#studyLink").getAttribute("href"), "#/" + slug);
      }
    }
    console.log("Both assembled and exploded drawings select all seven projects.");
    await at("#resetView").click();
    for (const [i, [slug, key]] of cases.entries()) {
      await at(".pin").nth(i).press("Enter");
      const plain = await text("#studySummary");
      await at("#testValue").press("Home");
      const low = await text("#testResult");
      await at("#testValue").press("End");
      const high = await text("#testResult");
      assert.ok(low && high && low !== high, slug + " must respond to its input");
      const input = await at("#testValue").inputValue();
      await mode("engineer");
      assert.notEqual(await text("#studySummary"), plain);
      assert.equal(await text("#testResult"), high);
      assert.equal(await at("#studyLink").getAttribute("href"), "#/" + slug);
      await at("#studyLink").click();
      const detail = at("#calc-" + slug + "-" + key + "-num");
      assert.equal(await detail.inputValue(), input);
      await detail.fill(await detail.getAttribute("min"));
      await detail.press("Tab");
      await page.goBack();
      await at("#building").waitFor();
      assert.equal(await text("#testResult"), low);
      await mode("builder");
    }
    console.log("All calculator inputs survive a change of view and a round trip.");
    await page.mouse.move(0, 0);
    const angle = () => at(".pointers circle").first().getAttribute("cx");
    const before = await angle();
    const r = await at("#building").boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width / 2 + 95, r.y + r.height / 2 + 10, { steps: 5 });
    await page.mouse.up();
    await page.waitForFunction((x) => document.querySelector(".pointers circle").getAttribute("cx") !== x, before);
    await at("#resetView").click();
    await page.waitForFunction((x) => document.querySelector(".pointers circle").getAttribute("cx") === x, before);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await at("#turnModel").click();
      await at("#zoomIn").click();
      for (let i = 0; i < cases.length; i++) {
        await at(".pin").nth(i).tap();
        assert.equal(await at("#studyLink").getAttribute("href"), "#/" + cases[i][0]);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await at("#resetView").click();
    }
    console.log("Rotation, reset, zoom and touch targets work at five widths.");
    await at("#projectSearch").fill("beam mechanics");
    assert.equal(await at(".proj").count(), 1);
    await at(".research-note h3 a").click();
    await at(".note-card").waitFor();
    const summary = await text(".page-lede");
    await mode("engineer");
    assert.notEqual(await text(".page-lede"), summary);
    assert.equal(await at("#subpageCalcOutputs").count(), 0);
    await at('[data-action="more-notes"]').click();
    await at("#projectSearch").waitFor();
    assert.equal(await at(".proj").count(), notes);
    await at("#projectSearch").fill("zzzzzzz");
    await at(".empty button").click();
    assert.equal(await at(".proj").count(), catalogue);
    assert.deepEqual(errors, []);
    console.log("Search, research notes, unrated records and filter reset pass.");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
