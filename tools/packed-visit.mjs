// node tools/packed-visit.mjs [out/work/play/site] [both|index|pack|clean]
// Damage selected first loads, then let the real browser fetch, decode and start
// the opening line. A caption alone must not count as successful playback.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch } from "./lib/browser.mjs";
import { serve } from "./hostcheck.mjs";

const site = resolve(process.argv[2] ?? "out/work/play/site");
const fault = process.argv[3] ?? "both";
assert.ok(["both", "index", "pack", "clean"].includes(fault));
const breakIndex = fault === "index" || fault === "both";
const breakPack = fault === "pack" || fault === "both";
const read = (file) => readFileSync(join(site, file));
const manifest = JSON.parse(read("packs/manifest.json"));
const index = JSON.parse(read(manifest.audioIndex));
const line = "E1.01";
const [pack, offset, length] = index.entries[`audio/opus/voice/${line}.ogg`];
const filename = index.packs[pack];
const bytes = read(filename);
assert.ok(length > 0 && bytes.length >= offset + length);
const sha256 = createHash("sha256").update(bytes.subarray(offset, offset + length)).digest("hex");
const sent = { [manifest.audioIndex]: [], [filename]: [] };
const host = await serve(site, { transformBody(path, original) {
  if (!Object.hasOwn(sent, path)) return original;
  let result = original;
  if (!sent[path].length) {
    if (path === manifest.audioIndex && breakIndex) result = original.subarray(0, 1);
    if (path === filename && breakPack) result = original.subarray(0, offset + Math.floor(length / 2));
  }
  sent[path].push(result.length);
  console.log("Sent", path, result.length, "of", original.length, "bytes");
  return result;
} });
try {
  const { page, close } = await launch({ width: 896, height: 504, frameLimit: true,
    extraArgs: ["--js-flags=--optimize-for-size", "--disable-background-networking"] });
  try {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.setDefaultTimeout(120_000);
    // Leave the browser's network stack enabled and observe the cache mode.
    await page.addInitScript(({ length, paths }) => {
      const requests = {};
      const starts = [];
      window.packedProof = { requests, starts };
      const fetchReal = window.fetch;
      window.fetch = function (input, options) {
        const path = new URL(input instanceof Request ? input.url : input, location.href).pathname.slice(1);
        if (paths.includes(path)) (requests[path] ??= []).push(options?.cache ?? input?.cache ?? "default");
        return fetchReal.call(this, input, options);
      };
      const known = new WeakMap();
      const decode = BaseAudioContext.prototype.decodeAudioData;
      BaseAudioContext.prototype.decodeAudioData = function (raw, ...rest) {
        // The platform detaches raw. Only copy candidates of the right size.
        const candidate = raw.byteLength === length ? raw.slice(0) : null;
        const decoded = decode.call(this, raw, ...rest);
        if (candidate) decoded.then((buffer) => known.set(buffer, candidate), () => {});
        return decoded;
      };
      const play = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        const buffer = this.buffer;
        const bytes = known.get(buffer);
        const result = play.apply(this, args);
        if (bytes) {
          const item = { duration: buffer.duration, offset: args[1] ?? 0, sha256: null };
          starts.push(item);
          crypto.subtle.digest("SHA-256", bytes).then((digest) => {
            item.sha256 = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, "0")).join("");
          });
        }
        return result;
      };
    }, { length, paths: [manifest.audioIndex, filename] });
    await page.goto(host.address + "?seed=1987&w=384&h=216");
    await page.waitForFunction(() => window.vrPoker?.ready);
    await page.evaluate(() => window.vrPoker.ready);
    await page.locator("#sit").click();
    await page.waitForFunction(() => window.vrPoker.seated() && document.body.dataset.page === "seated");
    const start = await page.evaluate(() => {
      const w = window.vrPoker.step(3);
      return { seed: w.seed, mode: w.mode, autoplay: w.hands.autoplay,
        lines: w.talk.speaking.map(({ speaker, lineId }) => [speaker, lineId]), ...window.packedProof };
    });
    console.log("Seated", fault, JSON.stringify(start));
    assert.equal(start.seed, 1987);
    assert.equal(start.mode, "live");
    assert.ok(!start.autoplay);
    assert.ok(start.lines.some(([man, id]) => man === "Donnie" && id === line));
    for (const [path, damaged] of [[manifest.audioIndex, breakIndex], [filename, breakPack]]) {
      assert.deepEqual(start.requests[path], damaged ? ["default", "reload"] : ["default"], path);
      assert.equal(sent[path].length, damaged ? 2 : 1);
      assert.equal(sent[path].at(-1), read(path).length);
    }
    await page.waitForFunction((hash) => window.packedProof.starts.some((s) => s.sha256 === hash), sha256, { timeout: 15_000 });
    const starts = await page.evaluate(() => window.packedProof.starts);
    const played = starts.filter((s) => s.sha256 === sha256);
    assert.equal(played.length, 1);
    assert.ok(played[0].duration > 0 && played[0].offset < played[0].duration);
    assert.deepEqual(Array.from(host.asked.keys()).filter((path) => /^audio\/(?:opus|mp3)\/voice\//.test(path)), []);
    assert.deepEqual(host.missing, []);
    assert.deepEqual(errors, []);
    console.log("PASS", JSON.stringify({ commit: manifest.commit, fault, line, length, ...played[0], errors, missing: host.missing }));
  } finally {
    await close();
  }
} finally {
  await host.close();
}
