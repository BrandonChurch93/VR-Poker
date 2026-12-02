// Every shipped file of public/audio/manifest.json decoded in the build's own browser (decodeAudioData, the call
// the game's loader makes), and each loop's check run again on the samples the browser gave back.
// No ElevenLabs call, no credits. ffmpeg's decoder is what `ship` measures with; this is the second decoder.
//
//   node pipeline/sound/browsercheck.mjs      writes audio/records/BROWSER-DECODE.md and .json; exit 2 if a file fails
import fs from "node:fs";
import path from "node:path";
import { launch, browserVersion } from "../../tools/lib/browser.mjs";
import { checkLoop, peak, db } from "../../tools/lib/audiochecks.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const checks = config.elevenlabs.checks;
import { readManifest } from "./lib/ship.mjs";
const m = readManifest(path.join(root, "public/audio/manifest.json"));
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";

const { browser, page } = await launch({ width: 320, height: 180 });
const decodeInPage = (b64, rate) =>
  page.evaluate(
    async ({ b64, rate }) => {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const ctx = new OfflineAudioContext(2, 1, rate);
      let buf;
      try {
        buf = await ctx.decodeAudioData(bytes.buffer);
      } catch (e) {
        return { ok: false, error: `${e && e.name ? e.name + ": " : ""}${e && e.message ? e.message : String(e)}` };
      }
      const out = [];
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const u8 = new Uint8Array(buf.getChannelData(c).buffer.slice(0));
        let s = "";
        for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
        out.push(btoa(s));
      }
      return { ok: true, length: buf.length, sampleRate: buf.sampleRate, channels: buf.numberOfChannels, data: out };
    },
    { b64, rate },
  );
const floats = (b64) => {
  const b = Buffer.from(b64, "base64");
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4).slice();
};

const rows = [];
const sets = Object.keys(m.sets);
const items = [...m.sfx.map((e) => ({ e, what: "sound" })), ...m.voice.map((e) => ({ e, what: "voice" })), ...(m.decodeTest ? [{ e: { id: "decode-test", seconds: null, files: m.decodeTest }, what: "decode test" }] : [])];
for (const { e, what } of items) {
  for (const set of sets) {
    const f = e.files?.[set];
    if (!f) continue;
    const rate = m.sets[set].sampleRate;
    const res = await decodeInPage(fs.readFileSync(path.join(root, f.file)).toString("base64"), rate);
    const row = { id: e.id, what, set, file: f.file, ok: res.ok, error: res.error ?? null, seconds: null, ffmpegSeconds: f.seconds, sameLength: null, peakDb: null, loop: null };
    if (res.ok) {
      const chans = res.data.map(floats);
      const mono = new Float32Array(res.length);
      for (let i = 0; i < res.length; i++) {
        let s = 0;
        for (const c of chans) s += c[i];
        mono[i] = s / chans.length;
      }
      row.seconds = Math.round((res.length / res.sampleRate) * 1000) / 1000;
      row.sameLength = Math.abs(row.seconds - f.seconds) <= 0.001;
      row.peakDb = Math.round(db(Math.max(...chans.map((c) => peak(c)))) * 10) / 10;
      const L = e.loop?.sets?.[set];
      if (L) {
        const stretch = mono.subarray(Math.round(L.start * res.sampleRate), Math.round(L.end * res.sampleRate));
        const lines = checkLoop(stretch, res.sampleRate, checks);
        row.loop = { wrapped: L.wrapped, start: L.start, end: L.end, pass: lines.every((l) => l.pass) && stretch.length === Math.round((L.end - L.start) * res.sampleRate), ffmpegPass: L.proven, lines: lines.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`) };
      }
    }
    rows.push(row);
  }
}
await browser.close();

const bad = rows.filter((r) => !r.ok);
const lengthOff = rows.filter((r) => r.ok && r.sameLength === false && r.ffmpegSeconds !== null);
const loops = rows.filter((r) => r.loop);
const loopsBad = loops.filter((r) => !r.loop.pass);
const out = { when: mtNow(), browser: browserVersion(), files: rows.length, decoded: rows.length - bad.length, rows };
fs.writeFileSync(path.join(root, "audio/records/BROWSER-DECODE.json"), JSON.stringify(out, null, 1) + "\n");
const L = [];
L.push("# The shipped files, decoded in the build's own browser");
L.push("");
L.push(`Written by \`node pipeline/sound/browsercheck.mjs\`, ${out.when}. Browser: ${JSON.stringify(out.browser)}. All MEASURED. No ElevenLabs call and no credits.`);
L.push("");
L.push("- Each file of `public/audio/manifest.json`, in both sets, was handed to `decodeAudioData` on an `OfflineAudioContext` at the set's own rate: the call the game's loader makes.");
L.push("- A loop's check (`kit/12-SOUND.md`, section 6) was run again on the samples the browser gave back, over the stretch the game repeats (`start` to `end` in the manifest).");
L.push("- UNKNOWN: the Meta Quest browser and Safari; how any file sounds (nobody in the build can hear).");
L.push("");
for (const set of sets) {
  const mine = rows.filter((r) => r.set === set);
  L.push(`- Set \`${set}\`: ${mine.filter((r) => r.ok).length} of ${mine.length} files decode; ${mine.filter((r) => r.ok && r.sameLength).length} of ${mine.filter((r) => r.ok && r.ffmpegSeconds !== null).length} have the length ffmpeg gave within 0.001 s; loops that pass on the browser's samples: ${mine.filter((r) => r.loop?.pass).length} of ${mine.filter((r) => r.loop).length}.`);
}
L.push("");
L.push(`## Files that do not decode (${bad.length})`);
L.push("");
L.push(...(bad.length ? bad.map((r) => `- \`${r.file}\`: ${r.error}`) : ["None."]));
L.push("");
L.push(`## Files whose length differs from ffmpeg's by more than 0.001 s (${lengthOff.length})`);
L.push("");
L.push(...(lengthOff.length ? lengthOff.map((r) => `- \`${r.file}\`: ${r.seconds} s in the browser, ${r.ffmpegSeconds} s by ffmpeg`) : ["None."]));
L.push("");
L.push(`## Loops (${loops.length} files)`);
L.push("");
L.push("| Loop | Set | Shipped | Stretch the game repeats | Browser | ffmpeg | The browser's numbers |");
L.push("| --- | --- | --- | --- | --- | --- | --- |");
for (const r of loops) L.push(`| \`${r.id}\` | ${r.set} | ${r.loop.wrapped ? "wrapped" : "as it is"} | ${r.loop.start} to ${r.loop.end} s | ${r.loop.pass ? "PASS" : "FAIL"} | ${r.loop.ffmpegPass ? "PASS" : "FAIL"} | ${r.loop.lines.join("; ")} |`);
L.push("");
fs.writeFileSync(path.join(root, "audio/records/BROWSER-DECODE.md"), L.join("\n"));
console.log(`Browser decode: ${out.decoded} of ${out.files} files decode; ${lengthOff.length} differ in length from ffmpeg; loops ${loops.length - loopsBad.length} of ${loops.length} pass.`);
for (const r of [...bad, ...loopsBad]) console.log(`  ${r.ok ? "LOOP FAILS" : "DOES NOT DECODE"}: ${r.file}${r.ok ? `: ${r.loop.lines.join("; ")}` : `: ${r.error}`}`);
process.exit(bad.length || loopsBad.length ? 2 : 0);
