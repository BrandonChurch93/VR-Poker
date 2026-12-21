import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const dir = mkdtempSync(join(tmpdir(), "b16866-")), root = resolve("tests/B16866");
const stage = resolve(process.argv[2]);
assert.ok(stage.startsWith(resolve("out/work") + "/"));
const sum = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const capsule = join(stage, "capsule.json");
assert.equal(sum(capsule), "b07176da1ac8a066ee50dedb75aa71daf44384b0b218027c9ad9acc55cb13a31");
const { proposals, output, inputs } = JSON.parse(readFileSync(capsule));
assert.equal(sum("public/audio/manifest.json"), inputs.manifest);
for (const [file, sha] of Object.entries(output)) assert.equal(sum(join(stage, file)), sha);
// Only the visual alias lookup takes the opt-in in this in-memory bundle.
// The unmodified audio gate receives explicit arguments in each positive case.
await build({ configFile: false, logLevel: "error", publicDir: false, plugins: [{
  name: "test-only-visual-pair", enforce: "pre",
  transform(code, id) {
    if (!id.endsWith("/src/faces/gesture-pulse.ts")) return;
    assert.ok(code.includes("const aliases = gestureAliases();"));
    return code.replace("const aliases = gestureAliases();", "const aliases = gestureAliases(" + JSON.stringify(proposals) + ");");
  },
}], build: { outDir: dir, emptyOutDir: false, minify: false, target: "es2022",
  lib: { entry: join(root, "probe.js"), formats: ["iife"], name: "Probe", fileName: () => "probe-bundle.js" } } });
const server = await serveDirs([dir, root, join(stage, "public"), resolve("public")]);
try {
  const session = await launch({ width: 320, height: 180 });
  try {
    console.log("Chromium", session.browser.version());
    await session.page.goto(server.address);
    const rows = await session.page.evaluate(p => window.measure(p), proposals);
    assert.equal(rows.length, 4);
    for (const row of rows) {
      console.log(JSON.stringify(row));
      assert.equal(row.negative, 0);
      assert.equal(row.frames, row.id === "F1.07" ? 37440 : 51360);
      assert.equal(row.starts, row.id === "F1.07" ? 2 : 3);
      assert.ok(row.jaw > 0 && row.level > 0 && row.output > 0 && row.output < 1);
      assert.ok(row.speech > 0 && row.after === 0 && row.fadeError < .00001);
    }
  } finally {
    console.log(session.consoleLines.filter(l => l.startsWith("pageerror:")));
    await session.close();
  }
} finally { await server.close(); }
