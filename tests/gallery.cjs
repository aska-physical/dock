// Run with the static server in README.md. No live data required.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const base = process.env.BASE_URL || "http://127.0.0.1:8741/";
async function run() {
  const browser = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 940 },
      reducedMotion: "reduce",
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(6000);
    const at = (selector) => page.locator(selector);
    await page.route("https://api.github.com/**", (r) => r.fulfill({ json: [] }));
    await page.goto(base + "#/projects");
    await page.waitForFunction(() => state.sync.status === "ok" && scrollY > 100);
    const notes = await page.evaluate(() => Object.keys(RESEARCH_NOTES).length);
    assert.ok(notes >= 19);
    const catalogue = 15 + notes;
    assert.equal(await at(".proj .specimen").count(), catalogue);
    assert.equal(await at(".specimen input[aria-valuetext]").count(), catalogue);
    assert.equal(await at("#routeNotice").isVisible(), false);

    // A project with a blank or unresponsive drawing must fail, even if its
    // controls and event handlers still work.
    const studies = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "width:370px;height:225px;position:fixed;top:0";
      document.body.append(canvas);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      function sample(p, t) {
        if (p.researchNote) {
          canvas.width = 370;
          canvas.height = 225;
          drawNote(ctx, p.slug, 370, 225, t);
        } else Studio.paint(canvas, p.slug, t, Studio.home, true);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let count = 0,
          hash = 0;
        for (let i = 0; i < data.length; i += 4)
          if (data[i + 3]) {
            count++;
            hash = (Math.imul(hash, 31) + data[i] + i) | 0;
          }
        return [count, hash];
      }
      const result = state.projects.map((p) => [
        p.slug,
        sample(p, 0),
        sample(p, 1),
        p.researchNote ? !!NOTE_CONTROLS[p.slug] : guideFor(p).steps.length === p.walkthrough.length,
      ]);
      canvas.remove();
      return result;
    });
    for (const [slug, [a, b], [c, d], guided] of studies) {
      assert.ok(a > 200 && c > 200 && b !== d, slug + " needs visible motion");
      assert.ok(guided, slug + " missing text");
    }
    console.log(catalogue + " illustrations respond. All step and caption counts match.");

    const beam = "#proj-kerf-box-beam";
    const card = at(beam + " .object");
    const range = at(beam + " input");
    const play = at(beam + " .play");
    await play.click();
    await page.waitForFunction(
      () =>
        Number(document.querySelector("#study-kerf-box-beam").value) > 8 &&
        Number(document.querySelector("#study-kerf-box-beam").value) < 55,
    );
    await play.click();
    const paused = Number(await range.inputValue());
    await page.waitForTimeout(200);
    assert.equal(Number(await range.inputValue()), paused);
    await play.click();
    await page.waitForTimeout(220);
    assert.ok(Number(await range.inputValue()) > paused);
    await range.press("Home");
    await range.press("ArrowRight");
    assert.equal(await range.inputValue(), "1");
    assert.equal(await play.getAttribute("title"), "Play");
    // Compare the full resolution drawings, skipping frames rendered during motion.
    async function snap() {
      await card.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      );
      await page.waitForFunction(() => document.querySelector("#proj-kerf-box-beam .object").width > 500);
      return card.evaluate((c) => {
        const pixels = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
        let hash = 0;
        for (let i = 0; i < pixels.length; i += 4) hash = (Math.imul(hash, 31) + pixels[i]) | 0;
        return hash;
      });
    }
    const before = await snap();
    await card.press("ArrowLeft");
    assert.notEqual(await snap(), before);
    await card.press("Home");
    assert.equal(await snap(), before);
    await card.tap();
    const cover = at("#study-control");
    await cover.waitFor();
    assert.equal(await cover.inputValue(), "1");
    await cover.press("End");
    assert.equal(await at("#subpageSlider").inputValue(), "90");
    await at(".turn-object").click();
    await at(".reset-object").click();
    assert.equal(await cover.inputValue(), "74");
    await at(".representation [data-value=diagram]").click();
    assert.ok(await at("#subpage-main-canvas").isVisible());
    await at(".step").first().click();
    assert.equal(await cover.inputValue(), "0");
    await at(".representation [data-value=model]").click();
    assert.ok(await at("#work-object").isVisible());
    await at(".step").last().click();
    await at('[data-value="engineer"]').click();
    assert.equal(await cover.inputValue(), "90");
    await page.goBack();
    await at(beam).waitFor();
    assert.equal(await range.inputValue(), "90");
    console.log("Play, pause, resume, keyboard rotation, touch, reset and linked diagrams pass.");

    const kind = (name) => at('[data-action="filter-kind"][data-value="' + name + '"]').click();
    await kind("projects");
    assert.equal(await at(".proj").count(), 15);
    await at('[data-action="filter-sector"]').selectOption("Structural");
    assert.ok((await at(".proj").count()) < 15);
    await at('[data-action="filter-benefit"]').selectOption("Efficiency");
    await at('[data-action="sort"]').selectOption("proof");
    await kind("notes");
    assert.equal(await at(".workflow").isVisible(), false);
    assert.equal(await at(".proj").count(), notes);
    await at('[data-action="filter-sector"]').selectOption("Motion & robotics");
    assert.ok(await at("#proj-robotics-inverse-kinematics-certs").isVisible());
    await at('[data-action="filter-sector"]').selectOption("All");
    const next = await at(".proj h3 a").nth(1).getAttribute("href");
    const heat = "#proj-radiative-transfer-chandrasekhar-certs";
    await at(heat + " input").press("Home");
    assert.equal(await at(heat + " output").textContent(), "50%");
    await at(heat + " input").press("End");
    assert.equal(await at(heat + " input").getAttribute("aria-valuetext"), "75%");
    await at(".proj input").first().press("End");
    await at(".proj h3 a").first().click();
    await cover.waitFor();
    assert.equal(await cover.inputValue(), "100");
    await at(".reset-object").click();
    assert.equal(await cover.inputValue(), "38");
    await at(".folio a").last().click();
    await page.waitForURL("**/" + next);
    await at('[data-action="more-notes"]').click();
    await page.waitForURL("**/#/research");
    await page.reload();
    await page.waitForFunction(() => state.sync.status === "ok" && scrollY > 100);
    assert.equal(await at(".proj").count(), notes);
    await at(".nav-gallery").click();
    assert.equal(await at(".proj").count(), catalogue);
    await at(".nav-research").click();
    assert.equal(await at(".proj").count(), notes);
    await kind("all");
    await page.waitForURL("**/#/projects");
    for (const width of [320, 390, 768, 1024, 1101, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 });
      assert.ok(await at("#projectsMenuBtn svg").isVisible());
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll(".specimen")].every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
      );
    }
    assert.deepEqual(errors, []);
    console.log("Type, topic and benefit filters, notes, navigation and sizing pass.");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
