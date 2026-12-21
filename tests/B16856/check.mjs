import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const dir = mkdtempSync(join(tmpdir(), "b16856-")), root = resolve("tests/B16856");
const stage = resolve(process.argv[2]);
assert.ok(stage.startsWith(resolve("out/work") + "/"));
const sum = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const capsule = join(stage, "capsule.json");
assert.equal(sum(capsule), "376017d1ef0b503f1e01791d3664e0289b18c955f8261a18ac4a0525db11dffc");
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
    for (const row of rows) console.log(JSON.stringify(row));
    const excerpts = await session.page.evaluate(() => window.excerpt());
    assert.equal(excerpts.length, 2);
    const pcm = Buffer.concat(excerpts.map(x => Buffer.from(x, "base64")));
    assert.equal(pcm.length, 4 * 48000 * 8);
    const header = Buffer.from("524946460000000057415645666d7420100000000300020080bb000000dc0500080020006461746100000000", "hex");
    header.writeUInt32LE(pcm.length + 36, 4);
    header.writeUInt32LE(pcm.length, 40);
    const file = resolve("out/work/B16856-private.wav");
    assert.equal(realpathSync("out/work"), resolve("out/work"));
    writeFileSync(file, Buffer.concat([header, pcm]), { flag: "wx", mode: 0o600 });
    console.log("Private stereo float WAV", sum(file));
    assert.equal(rows.length, 12);
    for (const row of rows) {
      assert.equal(row.limiter, "on");
      assert.ok(row.output > 0 && row.output < 1 && !row.clips);
      assert.equal(row.quiet, 0);
      assert.equal(row.starts, row.mode === "natural" ? 1 : 2);
      assert.ok(row.gesture > 0 && row.after === 0);
      assert.equal(row.held76, row.id === "F1.36" && row.mode === "natural");
      assert.equal(row.frames, row.id === "F1.36" ? 66240 : 30240);
      if (row.mode !== "natural") assert.ok(row.reply > 0);
    }
  } finally {
    console.log(session.consoleLines.filter(l => l.startsWith("pageerror:")));
    await session.close();
  }
} finally { await server.close(); }
