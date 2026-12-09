// A take of kind `one` whose sound starts late in its file ships as A HEAD CUT (the lead's B4321, Dec 8, 2026).
//
// "(1) The tap, (A): way (ii). A tap that sounds 13 ticks after its finger lands, later than the next knock's
// picture, does not ship. Cut the take's head at 0.2150 s (5 ms before its first sample at or over -40 dB at
// 0.2200 s) with a rise of 2 ms at the new head, and nothing else: no gain, no filter, the tail whole. The take as
// bought stays in audio/sfx/source untouched; the cut file is the shipped one; the record names the cut, its two
// numbers and this ruling. This is a cut of silence before the sound, not a change to the sound"
// "(2) (B): the first 0.03 s goes out with the head; what it was stays UNKNOWN and is said so in the record. After
// the cut the four machine checks run again on the cut file (one sounding part expected). If they do not all pass,
// the id stays off the ship and you mail me the numbers; no second call."
//
// The game starts a sound's file on the tick of the thing seen (src/sound/system.ts, `stepMarks`): a file whose
// sound starts 0.22 s in is heard 0.22 s late. What ships is the take from `from` on, made here from the kept take
// every time the row ships, at no call. The take's file is not changed. The cut is pinned to the take's bytes: a
// kept file of other bytes is not cut and ships nothing.
// The pad (the lead's B4338 (1), Dec 8, 2026): "The pad: choice (b). The cut ships (head at 0.2150 s, rise 2 ms)
// with digital silence after the tail to the take's own 0.480 s, the pad as a field of the row; the take as bought
// is kept."
// Nobody in the build can hear: how the cut sounds is UNKNOWN.
import path from "node:path";

/** The first words of what the row's record and the game's list say of a piece that is a head cut. */
export const HEAD_CUT_FLAG = "A HEAD CUT, not the take as it was bought";

export const HEAD_CUT = Object.freeze({
  "table.fingertap": Object.freeze({
    take: 1,
    file: "table.fingertap.take1.wav",
    // The take the ruling was made on. A file of other bytes is not cut and ships nothing.
    sha256: "a0135b9f955ebc5be3219629450598ef58951b626c0f6b0c43f8742fadba3bef",
    rule: "the lead's ruling B4321, Dec 8, 2026",
    // The cut's first number: the take's samples before this many seconds are left out.
    from: 0.215,
    // The cut's second number: a straight rise from nothing over this many seconds at the new head.
    riseSeconds: 0.002,
    // MEASURED on the take before the ruling: its first sample at or over -40 dB after 0.1 s, and its loudest.
    firstSoundAt: 0.22,
    loudestAt: 0.2259,
    // What goes out with the head, as the lead's B4321 (2) has it.
    headHeld: "the take's first 0.03 s hold a sounding part of their own (peak -35.1 dB at 0.025 s, 26.4 dB under the loudest); it goes out with the head, and what it was stays UNKNOWN",
    // Digital silence (every sample 0) after the cut's end, up to this many seconds. null: none; the cut ends
    // where the take ends. The lead's B4338 (1), Dec 8, 2026: "The pad: choice (b). The cut ships (head at
    // 0.2150 s, rise 2 ms) with digital silence after the tail to the take's own 0.480 s, the pad as a field of
    // the row; the take as bought is kept." MEASURED before it: the bare cut is 0.265 s and the kit's check of
    // length fails it (0.265 s against the row's 0.5 s, allowed 0.050 s).
    padToSeconds: 0.48,
    padRule: "the lead's ruling B4338 (1), Dec 8, 2026",
  }),
});

/** The head cut ruled for the kept file `src` of take `take` of the row `id`, or null. `table`: a test gives its own. Pure. */
export const headCut = (id, take, src, table = HEAD_CUT) => {
  const c = Object.hasOwn(table, id) ? table[id] : null;
  return c && Number(take) === c.take && typeof src === "string" && path.basename(src) === c.file ? c : null;
};

/**
 * The cut itself. `chans`: the take's channels; `rate`: its rate. The take's samples from `from` to its end; the
 * first `riseSeconds` of them rise in a straight line from nothing; no gain, no filter, the tail whole; then
 * silence up to `padToSeconds` where the row of the table names one.
 * Returns { chans, seconds, cutSeconds, removedSeconds, padSeconds }. Pure.
 */
export const makeHeadCut = (chans, rate, def) => {
  const a = Math.round(def.from * rate);
  const n = Math.round(def.riseSeconds * rate);
  const len = chans[0].length;
  if (!(a > 0 && n >= 0 && a + n < len)) throw new Error(`The head cut does not lie inside the take: from ${def.from} s with a rise of ${def.riseSeconds} s, of ${len / rate} s.`);
  const cutN = len - a;
  const total = def.padToSeconds ? Math.max(cutN, Math.round(def.padToSeconds * rate)) : cutN;
  const out = chans.map((c) => {
    const x = new Float32Array(total);
    x.set(c.subarray(a), 0);
    for (let k = 0; k < n; k++) x[k] *= k / n;
    return x;
  });
  return { chans: out, seconds: total / rate, cutSeconds: cutN / rate, removedSeconds: a / rate, padSeconds: (total - cutN) / rate };
};

/** How the cut was made, in words, for the row's record and the game's list. Pure. */
export const headCutWords = (def, m, takeSha16) =>
  `${HEAD_CUT_FLAG} (${def.rule}): the take \`${def.file}\` (sha256 ${takeSha16}) holds its sound late (MEASURED: its first sample at or over -40 dB stands at ${def.firstSoundAt.toFixed(4)} s, its loudest at ${def.loudestAt.toFixed(4)} s), and the game starts a file on the tick of the thing seen. What ships is made from it at no call: the take's samples from ${def.from.toFixed(4)} s to its end; the ${m.removedSeconds.toFixed(4)} s before are left out; a straight rise from nothing over the first ${def.riseSeconds} s of the new head; no gain, no filter, the tail whole${m.padSeconds > 0 ? `; then ${m.padSeconds.toFixed(3)} s of digital silence (every sample 0) after the cut's end, to ${def.padToSeconds} s, the take's own length${def.padRule ? ` (${def.padRule})` : ""}: bare, the cut is ${m.cutSeconds.toFixed(3)} s` : "; nothing is added after the tail"}. ${def.headHeld[0].toUpperCase()}${def.headHeld.slice(1)}. The take's file is not changed; no second call. How the cut sounds is UNKNOWN: nobody in the build can hear`;
