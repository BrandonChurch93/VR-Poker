#!/usr/bin/env node
// M50, a plan only: `node pipeline/sound/parts.mjs plan` prints the six calls of tape.load and rocket.launch by
// their parts at the ledger's price; `node pipeline/sound/parts.mjs dry` joins six MADE-UP parts (tones and noise
// written by this program, not bought, not from the service) to prove the join, the levels, R2's measure and the
// row's own checks run. Neither makes a call, reads the key or writes anywhere but out/work/sound/parts-dry/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readLedger, measuredPrice } from "./lib/ledger.mjs";
import { wavHeader } from "./lib/files.mjs";
import { PART_ROWS, PART_ROW_IDS, partsPlan, partsMayBuy, joinParts, pitchRise, partLength } from "./lib/parts.mjs";
import { checkSound, peak, db } from "../../tools/lib/audiochecks.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const config = J("config/showcase.json");
const E = config.elevenlabs;
const list = J("sound/sounds.json");
const sounds = list.sounds ?? list.rows ?? list;
const f = (v, n = 2) => v.toFixed(n);
const cmd = process.argv[2];

const plan = () => {
  const ledger = readLedger(path.join(root, "audio/LEDGER.csv"));
  const price = measuredPrice(ledger, "sound") ?? E.statedPrices.soundCreditsPerSecond;
  const p = partsPlan({ sounds, price, model: E.soundModel });
  console.log(`M50, the two held rows by their parts: A PLAN ONLY. ${partsMayBuy().why}`);
  console.log(`Price: ${f(price, 3)} credits a second (${measuredPrice(ledger, "sound") === null ? "STATED" : "MEASURED from the ledger"}); each call rounded up. Model ${E.soundModel}.`);
  for (const u of p.units) console.log(`  ${u.id} part ${u.part} (${u.key}, ${u.what}): ${u.seconds} s, planned ${u.cost}, prompt_influence ${u.prompt_influence}: "${u.prompt}" (${u.prompt.length} characters)`);
  for (const id of PART_ROW_IDS) console.log(`  ${id}: ${p.byRow[id]} planned for its ${PART_ROWS[id].parts.length} calls (one whole take of ${p.units.find((u) => u.id === id).wholeSeconds} s is planned at ${p.units.find((u) => u.id === id).wholeCost})`);
  console.log(`In all: ${p.calls} calls, ${p.planned} credits planned, ${p.withARemakeOfEveryPart} with a remake of every part. Nothing is bought by this command.`);
};

// Made-up parts for the dry run: a burst of noise that dies away, or a tone that glides.
const rate = 48000;
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const burst = (seconds, decay, level) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => rnd() * level * Math.exp(-i / (decay * rate)));
const hiss = (seconds, level) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i, ) => rnd() * level * Math.min(1, i / 480, (Math.round(seconds * rate) - i) / 480));
const glide = (seconds, fromHz, toHz, level) => {
  const n = Math.round(seconds * rate);
  let phase = 0;
  return Float32Array.from({ length: n }, (_, i) => {
    phase += (2 * Math.PI * (fromHz + ((toHz - fromHz) * i) / n)) / rate;
    return Math.sin(phase) * level * Math.min(1, i / 480, (n - i) / 480);
  });
};
const writeWav = (file, samples) => {
  const bytes = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) bytes.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), i * 2);
  fs.writeFileSync(file, Buffer.concat([wavHeader(bytes.length, rate, 1), bytes]));
};

const dry = () => {
  const out = path.join(root, "out/work/sound/parts-dry");
  fs.mkdirSync(out, { recursive: true });
  console.log("M50, the dry run: six MADE-UP parts (noise and tones written by this program; nothing bought, no call). It proves that the code runs, and nothing about any sound.");
  const made = {
    "tape.load": [burst(0.18, 0.03, 0.5), burst(0.3, 0.05, 0.7), burst(0.15, 0.02, 0.4)],
    "rocket.launch": [hiss(0.9, 0.3), glide(1.2, 1800, 2600, 0.6), burst(0.3, 0.04, 0.9)],
  };
  let ok = true;
  for (const id of PART_ROW_IDS) {
    const row = sounds.find((s) => s.id === id);
    const parts = made[id].map((samples) => ({ samples, rate }));
    console.log(`${id} (${row.seconds} s, kind ${row.kind}):`);
    PART_ROWS[id].parts.forEach((p, i) => {
      console.log(`  ${p.key} made up: ${f(parts[i].samples.length / rate, 3)} s, peak ${f(db(peak(parts[i].samples)), 1)} dB`);
      // M66 (a): the kit's 10% is asked of the part's TAKE against its own call. A take of the call's length stands in
      // here for the take that would come back; the made-up part above is that take trimmed at its head and tail.
      const asCalled = partLength(p, p.seconds, E.checks.lengthToleranceFraction);
      const tooShort = partLength(p, p.seconds * 0.85, E.checks.lengthToleranceFraction);
      console.log(`    ${asCalled.pass ? "PASS" : "FAIL"}: ${asCalled.name}, a take as long as its call: ${asCalled.detail}`);
      console.log(`    the same check on a take 15% short: ${tooShort.pass === false ? "FAIL, as it must" : "NOT AS EXPECTED"} (${tooShort.detail})`);
      ok = ok && asCalled.pass && tooShort.pass === false;
      if (p.rise) {
        const r = pitchRise(parts[i].samples, rate);
        console.log(`    ${r.pass === null ? "NOT MEASURED" : r.pass ? "PASS" : "FAIL"}: ${r.name}: ${r.detail}`);
        const flat = pitchRise(glide(1.2, 2000, 2000, 0.6), rate);
        const none = pitchRise(hiss(1.2, 0.3), rate);
        console.log(`    the same measure on a made-up tone that does not rise: ${flat.pass === false ? "FAIL, as it must" : "NOT AS EXPECTED"} (${f(flat.semitones ?? NaN, 2)} semitones); on made-up noise: ${none.pass === null ? "NOT MEASURED, as it must" : "NOT AS EXPECTED"}`);
        ok = ok && r.pass === true && flat.pass === false && none.pass === null;
      }
    });
    const j = joinParts(id, parts, { rowSeconds: row.seconds });
    for (const l of j.lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
    // M66 (a): "For the joined file only M50's own line holds: no longer than the row's 3 s." The kit's 10% length
    // check is not asked of the joined file; every other check of the row is.
    const checks = checkSound(j.samples, j.rate, row, E.checks).filter((l) => l.name !== "length");
    console.log(`  NOT ASKED of the joined file (M66): the kit's check of 10% on the length; a joined file of ${f(j.seconds, 3)} s passes by "no longer than the row's ${row.seconds} s"`);
    for (const l of checks) console.log(`  ${l.pass ? "PASS" : "FAIL"}: the row's own check, ${l.name}: ${String(l.detail).slice(0, 200)}`);
    const file = path.join(out, `${id}.joined.wav`);
    writeWav(file, j.samples);
    console.log(`  written ${path.relative(root, file)}: ${f(j.seconds, 3)} s, peak ${f(db(peak(j.samples)), 1)} dB`);
    ok = ok && j.pass;
  }
  console.log(ok ? "The dry run ran to its end: the join, the levels, M66's lengths and mark and R2's measure answer as written. No call was made." : "The dry run did NOT answer as written. No call was made.");
  process.exit(ok ? 0 : 3);
};

if (cmd === "plan") plan();
else if (cmd === "dry") dry();
else {
  console.log("node pipeline/sound/parts.mjs <plan | dry>. M50, a plan only: no call is made by either.");
  process.exit(cmd ? 1 : 0);
}
