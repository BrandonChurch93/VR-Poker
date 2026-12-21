// Direct, no room. Measure the actual two-channel mixer, not a row counter.
// Undo only its single program gain. These are probes, not listening claims.
import test from "node:test";
import assert from "node:assert/strict";
import { RATE, renderMix } from "../../tools/lib/mixer.mjs";

const q = RATE / 60;
const S = "bed.radio_static", H = "tape.hiss", M = "tape.donnie";
const up = (tick, fadeTicks = 18) => ({ tick, id: S, key: S, loop: true, gain: 0.501187, fadeTicks });
const stop = (tick, fadeTicks = 18) => ({ tick, action: "stop", id: S, key: S, fadeTicks });
const play = tick => [
  { tick, id: H, key: "boombox.hiss", loop: true, source: "thing:bought.1" },
  { tick, id: M, key: "boombox.tape", kind: "music", source: "thing:bought.1" },
];
const eject = tick => play(tick).map(r => ({ ...r, action: "stop", fadeTicks: 3 }));
const flat = new Float32Array(RATE).fill(0.25);
const silent = new Float32Array(RATE);
// A distinctive head and body: a seek into the file cannot pass as a wait.
const marker = Float32Array.from(flat, (_, i) => 0.1 + i / (10 * RATE));
const tone = Float32Array.from(flat, (_, i) => 0.2 * Math.sin(i * 0.119 + 0.71));
const mix = { voiceLufs: -19, radioBelowVoiceDb: 12, bedsBelowVoiceDb: 24, programLufs: -18, truePeakMaxDb: -1 };
const direct = (events, id, band = false, ticks = 55) => {
  const result = renderMix({
    events, ticks, tickHz: 60, mix, leastFadeSeconds: 0.05, noPlace: "page", reverb: false,
    load: r => r.id !== id ? silent : band ? tone : id === S ? flat : marker,
    listed: () => ({ lufs: -31, lufsAfterBand: -31 }),
    speakerBand: r => !band ? null : r.id === S ? [300, 3400] : [90, 9000],
  });
  assert.deepEqual(result.left, result.right);
  assert.equal(result.skipped.length, 0);
  return Float64Array.from(result.left, x => x / result.programGain);
};
const near = (a, b, label) => assert.ok(Math.abs(a - b) < 2e-7, label + ": " + a + " vs " + b);
const equalWave = (a, b) => {
  assert.equal(a.length, b.length);
  for (let n = 0; n < a.length; n++) if (Math.abs(a[n] - b[n]) >= 2e-7) assert.fail("different at frame " + n);
};
const positive = (a, n) => assert.ok(Math.abs(a[n]) > 1e-10, "expected signal at " + n);

test("warm 1987: press during the old 18-tick fall, all frames through the dry splice", () => {
  // Translate 4885/4984/4985 by −4960 ticks; the open loop predates frame zero.
  const rows = [up(-75), stop(24), ...play(25)];
  const saved = structuredClone(rows);
  const p = 25*q, b = 28*q;
  const s = direct(rows, S);
  for (let n = 0; n < s.length; n++) {
    const expected = n < 24*q ? 1 : n < p ? (42*q - n)/(18*q) : n < b ? (17/18)*(b-n)/(3*q) : 0;
    near(s[n], 0.25 * 0.501187 * expected, n);
  }
  positive(s, b-1);
  assert.equal(s[b], 0);
  for (const id of [M, H]) {
    const a = direct(rows, id);
    equalWave(a, direct(play(28), id));
    assert.ok(a.subarray(0, b+1).every(x => x === 0));
    positive(a, b+1);
    near(a[b+1], marker[1] / (id === M ? 240 : 2400), id);
    // Same gate with the two actual speaker bands, including the filter states.
    equalWave(direct(rows, id, true), direct(play(28), id, true));
  }
  const filtered = direct(rows, S, true);
  positive(filtered, b-1);
  assert.ok(filtered.subarray(b).every(x => x === 0));
  assert.deepEqual(rows, saved);
});

test("rise, open plateau, same-tick stop either order, and an earlier actual zero", () => {
  const rise = direct([up(16), ...play(25)], S);
  for (let n = 16*q; n < 28*q; n++) {
    const expected = n < 25*q ? (n - 16*q)/(18*q) : 0.5*(28*q-n)/(3*q);
    near(rise[n], 0.25 * 0.501187 * expected, n);
  }
  for (const rows of [[up(1), ...play(25)], [up(1), stop(25,3), ...play(25)], [up(1), ...play(25), stop(25,3)]]) {
    equalWave(direct(rows, S), direct([up(1), stop(25,3)], S));
    equalWave(direct(rows, M), direct(play(28), M));
  }
  const short = [up(0,3), stop(9), ...play(25)];
  equalWave(direct(short, S), direct([up(0,3), stop(9)], S));
  equalWave(direct(short, H), direct(play(27), H));
  equalWave(direct([up(25), ...play(25)], M), direct(play(25), M));
  assert.ok(direct([up(25), ...play(25)], S).every(x => x === 0));
});

test("pending stop, simultaneous replacement, replay, offsets and original end ticks", () => {
  const pending = [up(1), ...play(25)];
  for (const id of [M,H]) {
    for (const t of [25,26,28]) assert.ok(direct([...pending, ...eject(t)], id).every(x => x === 0));
    for (const tail of [play(25), play(26), [...eject(26), ...play(26)]])
      equalWave(direct([...pending,...tail], id), direct(play(28), id));
    const offsetPlay = t => play(t).map(r => ({ ...r, offsetTicks: 4 }));
    equalWave(direct([up(1), ...offsetPlay(25), ...eject(40)], id), direct([...offsetPlay(28), ...eject(40)], id));
  }
});

test("no collision: keep unrelated rows and reject wrong IDs, keys, kinds and loops", () => {
  const idle = [up(0,3), stop(5,3)];
  for (const id of [H,M]) {
    const a = direct(play(25), id);
    assert.deepEqual(direct([...idle,...play(25)], id), a);
    assert.deepEqual(direct([{ ...up(1), key: "other" }, ...play(25)], id), a);
    assert.deepEqual(direct([{ ...up(1), gain: 0 }, ...play(25)], id), a);
  }
  const old = direct([up(1)], S);
  for (const r of play(25)) for (const change of [{key:"other"}, {id:"other"}, {loop:!r.loop}, {kind:"line"}])
    assert.deepEqual(direct([up(1), {...r, ...change}], S), old);
  for (const id of ["tape.buttons","tape.load","radio.other","table.knock"]) {
    const row = { tick: 25, id, kind: id === "radio.other" ? "music" : "sound" };
    assert.deepEqual(direct([up(1),row,...play(25)],id), direct([row],id));
  }
});
