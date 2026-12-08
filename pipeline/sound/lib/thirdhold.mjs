// A third take that the kit's checks passed and the lead holds (the lead's B3628, Dec 8, 2026).
//
// "The third take: (b), held. Not (a), and do not take (a) by default. A pass that rests on one sliver of 0.01 s
// standing 1 dB over the line of silence is not one sound without a hole, and Brandon's word is that the sound's
// quality is not traded for a shipped file. Nothing ships; rocket.launch stays NOT MET by name; no fourth buy."
//
// The ledger's row of the take says "checks passed", because the check as it stands passed it, and the ledger is
// not rewritten: the plan reads take 1 as bought. The hold lives here: the ship step (lib/ship.mjs, shipSound)
// reads it ahead of the take's state and ships nothing of the take. It is lifted by the lead's word alone, by
// taking the row out of this list. Nobody in the build can hear: how the take sounds is UNKNOWN.
import path from "node:path";

// B3654 B, Dec 8, 2026: the hold's name is out. The take as bought does not ship; a cut of it does (THIRD_CUT below).
// What the hold said of rocket.launch while it stood stays here for the record's readers:
//   take 1, `rocket.launch.take1.third.wav`, the lead's ruling B3628, Dec 8, 2026.
export const THIRD_HELD = Object.freeze({});

/** The hold on the kept file `src` of take `take` of the row `id`, or null. Pure. */
export const thirdHold = (id, take, src) => {
  const h = Object.hasOwn(THIRD_HELD, id) ? THIRD_HELD[id] : null;
  return h && Number(take) === h.take && typeof src === "string" && path.basename(src) === h.file ? h : null;
};

/** The hold on take `take` of the row `id`, whatever file is kept of it, or null. Pure. */
export const thirdHoldOf = (id, take) => {
  const h = Object.hasOwn(THIRD_HELD, id) ? THIRD_HELD[id] : null;
  return h && Number(take) === h.take ? h : null;
};

/** The words of a held third take in the list of what does not ship and in the row's record. Pure. */
export const thirdHoldWords = (take, h) =>
  `take ${take} and its one remake did not pass the machine checks; its one third take on the lead's word (\`${h.file}\`) is held by ${h.rule}: ${h.why}. A held take ships nothing, there is no fourth buy, and the game treats the row as a stand-in`;

// ---- a third take that ships as A CUT (the lead's B3654 B, Dec 8, 2026) ----
//
// "If the sum's true peak is at or under the rule's line, SHIP on this word: the hold's name out, the cut in as the
// row's piece with its record saying it is a cut and how, the expected-fail mark off ... No fourth take."
// The take as it was bought is not what ships: under the rule of B3641 (1) (a sliver bounds no silence) the check
// "one sound, no hole" FAILS it. What ships is the take with the stretch inside its own silence taken out, made
// here from the kept take every time the row ships, at no call. The take's file is not changed.
// Nobody in the build can hear: how the cut sounds is UNKNOWN.

/** The first words of the flag of a piece that is a cut of a third take. */
export const THIRD_CUT_FLAG = "A CUT, not the take as it was bought";

export const THIRD_CUT = Object.freeze({
  "rocket.launch": Object.freeze({
    take: 1,
    file: "rocket.launch.take1.third.wav",
    // The take the ruling was made on. A file of other bytes is not cut and ships nothing.
    sha256: "8d718036776d0eb15ad1d2d1cb6c46acf87e55ffae55f5beee81dc4341645c0a",
    rule: "the lead's ruling B3654 B, Dec 8, 2026",
    held: "the lead's ruling B3628, Dec 8, 2026",
    // What is taken out, in seconds of the take: all of it lies inside the take's silence from 1.60 to 2.33 s.
    out: Object.freeze({ from: 1.675, to: 2.255 }),
    // A straight fade down to nothing before the join and up from nothing after it: the player's least fade
    // (leastFadeArgs() of tools/lib/mixer.mjs; the lead's B3641 (3): "The fades stay 0.05 s, the page's own").
    fadeSeconds: 0.05,
    // Digital silence (every sample 0) after the cut's end, up to the row's own length: the kit's check of length.
    padToSeconds: 3,
  }),
});

/** The cut ruled for the kept file `src` of take `take` of the row `id`, or null. Pure. */
export const thirdCut = (id, take, src) => {
  const c = Object.hasOwn(THIRD_CUT, id) ? THIRD_CUT[id] : null;
  return c && Number(take) === c.take && typeof src === "string" && path.basename(src) === c.file ? c : null;
};

/**
 * The cut itself. `chans`: the take's channels; `rate`: its rate. The take's samples up to `out.from`, then its
 * samples from `out.to` to its end; the last `fadeSeconds` before the join fall in a straight line to nothing and
 * the first `fadeSeconds` after it rise in a straight line from nothing; then silence up to `padToSeconds`.
 * Returns { chans, seconds, cutSeconds, removedSeconds, padSeconds, joinAt }. Pure.
 */
export const makeThirdCut = (chans, rate, def) => {
  const a = Math.round(def.out.from * rate);
  const b = Math.round(def.out.to * rate);
  const n = Math.round(def.fadeSeconds * rate);
  const len = chans[0].length;
  if (!(a - n >= 0 && b > a && b + n <= len)) throw new Error(`The cut does not lie inside the take: ${def.out.from} to ${def.out.to} s of ${len / rate} s.`);
  const cutN = a + (len - b);
  const total = Math.max(cutN, Math.round(def.padToSeconds * rate));
  const out = chans.map((c) => {
    const x = new Float32Array(total);
    x.set(c.subarray(0, a), 0);
    x.set(c.subarray(b), a);
    for (let k = 0; k < n; k++) {
      x[a - n + k] *= 1 - k / n;
      x[a + k] *= k / n;
    }
    return x;
  });
  return { chans: out, seconds: total / rate, cutSeconds: cutN / rate, removedSeconds: (b - a) / rate, padSeconds: (total - cutN) / rate, joinAt: a / rate };
};

/** How the cut was made, in words, for the row's record, the list of what to listen to first and the game's list. Pure. */
export const thirdCutWords = (def, m, takeSha16) =>
  `${THIRD_CUT_FLAG} (${def.rule}): the one third take \`${def.file}\` (sha256 ${takeSha16}) was held by ${def.held}, and by the check as it stands since the lead's B3641 (1) the take as bought FAILS "one sound, no hole". What ships is made from it at no call: the take's samples from 0 to ${def.out.from.toFixed(3)} s, then its samples from ${def.out.to.toFixed(3)} s to its end; the ${m.removedSeconds.toFixed(3)} s between, all inside the take's own silence, are taken out; a straight fade down to nothing over the ${def.fadeSeconds} s before the join and a straight fade up from nothing over the ${def.fadeSeconds} s after it; then ${m.padSeconds.toFixed(3)} s of digital silence (every sample 0) after the cut's end, to the row's ${def.padToSeconds} s. The take's file is not changed; there is no fourth buy. How the cut sounds is UNKNOWN: nobody in the build can hear`;
