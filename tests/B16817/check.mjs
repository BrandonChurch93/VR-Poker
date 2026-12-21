import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const dir = mkdtempSync(join(tmpdir(), "b16817-"));
const root = resolve("tests/B16817");
await build({ configFile: false, logLevel: "error", publicDir: false, build: {
  outDir: dir, emptyOutDir: false, minify: false,
  lib: { entry: join(root, "probe.js"), formats: ["iife"], name: "NativeProbe", fileName: () => "native-bundle.js" },
} });
const server = await serveDirs([dir, root, resolve("public")]);
try {
  const session = await launch({ width: 320, height: 180 });
  try {
    console.log("Chromium", session.browser.version());
    await session.page.goto(server.address);
    const result = await session.page.evaluate(() => window.measure());
    console.log(JSON.stringify(result, null, 2));
    const [normal, seated, next] = result.data;
    for (const phase of result.data) {
      assert.equal(phase.limiter, "on");
      assert.deepEqual(phase.before, ["line:Donnie"]);
      assert.ok(phase.preVoice.rms.every(v => v > 0));
      assert.ok(phase.watch.rms.every(v => v > 0));
    }
    assert.ok(normal.voice.rms.every(v => v > 0));
    assert.deepEqual(seated.previous, ["line:Donnie"]);
    for (const phase of [seated, next]) {
      assert.equal(phase.native, "suspended");
      assert.equal(phase.adapter, "interrupted");
      assert.equal(phase.frozen, phase.at);
      assert.deepEqual(phase.remaining, []);
      assert.ok(phase.master > 0);
      for (let c = 0; c < 2; c++) {
        const ratio = normal.watch.rms[c] / phase.watch.rms[c];
        console.log("running/recovered dry button RMS", phase.mode, c, ratio);
        assert.ok(Math.abs(ratio - result.expectedDuck) < 1e-4);
        const feed = normal.feed.rms[c] / phase.feed.rms[c];
        console.log("running/recovered room feed RMS", phase.mode, c, feed);
        assert.ok(Math.abs(feed - result.expectedDuck) < 1e-4);
      }
      assert.ok(phase.activeGain.every(v => Math.abs(v - 1) < 1e-5));
      assert.deepEqual(phase.voice.peak, [0, 0]);
    }
    console.log("Active signal checks passed. Checking idle AudioParam readback separately.");
    for (const phase of [seated, next]) {
      assert.ok(phase.effectGain.every(v => Math.abs(v - 1) < 1e-5));
    }
    console.log("Control and routing assertions passed; inspect all PCM windows separately for residual audio.");
  } finally {
    console.log(session.consoleLines.filter(line => line.startsWith("pageerror:")));
    await session.close();
  }
} finally {
  await server.close();
}
