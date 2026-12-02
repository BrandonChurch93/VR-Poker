// A remake the manager answered for in writing, with words added to the row's own (kit/addenda/009, section 6, the
// call M28; the lead's Decision B38). Pure rules: the prompt, where a take's sounds lie, and the verdict.
import { sliceLevels } from "../../../tools/lib/audiochecks.mjs";

/** The remake's prompt: the row's own prompt with the words put in after the anchor. Refuses unless the anchor is found exactly once. */
export const remakePrompt = (prompt, entry) => {
  const found = String(prompt).split(entry.anchor).length - 1;
  if (found !== 1) throw new Error(`The anchor "${entry.anchor}" is found ${found} times in the row's prompt, not once. Nothing is bought.`);
  const at = prompt.indexOf(entry.anchor) + entry.anchor.length;
  const out = `${prompt.slice(0, at)} ${entry.add}${prompt.slice(at)}`;
  if (entry.characters && out.length !== entry.characters) throw new Error(`The remake's prompt is ${out.length} characters, not the ${entry.characters} the manager counted. Nothing is bought and nothing is shortened.`);
  return out;
};

/** The entry of pipeline/sound/remake-words.json for a row and a take, or null. */
export const remakeEntry = (data, id, take) => (data?.remakes ?? []).find((e) => e.row === id && e.takes.includes(take)) ?? null;

/** The slice the measures below use: 10 ms, as the manager measured. */
export const WHERE_SLICE_SECONDS = 0.01;

/**
 * Where a take's sounds lie. Slices of 10 ms, each by its loudest sample. Silence as kit/12-SOUND.md, section 6, has
 * it: under `silenceBelowPeakDb` below the take's own peak. `first`: the start of the first slice that is not silent.
 * `loudest`: the start of the slice that holds the take's loudest sample.
 */
export const whereSoundsLie = (mono, rate, checks) => {
  const levels = sliceLevels(mono, rate, WHERE_SLICE_SECONDS);
  const list = levels.levels ?? levels;
  const size = levels.size ?? Math.max(1, Math.round(rate * WHERE_SLICE_SECONDS));
  let top = 0;
  let loudest = 0;
  for (let i = 0; i < list.length; i++) if (list[i] > top) [top, loudest] = [list[i], i];
  const floor = top * Math.pow(10, -checks.silenceBelowPeakDb / 20);
  let first = -1;
  for (let i = 0; i < list.length && first < 0; i++) if (list[i] > floor) first = i;
  const t = (i) => Math.round(((i * size) / rate) * 1000) / 1000;
  return { first: first < 0 ? null : t(first), loudest: t(loudest), peakDb: top > 0 ? Math.round(200 * Math.log10(top)) / 10 : -Infinity, sliceSeconds: WHERE_SLICE_SECONDS, silenceBelowPeakDb: checks.silenceBelowPeakDb };
};

/**
 * The verdict of one such remake: its measured checks pass, its first sound lies within `firstSoundWithinSeconds` of
 * the start, its loudest in the first `loudestWithinSeconds`, and of its three descriptions at most `atMostNaming`
 * name the thing. Fewer than three descriptions: not judged yet.
 */
export const judgeRemake = ({ machinePassed, where, naming, described }, rule) => {
  const lines = [
    { name: "its measured checks pass", pass: machinePassed === true },
    { name: `its first sound lies within ${rule.firstSoundWithinSeconds} s of the start`, pass: where.first !== null && where.first <= rule.firstSoundWithinSeconds, detail: `${where.first} s` },
    { name: `its loudest slice lies in the first ${rule.loudestWithinSeconds} s`, pass: where.loudest < rule.loudestWithinSeconds, detail: `${where.loudest} s` },
    { name: `at most ${rule.atMostNaming} of ${rule.descriptions} descriptions names ${rule.naming}`, pass: described >= rule.descriptions && naming <= rule.atMostNaming, detail: `${naming} of ${described}` },
  ];
  const judged = described >= rule.descriptions;
  return { judged, pass: judged && lines.every((l) => l.pass), lines };
};

/**
 * What the row ships (M28): the remakes that pass, and only them; if none passes, the first takes, as before.
 * `verdicts`: { [take]: { judged, pass } } for the takes named. Returns { [take]: "remake" | "first" | "nothing" } and why.
 */
export const whatShips = (takes, verdicts, later = null) => {
  // The manager's later call (M30): the remakes ship in place of the first takes, passed or not, once every one is bought.
  if (later && later.what === "remakes" && takes.every((t) => verdicts[t])) return { ships: Object.fromEntries(takes.map((t) => [t, "remake"])), state: `the remakes ship by the manager's call ${later.call}`, later };
  const all = takes.every((t) => verdicts[t]?.judged);
  const any = all && takes.some((t) => verdicts[t].pass);
  const out = {};
  for (const t of takes) out[t] = !all ? "first" : any ? (verdicts[t].pass ? "remake" : "nothing") : "first";
  return { ships: out, state: !all ? "not judged yet" : any ? "a remake passed" : "no remake passed" };
};
