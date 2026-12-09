#!/usr/bin/env node
// B3664 (3), step 1: how long the browser's own decoder takes for each shipped opus file, MEASURED in the build's
// headless browser on this machine (decodeAudioData on a context of 48,000 Hz; one file at a time; the median of
// three decodes). On a headset: UNKNOWN. Nothing of the tree is written. Out: /tmp/look/mend/b3664/decode-ms.json
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const root = "/home/user/workspace/VR-Poker";
const { launch } = await import(`${root}/tools/lib/browser.mjs`);
const { serveDirs } = await import(`${root}/tools/lib/frozen.mjs`);
const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const files = [];
for (const [id, item] of Object.entries(m.items)) for (const p of item.pieces) files.push({ id, kind: item.kind, file: p.file, seconds: p.seconds });
const dir = mkdtempSync(join(tmpdir(), "decodetimes-"));
writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">');
const served = await serveDirs([dir, join(root, "public")]);
const { browser, page } = await launch({ width: 320, height: 200 });
const out = {};
try {
  await page.goto(served.address, { waitUntil: "load" });
  for (let i = 0; i < files.length; i += 60) {
    const part = files.slice(i, i + 60);
    const got = await page.evaluate(async (list) => {
      const ctx = new OfflineAudioContext(2, 48000, 48000);
      const res = [];
      for (const f of list) {
        const bytes = await (await fetch(`audio/opus/${f}.ogg`)).arrayBuffer();
        const ms = [];
        let b = null;
        for (let k = 0; k < 3; k++) {
          const copy = bytes.slice(0);
          const t0 = performance.now();
          b = await ctx.decodeAudioData(copy);
          ms.push(performance.now() - t0);
        }
        ms.sort((x, y) => x - y);
        res.push({ file: f, bytes: bytes.byteLength, ms: ms[1], msAll: ms, channels: b.numberOfChannels, length: b.length, rate: b.sampleRate });
      }
      return res;
    }, part.map((f) => f.file));
    got.forEach((g, k) => (out[g.file] = { ...g, id: part[k].id, kind: part[k].kind, seconds: part[k].seconds }));
  }
} finally {
  await browser.close();
  await served.close?.();
}
writeFileSync("/tmp/look/mend/b3664/decode-ms.json", JSON.stringify(out, null, 0));
const by = (kind) => Object.values(out).filter((x) => x.kind === kind);
for (const kind of ["line", "sound", "music"]) {
  const v = by(kind);
  if (!v.length) continue;
  const ms = v.map((x) => x.ms).sort((a, b) => a - b);
  const top = v.reduce((a, b) => (b.ms > a.ms ? b : a));
  console.log(`${kind}: ${v.length} files; decode ms: least ${ms[0].toFixed(1)}, median ${ms[ms.length >> 1].toFixed(1)}, most ${ms[ms.length - 1].toFixed(1)} (${top.file}, ${top.seconds} s); ms of decode a second of sound, median ${(v.map((x) => x.ms / x.seconds).sort((a, b) => a - b)[v.length >> 1]).toFixed(2)}; channels ${[...new Set(v.map((x) => x.channels))].join(",")}; rate ${[...new Set(v.map((x) => x.rate))].join(",")}`);
}
process.exit(0);
