// Opt-in browser check, not a parallel unit worker. Run: node tests/studies-api/check.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { openPage, pngOf } from "../../tools/lib/page.mjs";
import { KEY_VIEWS } from "../../tools/lib/keyimages-plan.mjs";

const names = ["P1", "P2", "P3", "F1", "F2", "F3", "L", "H3", "H4"].map(k => KEY_VIEWS[k]);
const preset = "hand.before-draw";
const { page, close, consoleLines } = await openPage({ width: 240, height: 176, tier: "rough", query: { preset } });
try {
  const views = await page.evaluate(async preset => {
    const api = window.vrPoker;
    await api.loadTake((await api.makeTake({ preset })).text);
    return api.info().views;
  }, preset);
  for (const name of [...names, KEY_VIEWS.H5]) assert.ok(views.includes(name), name);
  const still = async name => {
    const url = await page.evaluate(name => window.vrPoker.still(name, 33), name);
    const stats = await page.evaluate(() => window.vrPoker.stats());
    assert.equal(stats.samples, 1);
    assert.ok(stats.calls > 1 && stats.triangles > 2, name);
    const hash = createHash("sha256").update(pngOf(url)).digest("hex");
    console.log(name, hash, stats.calls, stats.triangles);
    return hash;
  };
  await assert.rejects(still(names[0]), /prepareStudy/);
  const seat = await still(KEY_VIEWS.H5);
  const seen = new Map();
  for (const name of names) {
    await page.evaluate(name => window.vrPoker.prepareStudy(name), name);
    seen.set(name, await still(name));
  }
  assert.equal(new Set([seat, ...seen.values()]).size, names.length + 1);
  await assert.rejects(still(names[0]), /prepareStudy/);
  await page.evaluate(name => window.vrPoker.prepareStudy(name), names[0]);
  assert.equal(await still(names[0]), seen.get(names[0]));
  assert.equal(await still(KEY_VIEWS.H5), seat);
  assert.deepEqual(consoleLines.filter(l => /Shader Error|THREE\.WebGLProgram|GL_INVALID_|GL_OUT_OF_MEMORY/.test(l)), []);
  await page.evaluate(() => document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
  await assert.rejects(still(names[0]), /context is lost/);
} finally {
  await close();
}
