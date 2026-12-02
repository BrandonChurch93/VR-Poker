import { createServer } from "vite";
import { launch } from "../lib/browser.mjs";
import { MOST_MS, waitForSign } from "../lib/sign.mjs";
// Each page is waited for by the sign it gives (window.emuHarness, then its promise `ready`:
// tools/emulator/harness.ts), not by the browser's own limit of 30 s, which a loaded machine overruns while
// the page is still being built. MOST_MS is a ceiling for a page that never speaks; a page error ends the
// wait at once. The 1.5 s under (d) is no wait for the page: it is the stretch that check measures.
const open = async (page, url) => {
  page.setDefaultTimeout(MOST_MS);
  page.setDefaultNavigationTimeout(MOST_MS);
  await page.goto(url, { waitUntil: "commit" });
  const seconds = await waitForSign(page, () => Boolean(window.emuHarness), { what: "window.emuHarness" });
  await page.evaluate(() => window.emuHarness.ready);
  return seconds;
};
const root = new URL("../..", import.meta.url).pathname;
const s = await createServer({ root, logLevel: "error", server: { host: "127.0.0.1", port: 5321, strictPort: true, hmr: false, watch: null }, optimizeDeps: { include: ["three", "iwer"] } });
await s.listen();
const base = "http://127.0.0.1:5321/tools/emulator/index.html?points=8000";
// (a) plain page: is the emulator ever requested?
{
  const { browser, page } = await launch({ width: 1280, height: 720 });
  const reqs = []; page.on("request", (r) => reqs.push(r.url()));
  console.log("(a0) the plain page gave its sign (window.emuHarness) after", await open(page, base), "s");
  await page.evaluate(() => window.emuHarness.run(3).then(() => 1));
  console.log("(a) plain page requests:", reqs.length, "of which emulator:", reqs.filter((u) => /iwer|xr-emulator|gl-matrix|layers-polyfill/.test(u)));
  console.log("    plain page navigator.userAgent has Quest:", await page.evaluate(() => /Quest/.test(navigator.userAgent)));
  // (b) installRuntime without forceInstall in headless Chrome
  const r = await page.evaluate(async () => {
    const warns = []; const w = console.warn; console.warn = (...a) => warns.push(a.join(" "));
    const { XRDevice, metaQuest3 } = await import("/node_modules/.vite/deps/iwer.js");
    const before = navigator.xr;
    const d = new XRDevice(metaQuest3, { stereoEnabled: true });
    d.installRuntime();
    const same = navigator.xr === before;
    const sup = await navigator.xr.isSessionSupported("immersive-vr");
    console.warn = w;
    return { navigatorXrUnchanged: same, immersiveVrSupported: sup, warns };
  }).catch((e) => "error: " + e.message);
  console.log("(b) installRuntime() without forceInstall:", JSON.stringify(r));
  await browser.close();
}
// (c) emulator: press and release between the same two frames; setPin; no hand-tracking feature
{
  const { browser, page } = await launch({ width: 1280, height: 720 });
  const reqs = []; page.on("request", (r) => reqs.push(r.url()));
  console.log("(c00) the emulator page gave its sign (window.emuHarness) after", await open(page, base + "&xr=emulator"), "s");
  console.log("(c0) emulator page requested:", reqs.filter((u) => /iwer|xr-emulator/.test(u)).map((u) => u.replace(/^.*5321/, "")));
  const r = await page.evaluate(() => {
    const h = window.emuHarness; const d = h.device(); const out = {};
    const ev = () => h.events().map((e) => `${e.type}@${e.xrFrame}`);
    h.stepAndRead();
    // idle frames: does the frame counter move without a step? compare after a macrotask later
    out.frameBefore = h.stepAndRead().read.xrFrame;
    d.primaryInputMode = "hand"; h.stepAndRead();
    let n = h.events().length;
    d.hands.right.updatePinchValue(1); d.hands.right.updatePinchValue(0);
    const a = h.stepAndRead().read; const b = h.stepAndRead().read;
    out.pressAndReleaseSameStep = { events: ev().slice(n), framesStepped: [a.xrFrame, b.xrFrame] };
    n = h.events().length;
    d.hands.right.setPinchValueImmediate(1); const c1 = h.stepAndRead().read; d.hands.right.setPinchValueImmediate(0); const c2 = h.stepAndRead().read;
    out.immediatePressThenRelease = { events: ev().slice(n), framesStepped: [c1.xrFrame, c2.xrFrame] };
    // half pinch
    n = h.events().length;
    d.hands.right.updatePinchValue(0.5); const hp = h.stepAndRead().read.sources.find((s) => s.handedness === "right");
    out.halfPinch = { thumbToIndexM: hp.thumbToIndexM, buttons: hp.buttons, events: ev().slice(n) };
    d.hands.right.updatePinchValue(0); h.stepAndRead();
    // pin the index tip
    try {
      d.hands.right.setPin({ anchor: "index-tip", target: [0.1, 0.8, -0.4] });
      const p = h.stepAndRead().read.sources.find((s) => s.handedness === "right");
      out.pinIndexTip = { asked: [0.1, 0.8, -0.4], indexTip: p.indexTip.position, targetRay: p.targetRay.position };
      d.hands.right.setPin(null);
    } catch (e) { out.pinIndexTip = "error: " + e.message; }
    // a hand shape
    try { d.hands.right.poseId = "fist"; const p = h.stepAndRead().read.sources.find((s) => s.handedness === "right"); out.fist = { poseId: d.hands.right.poseId, thumbToIndexM: p.thumbToIndexM, poseIds: d.hands.right.poseIds }; d.hands.right.poseId = "default"; } catch (e) { out.fist = "error: " + e.message; }
    // thumbstick
    d.primaryInputMode = "controller"; h.stepAndRead();
    try { d.controllers.left.updateAxes("thumbstick", 0.5, -1); const p = h.stepAndRead().read; out.afterAxes = "ok"; } catch (e) { out.afterAxes = "error: " + e.message; }
    out.frameAfter = h.stepAndRead().read.xrFrame;
    return out;
  });
  console.log("(c)", JSON.stringify(r, null, 1));
  const f1 = await page.evaluate(() => window.emuHarness.pump().pending());
  await page.waitForTimeout(1500);
  const f2 = await page.evaluate(() => window.emuHarness.stepAndRead().read.xrFrame);
  console.log("(d) after 1.5 s with no step, the next stepped frame is number", f2, "(the last one before the wait was", r.frameAfter + "); callbacks waiting in the pump:", f1);
  await browser.close();
}
await s.close(); process.exit(0);
