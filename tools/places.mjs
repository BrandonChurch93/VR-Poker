#!/usr/bin/env node
// The nine fixed places, the page against the mixer (the manager's call M40 (b)).
//
// The page places a sound with the browser's head model; the mixer splits it between the ears by equal
// power. So the two never agree in one ear. M40 (b) asks one thing: the two ears together, the page less the
// mixer, for each fixed place that is heard in a review file. Within 1.0 dB: written down. Beyond: that place
// gets one trim in the mixer (OWN.placeTrims of tools/lib/mixer.mjs), so that it reads within 0.5 dB.
//
// THE PAGE'S COLUMN is not measured here. It is STATED: measured by the owner of src/sound/ on the real live
// player in Chromium, rendered offline at 48 kHz (Dec 2, 2026, 7:29 AM MT), and copied below word for word
// with its definition. THE MIXER'S COLUMN is MEASURED here, by the same tone and the same definition, through
// renderMix itself.
//
// Nobody in the build can hear. These are levels of one tone at 1000 Hz, read by a script: what a place
// sounds like is UNKNOWN, and what a real file reads over its whole spectrum is UNKNOWN.
//
//   npm run places                 prints the table and writes out/work/places/places.json
//   npm run places -- --no-gain    the mixer with no gain on a placed row (what the gain and the trims are made from)
import { join, resolve } from "node:path";
import { main, parse, shown, safeOutput, recordOf, writeJson, config, at as outAt } from "./lib/cli.mjs";
import { RATE, OWN, placedDbOf, renderMix } from "./lib/mixer.mjs";
import { SOUND_TUNING, bedIdsOf, classOf, fallsWithDistance, leastFadeArgs, referenceDistanceM, speakerBand } from "./mix.mjs";

const USAGE = "npm run places -- [--no-gain] [--out <file.json>]";

/** The page's measure, word for word (STATED by the owner of src/sound/, Dec 2, 2026, 7:29 AM MT). */
export const PAGE = {
  by: "STATED: measured by the owner of src/sound/ (Dec 2, 2026, 7:29 AM MT) on the real live player in Chromium, rendered offline at 48 kHz, the guard on",
  head: [0, 1.2, 0.9],
  facing: "-z, up +y",
  room: "dry: the room's return shut",
  tone: { hz: 1000, seconds: 1, db: -20 },
  window: { fromSeconds: 0.25, toSeconds: 0.75 },
  level: "the list numbers set so that the level rule gives 0 dB of gain",
  db: "each ear's mean level over the window less the tone's own mean level; both: the sum of the two ears' energies against the tone's own",
  // `row` is what is played: the fields of a row of the sound log. `page` is the page's left, right and both, in dB.
  places: [
    { n: 1, place: "Sal's mouth", at: [0, 0.926, -0.9], row: { id: "A1.02", kind: "line" }, page: { left: -1.46, right: -1.46, both: 1.55 } },
    { n: 2, place: "Donnie's mouth", at: [0.9, 1.07, 0], row: { id: "A6.27", kind: "line" }, page: { left: -6.04, right: 0.5, both: 1.37 } },
    { n: 3, place: "Vince's mouth", at: [-0.9, 1.13, 0], row: { id: "A6.38", kind: "line" }, page: { left: 0.5, right: -6.04, both: 1.37 } },
    { n: 4, place: "the radio's shelf", at: [-0.99, 0.98, -0.89], row: { id: "radio.niles_blues", kind: "music" }, page: { left: -0.08, right: -4.08, both: 1.37 }, note: "a song through the radio's band" },
    { n: 5, place: "the tape's place", at: [-0.99, 0.98, -0.89], row: { id: "tape.donnie", kind: "music" }, page: { left: -0.88, right: -4.88, both: 0.58 }, note: "the page has no fixed place for the tape yet (no boombox in a world): the radio's shelf stands in. The page's 8 dB of TUNING.tapeAboveRadioDb is taken off its figure; the mixer has no such number yet" },
    { n: 6, place: "the fan", at: [-0.8, 2.1, -1.45], row: { id: "bed.fan_motor", kind: "sound", loop: true }, page: { left: -3.67, right: -11.31, both: -2.98 } },
    { n: 7, place: "the neon", at: [1.27, 1.83, -2.77], row: { id: "bed.neon", kind: "sound", loop: true }, page: { left: -7.11, right: -2.53, both: -1.23 } },
    { n: 8, place: "the street", at: [0, 1.2, 2.2], row: { id: "bed.street", kind: "sound", loop: true }, page: { left: -1.53, right: -1.53, both: 1.48 } },
    { n: 9, place: "the middle of the felt", at: [0, 0.74, 0], row: { id: "money.rake", kind: "sound" }, page: { left: -0.58, right: -0.58, both: 2.43 }, note: "a plain sound: it falls with distance in both players" },
  ],
};

/** M40 (b)'s two bounds, in dB: beyond the first a place gets a trim; with a trim it reads within the second. */
export const BOUNDS = { trimBeyondDb: 1.0, withATrimDb: 0.5 };

/** The page's tone as samples: a sine from its first sample, no fade of its own. */
export const toneOf = (tone = PAGE.tone, rate = RATE) => {
  const x = new Float32Array(Math.round(tone.seconds * rate));
  const a = Math.pow(10, tone.db / 20);
  for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * tone.hz * n) / rate);
  return x;
};

const meanSquare = (x, from, to) => {
  let e = 0;
  for (let n = from; n < to; n++) e += x[n] * x[n];
  return e / (to - from);
};

/**
 * One place through the mixer, by the page's definition: the tone as the one row `place.row` at `place.at`,
 * the head at PAGE.head, the room off, a gain of 0 dB from the level rule, the one program gain taken out.
 * Returns { left, right, both, distanceM, class, placedDb } in dB. `placedDb` is the gain on a placed row
 * (placedDbOf of tools/lib/mixer.mjs); hand `() => 0` for the mixer with none.
 */
export const mixerAt = (place, { cfg = config(), placedDb = placedDbOf, bedIds = bedIdsOf() } = {}) => {
  const tone = toneOf();
  const tickHz = cfg.clock.tickHz;
  const row = { tick: 0, gain: 1, take: 0, key: `place:${place.n}`, ...place.row, at: place.at };
  const mixed = renderMix({
    events: [row], ticks: Math.round(PAGE.tone.seconds * tickHz), tickHz, mix: cfg.mix, load: () => tone, listener: () => PAGE.head, bedIds,
    reverb: false, gainOf: () => 0, classOfRow: classOf, fallsWithDistance, speakerBand, referenceDistanceM, placedDb,
    ...leastFadeArgs(), // the player's least fade (the lead's B3621 (2)): a stopped key's fall and a loop's rise, as on the page
  });
  const from = Math.round(PAGE.window.fromSeconds * RATE);
  const to = Math.round(PAGE.window.toSeconds * RATE);
  const own = meanSquare(tone, from, to);
  const g2 = mixed.programGain * mixed.programGain;
  const left = meanSquare(mixed.left, from, to) / g2;
  const right = meanSquare(mixed.right, from, to) / g2;
  const db = (e) => 10 * Math.log10(e / own);
  return { left: db(left), right: db(right), both: db(left + right), distanceM: mixed.played[0].distanceM, class: mixed.played[0].class, placedDb: mixed.played[0].placedDb ?? 0 };
};

/** The table: for each place the page (STATED), the mixer (MEASURED here), and the page less the mixer, both ears together. */
export const tableOf = (options = {}) =>
  PAGE.places.map((p) => {
    const m = mixerAt(p, options);
    const round = (v) => Number(v.toFixed(2));
    return { n: p.n, place: p.place, at: p.at, distanceM: m.distanceM, row: p.row.id, class: m.class, page: p.page, mixer: { left: round(m.left), right: round(m.right), both: round(m.both) }, pageLessMixerDb: round(p.page.both - m.both), placedDb: round(m.placedDb), ...(p.note ? { note: p.note } : {}) };
  });

const run = async (argv) => {
  const o = parse(argv, { valued: ["out"], switches: ["no-gain"] });
  const rows = tableOf(o["no-gain"] ? { placedDb: () => 0 } : {});
  const out = o.out ? safeOutput(resolve(o.out)) : join(outAt("out", "work", "places"), o["no-gain"] ? "places.no-gain.json" : "places.json");
  writeJson(out, await recordOf(import.meta.url, {
    what: "the nine fixed places, the page against the mixer, both ears together (M40 (b))",
    page: { by: PAGE.by, head: PAGE.head, facing: PAGE.facing, room: PAGE.room, tone: PAGE.tone, window: PAGE.window, level: PAGE.level, db: PAGE.db },
    mixer: { by: "MEASURED here through renderMix of tools/lib/mixer.mjs: the same tone, head, window and definition", gain: o["no-gain"] ? "none: no gain on a placed row" : { placedDb: OWN.placedDb, trims: OWN.placeTrims }, bands: { radio: SOUND_TUNING.radioBandHz, tape: SOUND_TUNING.tapeBandHz }, referenceDistanceM },
    bounds: BOUNDS, rows,
    heard: "UNKNOWN: nobody in the build can hear. One tone at 1000 Hz; a real file over its whole spectrum is UNKNOWN.",
  }));
  const f = (v) => (v >= 0 ? "+" : "") + v.toFixed(2);
  console.log(`The nine places, both ears together, in dB over the tone's own level. The page is STATED (the owner of src/sound/); the mixer is MEASURED here${o["no-gain"] ? ", with no gain on a placed row" : ""}.`);
  console.log("  n  place                    page    mixer   page less mixer   the mixer's gain there");
  for (const r of rows) console.log(`  ${r.n}  ${r.place.padEnd(23)} ${f(r.page.both).padStart(6)}  ${f(r.mixer.both).padStart(6)}   ${f(r.pageLessMixerDb).padStart(6)}            ${f(r.placedDb)}`);
  console.log(`Record: ${shown(out)}`);
  return 0;
};

await main(import.meta.url, "Places", USAGE, run);
