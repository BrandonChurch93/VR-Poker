#!/usr/bin/env node
// node tools/emulator/measure.mjs [--frames 60] [--warmup 10] [--only plain|emulator] [--big]
// Starts a Vite server on the repo root, opens tools/emulator/index.html in the workspace's headless
// browser (WebGL2 in software), steps frames itself and writes tools/emulator/records/.
// Needs `iwer` in node_modules (see README.md); it is not in package.json on this branch.
// No wall-clock waits: every frame is drawn because this script asked for it.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer as netServer } from "node:net";
import { createRequire } from "node:module";
import { createServer } from "vite";
import { launch, browserVersion } from "../lib/browser.mjs";
import { root, config, machine, mountainTime, commit, dirty } from "../lib/paths.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const records = join(here, "records");
mkdirSync(records, { recursive: true });
const require = createRequire(import.meta.url);
const version = (name) => {
  try {
    return require(join(root, "node_modules", name, "package.json")).version;
  } catch {
    return "not installed";
  }
};

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const frames = Number(flag("frames", 60));
const warmup = Number(flag("warmup", 10));
const only = flag("only", "");
const big = args.includes("--big");
const cfg = config();
const film = cfg.faces.budgets.film.headPoints;
const rough = cfg.faces.budgets.rough.headPoints;
const W = cfg.formats.preview.width;
const H = cfg.formats.preview.height;

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = netServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const pct = (sorted, p) => {
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
};
const round = (n) => Math.round(n * 10) / 10;
const stats = (values) => {
  const s = values.slice().sort((a, b) => a - b);
  return { p10: round(pct(s, 0.1)), median: round(pct(s, 0.5)), p90: round(pct(s, 0.9)), min: round(s[0]), max: round(s[s.length - 1]), frames: s.length };
};

const port = await freePort();
const server = await createServer({
  root,
  logLevel: "error",
  clearScreen: false,
  // No file watching and no hot reload: a file saved under the repo while a test runs must not reload the page.
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  // Pre-bundle both before the page loads, so the first dynamic import of the emulator does not wait for
  // Vite to bundle it (and can never trigger Vite's reload after finding a new dependency).
  optimizeDeps: { include: ["three", "iwer"] },
});
await server.listen();

const cases = [
  { id: "plain.film", mode: "plain", points: film, width: W, height: H, still: "full" },
  { id: "plain.rough", mode: "plain", points: rough, width: W, height: H, still: "none" },
  { id: "emulator.film", mode: "emulator", points: film, width: W, height: H, still: "left", input: true },
  { id: "emulator.rough", mode: "emulator", points: rough, width: W, height: H, still: "none" },
];
// Controls: the same heads built with no shapes at all, to show what carrying 69 shapes costs by itself.
cases.push({ id: "plain.film.noShapes", mode: "plain", points: film, width: W, height: H, still: "none", targets: 0 });
cases.push({ id: "emulator.film.noShapes", mode: "emulator", points: film, width: W, height: H, still: "none", targets: 0 });
if (big) cases.push({ id: "emulator.film.bigWindow", mode: "emulator", points: film, width: 3360, height: 1760, still: "none", note: "window size chosen by this script (1680x1760 an eye), not a size the emulator gives" });

const results = [];
let inputProof = null;
let exitCode = 0;
for (const c of cases) {
  if (only && c.mode !== only) continue;
  const started = Date.now();
  // A fresh browser for every case, so one case's memory never slows the next.
  const { browser, page, consoleLines } = await launch({ width: c.width, height: c.height });
  try {
    const url = `http://127.0.0.1:${port}/tools/emulator/index.html?points=${c.points}&w=${c.width}&h=${c.height}${c.mode === "emulator" ? "&xr=emulator" : ""}${c.targets !== undefined ? `&targets=${c.targets}` : ""}`;
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => window.emuHarness, null, { timeout: 180000 });
    await page.evaluate(() => window.emuHarness.ready);
    const firstFrame = await page.evaluate(() => {
      const r = window.emuHarness.step();
      return { drawMs: r.drawMs, stepMs: r.stepMs };
    });
    await page.evaluate((n) => window.emuHarness.run(n).then(() => true), Math.max(0, warmup - 1));
    const run = await page.evaluate(([n, still]) => window.emuHarness.run(n, still), [frames, c.still]);
    const last = run[run.length - 1];
    if (last.still) {
      const file = join(records, c.mode === "emulator" ? "still.emulator.left-eye.png" : "still.plain.png");
      writeFileSync(file, Buffer.from(last.still.split(",")[1], "base64"));
    }
    // How the cost grows with the number of shapes in use: the same frame number, n shapes a head.
    const growth = [];
    for (const n of c.targets === 0 ? [] : [0, 1, 10, 35, 69]) {
      const g = await page.evaluate(async (count) => {
        const h = window.emuHarness;
        h.setActive(count);
        await h.run(3); // the shader does not change with the count, but let caches settle
        const out = [];
        for (let i = 0; i < 9; i++) {
          h.setFrame(1000); // the same frame every time
          out.push(h.step());
          await new Promise((r) => {
            const ch = new MessageChannel();
            ch.port1.onmessage = () => r();
            ch.port2.postMessage(0);
          });
        }
        h.setActive(null);
        return out.map((f) => ({ drawMs: f.drawMs, stepMs: f.stepMs, active: f.activePerHead }));
      }, n);
      growth.push({ activeShapesPerHead: n, firstFrameDrawMs: round(g[0].drawMs), drawMs: stats(g.map((f) => f.drawMs)), stepMs: stats(g.map((f) => f.stepMs)), readBack: g[0].active });
    }
    // The room, table and lamp alone: what is left is what the three heads cost.
    const empty = await page.evaluate(async () => {
      const h = window.emuHarness;
      h.setHeadsVisible(false);
      await h.run(3);
      const frames = await h.run(9);
      h.setHeadsVisible(true);
      await h.run(1);
      return frames.map((f) => ({ drawMs: f.drawMs, calls: f.calls, triangles: f.triangles }));
    });
    const info = await page.evaluate(() => {
      const i = window.emuHarness.info();
      delete i.shapeNames;
      return i;
    });
    let views = null;
    if (c.mode === "emulator") {
      views = await page.evaluate(() => window.emuHarness.stepAndRead().read.views);
    }
    if (c.input) {
      inputProof = await page.evaluate(() => {
        const h = window.emuHarness;
        const d = h.device();
        const log = [];
        const eventsSince = (n) => h.events().slice(n);
        const stepNote = (what, pick) => {
          const before = h.events().length;
          const r = h.stepAndRead().read;
          log.push({ what, xrFrame: r.xrFrame, read: pick(r), events: eventsSince(before) });
        };
        const right = (r) => r.sources.find((s) => s.handedness === "right") ?? null;
        const left = (r) => r.sources.find((s) => s.handedness === "left") ?? null;
        // 1. head
        d.position.set(0.1, 1.5, 0.4);
        d.quaternion.set(0, 0.17365, 0, 0.98481); // 20 degrees to the left about the up axis
        stepNote("set head to (0.1, 1.5, 0.4), turned 20 degrees about up", (r) => ({ viewer: r.viewer, eyes: r.views.map((v) => ({ eye: v.eye, position: v.position })) }));
        // 2. tracked hands
        d.primaryInputMode = "hand";
        d.hands.right.position.set(0.2, 1.1, -0.3);
        d.hands.right.quaternion.set(0, 0, 0, 1);
        d.hands.left.position.set(-0.2, 1.1, -0.3);
        d.hands.left.quaternion.set(0, 0, 0, 1);
        stepNote("switch to tracked hands; right hand set to (0.2, 1.1, -0.3), left to (-0.2, 1.1, -0.3)", (r) => ({ sources: r.sources.map((s) => ({ handedness: s.handedness, hand: s.hand, joints: s.joints, profiles: s.profiles, targetRayMode: s.targetRayMode })), right: right(r), left: left(r) }));
        d.hands.right.updatePinchValue(1);
        stepNote("right hand pinch set to 1", (r) => ({ thumbToIndexM: right(r)?.thumbToIndexM, buttons: right(r)?.buttons, targetRay: right(r)?.targetRay }));
        stepNote("right hand pinch held one more frame", (r) => ({ thumbToIndexM: right(r)?.thumbToIndexM, buttons: right(r)?.buttons }));
        d.hands.right.updatePinchValue(0);
        stepNote("right hand pinch set to 0", (r) => ({ thumbToIndexM: right(r)?.thumbToIndexM, buttons: right(r)?.buttons }));
        d.hands.right.position.set(0.05, 0.95, -0.45);
        stepNote("right hand moved to (0.05, 0.95, -0.45)", (r) => ({ targetRay: right(r)?.targetRay, wrist: right(r)?.wrist, grip: right(r)?.grip }));
        d.hands.left.updatePinchValue(1);
        stepNote("left hand pinch set to 1", (r) => ({ thumbToIndexM: left(r)?.thumbToIndexM, buttons: left(r)?.buttons }));
        d.hands.left.updatePinchValue(0);
        stepNote("left hand pinch set to 0", (r) => ({ thumbToIndexM: left(r)?.thumbToIndexM }));
        // 3. controllers
        d.primaryInputMode = "controller";
        d.controllers.right.position.set(0.25, 1.0, -0.35);
        d.controllers.right.quaternion.set(0, 0, 0, 1);
        d.controllers.left.position.set(-0.25, 1.0, -0.35);
        d.controllers.left.quaternion.set(0, 0, 0, 1);
        stepNote("switch to controllers; right set to (0.25, 1.0, -0.35), left to (-0.25, 1.0, -0.35)", (r) => ({ sources: r.sources.map((s) => ({ handedness: s.handedness, hand: s.hand, profiles: s.profiles, targetRayMode: s.targetRayMode })), right: right(r), left: left(r) }));
        d.controllers.right.updateButtonValue("trigger", 1);
        stepNote("right trigger set to 1", (r) => ({ buttons: right(r)?.buttons }));
        d.controllers.right.updateButtonValue("trigger", 0);
        stepNote("right trigger set to 0", (r) => ({ buttons: right(r)?.buttons }));
        d.controllers.right.updateButtonValue("squeeze", 1);
        stepNote("right squeeze set to 1", (r) => ({ buttons: right(r)?.buttons }));
        d.controllers.right.updateButtonValue("squeeze", 0);
        stepNote("right squeeze set to 0", (r) => ({ buttons: right(r)?.buttons }));
        d.controllers.left.updateButtonValue("trigger", 1);
        d.controllers.left.updateButtonValue("squeeze", 1);
        stepNote("left trigger and squeeze set to 1 in the same frame", (r) => ({ buttons: left(r)?.buttons }));
        d.controllers.left.updateButtonValue("trigger", 0);
        d.controllers.left.updateButtonValue("squeeze", 0);
        stepNote("left trigger and squeeze set to 0", (r) => ({ buttons: left(r)?.buttons }));
        return { steps: log, allEvents: h.events() };
      });
    }
    const result = {
      case: c.id,
      mode: c.mode,
      note: c.note,
      window: { width: c.width, height: c.height },
      canvas: info.canvas,
      perEye: views ? views.map((v) => ({ eye: v.eye, ...v.viewport, fovYDegrees: v.fovYDegrees, fovXDegrees: v.fovXDegrees })) : null,
      pointsPerHead: info.heads.map((h) => h.vertices),
      trianglesPerHead: info.heads.map((h) => h.triangles),
      morphTargetsPerHead: info.heads.map((h) => h.morphTargets),
      morphNamesMatchConfig: info.heads.every((h) => h.morphNamesMatch),
      activeShapesPerHeadSeen: [Math.min(...run.flatMap((f) => f.activePerHead)), Math.max(...run.flatMap((f) => f.activePerHead))],
      warmupFrames: warmup,
      firstFrameDrawMs: round(firstFrame.drawMs),
      drawMs: stats(run.map((f) => f.drawMs)),
      stepMs: stats(run.map((f) => f.stepMs)),
      drawCalls: last.calls,
      triangles: last.triangles,
      lastPixel: last.pixel,
      growth,
      withoutHeads: { drawMs: stats(empty.map((f) => f.drawMs)), drawCalls: empty[0].calls, triangles: empty[0].triangles },
      emulatorOwnMs: c.mode === "emulator" ? stats(run.map((f) => f.stepMs - f.drawMs)) : null,
      geometryBuildMs: info.buildMs,
      morphFloatMbPerHead: info.heads[0].morphFloatMb,
      emulator: info.emulator,
      renderer: info.renderer,
      userAgent: info.userAgent,
      wallSeconds: Math.round((Date.now() - started) / 100) / 10,
    };
    results.push(result);
    console.log(`${c.id}: draw ${result.drawMs.median} ms median (p10 ${result.drawMs.p10}, p90 ${result.drawMs.p90}), whole step ${result.stepMs.median} ms, ${result.drawCalls} draw calls, ${result.triangles} triangles, canvas ${info.canvas.width}x${info.canvas.height}, ${result.wallSeconds} s`);
    console.log(`   heads hidden: draw ${result.withoutHeads.drawMs.median} ms median, ${result.withoutHeads.drawCalls} draw calls`);
    for (const g of growth) console.log(`   ${g.activeShapesPerHead} shapes a head: draw ${g.drawMs.median} ms median`);
  } catch (e) {
    exitCode = 1;
    console.error(`${c.id} failed: ${e.message}`);
    for (const l of consoleLines.slice(-12)) console.error("  page " + l);
    results.push({ case: c.id, failed: e.message.split("\n")[0], console: consoleLines.slice(-12) });
  } finally {
    await browser.close();
  }
}
// Two close looks at one face, none and all of its shapes in use, to show the shapes move. Not timed.
if (!only) {
  const { browser, page } = await launch({ width: W, height: H });
  try {
    await page.goto(`http://127.0.0.1:${port}/tools/emulator/index.html?points=${film}&cam=close`, { waitUntil: "load" });
    await page.waitForFunction(() => window.emuHarness, null, { timeout: 180000 });
    for (const [n, name] of [[0, "0-shapes"], [69, "69-shapes"]]) {
      const still = await page.evaluate((count) => {
        const h = window.emuHarness;
        h.setActive(count);
        h.setFrame(1000);
        return h.step("full").still;
      }, n);
      writeFileSync(join(records, `look.close.${name}.png`), Buffer.from(still.split(",")[1], "base64"));
    }
  } catch (e) {
    console.error(`close looks failed: ${e.message}`);
  } finally {
    await browser.close();
  }
}
await server.close();

const out = {
  what: "Three morphing heads, plain page and WebXR emulator (IWER, Meta Quest 3 profile). The emulator is not a headset: what a real Quest 3 does is UNKNOWN.",
  label: "MEASURED on this machine by tools/emulator/measure.mjs",
  when: mountainTime(),
  commit: commit() + (dirty() ? "+changes" : ""),
  machine: machine(),
  browser: browserVersion(),
  packages: { three: version("three"), iwer: version("iwer"), "gl-matrix": version("gl-matrix"), "webxr-layers-polyfill": version("webxr-layers-polyfill"), vite: version("vite"), "playwright-core": version("playwright-core") },
  timing: {
    drawMs: "set the face values, renderer.render, then a 1x1 gl.readPixels; performance.now() around the three",
    stepMs: "plain: the same as drawMs. emulator: around the one call that steps the frame pump, so the emulator's own frame work (its clear of the canvas, poses, input) is inside",
    framesTimed: frames,
    warmupFrames: warmup,
    growth: "9 draws of frame 1000 with exactly n shapes in use on each head, after 3 settling frames",
    withoutHeads: "9 draws with the three heads hidden, after 3 settling frames: the room box, the table disc and the lamp's shadow pass alone",
    emulatorOwnMs: "stepMs minus drawMs of the same frame",
  },
  cases: results,
  inputProof,
};
writeFileSync(join(records, only ? `emulator_measure.${only}.json` : "emulator_measure.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Written ${join("tools", "emulator", "records", only ? `emulator_measure.${only}.json` : "emulator_measure.json")}`);
process.exit(exitCode);
