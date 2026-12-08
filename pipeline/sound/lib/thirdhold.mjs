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

export const THIRD_HELD = Object.freeze({
  "rocket.launch": Object.freeze({
    take: 1,
    file: "rocket.launch.take1.third.wav",
    rule: "the lead's ruling B3628, Dec 8, 2026",
    // MEASURED on the take, Dec 8, 2026 (audio/records/rocket.launch.md; pipeline/sound/scratch): the check's own
    // line, and where the sounding parts lie, by the check's own reading (soundingParts of tools/lib/audiochecks.mjs
    // on the two channels mixed to one: the part's loudest sample is 39.49 dB under the take's).
    why: "the check \"one sound, no hole\" passed it as the check stands (11 sounding parts; the longest silence between two is 0.730 s where 0.75 s is allowed), and the pass rests on one sounding part 0.01 s long at 1.59 s, 39.5 dB under the take's peak where the line of silence lies 40 dB under it (0.5 dB over the line); without that part the silence is 0.90 s (MEASURED). The lead: that is not one sound without a hole",
  }),
});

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
