// Local lobby only. Retain the real page markup, CSS, controls and copy, omit both entry scripts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "vite";
import { launch } from "../../tools/lib/browser.mjs";

const expected = "The first welcome takes about a minute of game time. It may take longer on slower devices. Once seated, press backquote (`, left of 1 on a US keyboard) to show whose turn it is, your cards, the pot and your marks below the table. Wait for “You: ante”, then tap A once to pay 1 stack ($10). Press backquote again to hide the panel.";
const html = readFileSync("index.html", "utf8").replace(
  /<script type="module" src="\/src\/ui\/boot.ts"><\/script>\s*<script type="module" src="\/src\/main.ts"><\/script>/,
  '<script type="module">import {buildPage} from "/src/ui/page/page.ts"; buildPage()</script>'
);
assert.ok(html.includes("buildPage()") && !html.includes("/src/main.ts"));
const server = await createServer({ configFile: false, publicDir: false, appType: "custom",
  optimizeDeps: { noDiscovery: true }, server: { host: "127.0.0.1", port: 0, hmr: false, watch: null } });
let session;
try {
  await server.listen();
  const origin = "http://127.0.0.1:" + server.httpServer.address().port;
  session = await launch({ frameLimit: true });
  const { page } = session;
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || /^\/src\/(main\.ts|ui\/boot\.ts|game\/|core\/engine\.ts)/.test(url.pathname)) {
      errors.push(url.pathname);
      return route.abort();
    }
    if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: html });
    // Neither still nor metadata enters this guide-only check.
    if (url.pathname.startsWith("/lobby-still.")) return route.fulfill({ status: 404 });
    return route.continue();
  });
  const key = k => page.keyboard.press(k);
  for (const [width, height] of [[821, 480], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin + "/");
    await page.waitForSelector('body[data-page="first"] #sit:enabled');
    await key("Tab");
    await key("Tab");
    assert.equal(await page.locator("#how-open:focus-visible").count(), 1);
    await key("Enter");
    const dialog = page.locator("#how-to[open]");
    await dialog.waitFor();
    assert.equal(await dialog.locator(".close:focus-visible").count(), 1);
    const measure = () => dialog.evaluate(d => {
      const intro = d.querySelector("#poker-keys").previousElementSibling;
      const a = d.querySelector("#poker-keys dt");
      const r = d.getBoundingClientRect();
      const fits = e => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0 && b.top >= r.top && b.bottom <= r.bottom &&
          b.left >= r.left && b.right <= r.right && parseFloat(getComputedStyle(e).fontSize) >= 16;
      };
      return { width: innerWidth, height: innerHeight, text: intro.innerText, visible: fits(intro),
        key: a.innerText, action: a.nextElementSibling.innerText, rowVisible: fits(a) && fits(a.nextElementSibling),
        fits: d.scrollWidth <= d.clientWidth && document.documentElement.scrollWidth <= innerWidth &&
          r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
        scroll: d.scrollTop, lobby: document.body.dataset.page, engine: !!window.vrPoker };
    });
    const first = await measure();
    console.log("opened", JSON.stringify(first));
    assert.deepEqual([first.width,first.height,first.lobby,first.engine], [width,height,"first",false]);
    assert.equal(first.text, expected);
    assert.ok(first.visible && first.fits);
    await key("ArrowDown");
    await page.waitForFunction(() => document.querySelector("#how-to").scrollTop > 0);
    await dialog.evaluate(d => new Promise(resolve => {
      let prev = d.scrollTop, stable = 0;
      const step = () => {
        stable = d.scrollTop === prev ? stable + 1 : 0;
        prev = d.scrollTop;
        if (stable >= 6) resolve(); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }));
    const row = await measure();
    console.log("scrolled", width, row.scroll, row.key, row.rowVisible, row.fits);
    assert.ok(row.fits && row.rowVisible && row.scroll > first.scroll);
    assert.equal(row.key, "A");
    assert.match(row.action, /^Pay the ante or call\./);
    await key("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await page.locator("#how-open:focus-visible").count(), 1);
    assert.deepEqual(errors, []);
    console.log("PASS", width, height, "Escape restored focus, no engine or page errors");
  }
} finally {
  await session?.close();
  await server.close();
}
