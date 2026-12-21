// node tests/desktop-layout/guide.mjs [new output directory]
// One local visit, two sizes. Use only real keyboard input to open, scroll and leave.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createServer } from "vite";
import { launch, browserVersion } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";

const out = process.argv[2] ?? "out/work/guide-" + Date.now();
mkdirSync(out);
const port = await freePort();
const origin = "http://127.0.0.1:" + port;
const site = await createServer({
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  logLevel: "error", clearScreen: false,
});
let session;
try {
  await site.listen();
  session = await launch({ width: 1280, height: 800, frameLimit: true });
  const { page } = session;
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  await page.goto(origin + "/?seed=17&tier=rough&w=384&h=216");
  await page.waitForSelector("#sit:enabled");
  console.log(browserVersion().version);
  const key = k => page.keyboard.press(k);
  const focus = () => page.evaluate(() => document.activeElement.matches(":focus-visible") ? document.activeElement.id : null);
  const dialog = page.locator("#how-to");
  const read = () => dialog.evaluate(d => {
    const edge = d.getBoundingClientRect();
    const rows = ["Last hand", "Shop"].map(label => {
      const dt = [...d.querySelectorAll("dt")].find(t => t.textContent === label);
      const dd = dt.nextElementSibling;
      const a = dt.getBoundingClientRect(), b = dd.getBoundingClientRect();
      const css = getComputedStyle(dd);
      return { label, text: dd.textContent, top: a.top - edge.top, bottom: b.bottom - edge.top,
        gap: b.left - a.right, size: parseFloat(css.fontSize), line: parseFloat(css.lineHeight),
        color: css.color, background: getComputedStyle(d).backgroundColor };
    });
    return { rows, y: d.scrollTop, width: edge.width, height: edge.height,
      fits: edge.left >= 0 && edge.top >= 0 && edge.right <= innerWidth && edge.bottom <= innerHeight &&
        d.scrollWidth <= d.clientWidth && document.documentElement.scrollWidth <= innerWidth };
  });
  const scroll = async k => {
    await key(k);
    // Wait for the browser's native key scroll to finish before measuring.
    await dialog.evaluate(d => new Promise(resolve => {
      let previous = d.scrollTop, same = 0;
      const frame = () => {
        same = previous === d.scrollTop ? same + 1 : 0;
        previous = d.scrollTop;
        if (same >= 6) resolve(); else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }));
  };
  await key("Tab");
  assert.equal(await focus(), "sit");
  await key("Tab");
  assert.equal(await focus(), "how-open");
  for (const [width, height] of [[1280, 800], [821, 600]]) {
    await page.setViewportSize({ width, height });
    await key("Enter");
    await dialog.waitFor({ state: "visible" });
    assert.ok(await dialog.locator(".close:focus-visible").count());
    await scroll("Home");
    let view = await read();
    assert.equal(view.y, 0);
    const keys = [];
    for (let i = 0; i < 30 && view.rows[0].top > 105; i++) {
      const k = view.rows[0].top > view.height ? "PageDown" : "ArrowDown";
      keys.push(k);
      await scroll(k);
      view = await read();
    }
    console.log(JSON.stringify({ width, height, keys, ...view }));
    await dialog.screenshot({ path: out + "/" + width + ".jpg", type: "jpeg", quality: 90 });
    assert.ok(view.fits && view.y > 0);
    assert.match(view.rows[0].text, /past the line and release/);
    assert.match(view.rows[1].text, /house card on the felt/);
    for (const row of view.rows)
      assert.ok(row.top > 0 && row.bottom < view.height && row.gap > 0 && row.size >= 16 && row.line >= 1.4 * row.size);
    await key("Escape");
    assert.equal(await focus(), "how-open");
    assert.equal(await dialog.isVisible(), false);
    console.log(width, "Esc returned to How to play");
  }
  assert.deepEqual(errors, []);
} finally {
  await session?.close();
  await site.close();
}
