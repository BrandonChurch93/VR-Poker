// node tests/desktop-layout/short-guide.mjs
// A short desktop window: read both stake warnings without using a pointer.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";

const port = await freePort();
const origin = "http://127.0.0.1:" + port;
const site = await createServer({
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  logLevel: "error", clearScreen: false,
});
let session;
try {
  await site.listen();
  session = await launch({ width: 854, height: 400, frameLimit: true });
  const { page } = session;
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  await page.goto(origin + "/?seed=17&tier=rough&w=384&h=216");
  await page.waitForSelector("#sit:enabled");
  const key = k => page.keyboard.press(k);
  await key("Tab");
  await key("Tab");
  assert.ok(await page.locator("#how-open:focus-visible").count());
  await key("Enter");
  const dialog = page.locator("#how-to");
  await dialog.waitFor({ state: "visible" });
  assert.ok(await dialog.locator(".close:focus-visible").count());
  for (const [label, words] of [["Y", /press Y again when they return/], ["Fold", /face up or down/]]) {
    const read = () => dialog.evaluate((d, name) => {
      const dt = [...d.querySelectorAll("dt")].find(t => t.textContent === name);
      const dd = dt.nextElementSibling;
      const a = dt.getBoundingClientRect(), b = dd.getBoundingClientRect(), box = d.getBoundingClientRect();
      return { name, text: dd.textContent, top: a.top - box.top, bottom: b.bottom - box.top,
        h: box.height, y: d.scrollTop, size: parseFloat(getComputedStyle(dd).fontSize),
        fits: box.left >= 0 && box.top >= 0 && box.bottom <= innerHeight && box.right <= innerWidth &&
          a.right < b.left && d.scrollWidth <= d.clientWidth };
    }, label);
    let view = await read();
    for (let i = 0; i < 20 && view.bottom > view.h - 12; i++) {
      await key(view.top > view.h ? "PageDown" : "ArrowDown");
      await dialog.evaluate(d => new Promise(resolve => {
        let last = d.scrollTop, same = 0;
        const frame = () => {
          same = d.scrollTop === last ? same + 1 : 0;
          last = d.scrollTop;
          if (same >= 6) resolve(); else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }));
      view = await read();
    }
    console.log(JSON.stringify(view));
    assert.match(view.text, words);
    assert.ok(view.fits && view.y > 0 && view.top > 0 && view.bottom < view.h && view.size >= 16);
  }
  await key("Escape");
  assert.equal(await dialog.isVisible(), false);
  assert.ok(await page.locator("#how-open:focus-visible").count());
  assert.deepEqual(errors, []);
  console.log("854x400: keyboard focus returned");
} finally {
  await session?.close();
  await site.close();
}
