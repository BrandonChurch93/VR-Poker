import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const root = resolve("tests/B16891"), dir = mkdtempSync(join(tmpdir(), "fan-path-"));
await build({ configFile: false, publicDir: false, logLevel: "error",
  build: { outDir: dir, emptyOutDir: false, target: "es2022", minify: false,
    lib: { entry: join(root, "native.js"), formats: ["iife"], name: "Fan", fileName: () => "native.js" } } });
const server = await serveDirs([dir, root, process.env.B16891_PUBLIC ?? "public"]);
try {
  const session = await launch({ width: 320, height: 180 });
  try {
    console.log(session.browser.version());
    await session.page.goto(server.address);
    const errors = [];
    for (const codec of ["opus", "mp3"]) {
      const result = await session.page.evaluate(c => window.checkFan(c), codec);
      console.log(JSON.stringify(result));
      errors.push(...result.errors);
    }
    assert.deepEqual(session.consoleLines.filter(l => l.startsWith("pageerror:")), []);
    assert.deepEqual(server.missing.filter(f => f !== "/favicon.ico"), []);
    assert.deepEqual(errors, []);
  } finally { await session.close(); }
} finally { await server.close(); }
