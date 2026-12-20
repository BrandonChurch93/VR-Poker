// Standalone browser check: node tests/xr-entry/device-change.mjs
// The actual lobby, activation, request, refusal and desktop fallback. Only the
// browser's XRSystem is simulated; this does not measure headset hardware.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { launch, closeBrowser } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";

const port = await freePort();
const origin = "http://127.0.0.1:" + port;
const server = await createServer({
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  logLevel: "error", clearScreen: false,
});

function install(initial) {
  let support = initial;
  let settle;
  let clicking = false;
  const checks = [], asks = [];
  // The request must happen inside the trusted action, not on a device event
  // or a second task borrowing transient activation from an earlier press.
  window.addEventListener("click", e => { clicking = e.isTrusted && e.target.id === "sit"; }, true);
  window.addEventListener("click", () => { clicking = false; });
  const xr = Object.assign(new EventTarget(), {
    isSessionSupported(mode) {
      checks.push(mode);
      if (support === "pending") return new Promise(resolve => { settle = resolve; });
      return Promise.resolve(support);
    },
    async requestSession(mode, options) {
      asks.push({ mode, options, clicking, active: navigator.userActivation.isActive });
      throw new DOMException("Declined", "NotAllowedError");
    },
  });
  Object.defineProperty(navigator, "xr", { value: xr, configurable: true });
  window.device = {
    checks, asks,
    change(next) { support = next; xr.dispatchEvent(new Event("devicechange")); },
    answer(value) { settle(value); },
  };
}

let browser;
try {
  await server.listen();
  const opened = await launch({ frameLimit: true });
  browser = opened.browser;
  const cases = [
    { name: "connected after lobby", first: false, next: true },
    { name: "disconnected before click", first: true, next: false },
    { name: "obsolete negative answer last", first: "pending", next: true },
    { name: "obsolete positive answer last", first: "pending", next: false },
  ];
  for (const { name, first, next } of cases) {
    const page = await opened.context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(90_000);
    await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.addInitScript(install, first);
    await page.goto(origin);
    await page.waitForFunction(() => window.vrPoker?.ready && !document.querySelector("#sit")?.disabled);
    await page.evaluate(() => window.vrPoker.ready);
    assert.deepEqual(await page.evaluate(() => window.device.checks), ["immersive-vr"]);
    await page.evaluate(value => window.device.change(value), next);
    if (first === "pending") await page.evaluate(value => window.device.answer(value), !next);
    assert.deepEqual(await page.evaluate(() => window.device.asks), []);
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated() && document.body.dataset.page === "seated");
    const read = () => page.evaluate(() => ({
      checks: window.device.checks, asks: window.device.asks, seated: window.vrPoker.seated(),
      notice: document.querySelector("#say").textContent,
    }));
    const before = await read();
    console.log(name, JSON.stringify(before));
    assert.deepEqual(before.asks, next ? [{
      mode: "immersive-vr", options: { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] },
      clicking: true, active: true,
    }] : [], name);
    assert.deepEqual(before.checks, ["immersive-vr", "immersive-vr"]);
    assert.equal(Boolean(before.notice), next);
    // Do not change the active game or ask again. A permanent exit retires the listener.
    await page.evaluate(() => window.device.change(true));
    const active = await read();
    assert.deepEqual(active.asks, before.asks);
    assert.equal(active.seated, true);
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
      window.device.change(false);
    });
    assert.deepEqual(await page.evaluate(() => window.device.checks), active.checks);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await closeBrowser(browser);
  await server.close();
}
