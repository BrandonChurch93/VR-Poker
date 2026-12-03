#!/usr/bin/env node
// npm run sound:ranked [-- --check]
// THE ORDER OF EVERY SOUND'S PIECES FROM SOFT TO HARD (the manager's call M52, step 1), made by this
// tool and never by hand, written to src/sound/ranked.json. It is read off the shipped list
// (public/audio/manifest.json): where every piece of a sound carries its measured peak (`peakDb`)
// the pieces run from the lowest peak to the highest, and otherwise in the order they were cut. It
// is the same rule as `bookFromManifest` of src/sound/manifest.ts, and a test holds the two equal
// (tests/livesound.ranked.test.ts). A line and a piece of music have no such order and are left out.
//
// WHY A FILE: the page fetches its list at a time no seed knows. If the draw changed its order when
// the fetch ended, the piece drawn before and after it would differ, and a night's log would not be
// the same in every mode. A file in the code is there from the first tick.
//
// WHO READS THE ORDERS: `plannedBook` of src/sound/book.ts, and nothing else. It is the one book of
// the game, on the page and in the takes alike, from tick 0; nothing swaps it after the page's fetch
// (M52, step 1, whole since Dec 2, 2026). So when the shipped list changes, run this tool: the
// draws of every sound whose order moves change with it, and the kept takes with them.
//
// THE SPANS (the manager's call M69, kit/addenda/014, section 3.5: "The quiet ends when the siren's
// sound ends, by the file's own numbers"). The same file holds, for every shipped sound that is not
// a loop, where each of its pieces sounds inside its own file: [start, end, seconds], in seconds
// from the top of the file. The numbers are the list's own record (`record.sfx`, the row of the
// piece's id, `sounding`), written there by the ship step of pipeline/sound: the first and the last
// slice of 0.01 s within 40 dB of the file's loudest peak (STATED: read in pipeline/sound/lib/ship.mjs
// and tools/lib/audiochecks.mjs, `soundingParts`; the two numbers are elevenlabs.checks of the
// config). No number here is written by hand. `soundingSpanOf` (src/sound/book.ts) gives them out.
// A loop has no span here: it sounds for as long as its key is open, and a loop shipped wrapped is
// longer than the cut its record was measured on.
//
// --check: writes nothing; exit 1 when src/sound/ranked.json is not what the tool would write now.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const here = dirname(new URL(import.meta.url).pathname);
export const ROOT = resolve(here, "../../..");
export const OUT = "src/sound/ranked.json";
export const LIST = "public/audio/manifest.json";

/**
 * The order of each sound's pieces, as piece numbers from 0, soft to hard. `by` says what the order
 * stands on: "peakDb" when every piece carries one, "cut" when not (then it is 0, 1, 2 and so on).
 * Two pieces of one peak keep the order they were cut in.
 */
export const rankedOrders = (manifest) => {
  const rows = [];
  for (const id of Object.keys(manifest.items).sort()) {
    const item = manifest.items[id];
    if (item.kind === "line" || item.kind === "music") continue;
    const order = item.pieces.map((_, i) => i);
    const measured = order.every((i) => typeof item.pieces[i].peakDb === "number");
    if (measured) order.sort((a, b) => item.pieces[a].peakDb - item.pieces[b].peakDb || a - b);
    rows.push({ id, order, by: measured ? "peakDb" : "cut" });
  }
  return rows;
};

/** Two places of a second apart at the most: the record and the list both round a length to 0.01 s or finer. */
const SAME_SECONDS = 0.011;

/**
 * Where each piece of every shipped sound sounds inside its own file: [start, end, seconds], or null
 * for a piece whose record has no span that can be read (no row of its id, two rows, a span outside
 * the file, or a record of another length than the shipped piece). Loops, lines and music are left out.
 */
export const soundingSpans = (manifest) => {
  const record = Array.isArray(manifest.record?.sfx) ? manifest.record.sfx : [];
  const byId = new Map();
  for (const r of record) if (r && typeof r.id === "string") byId.set(r.id, [...(byId.get(r.id) ?? []), r]);
  const num = (v) => typeof v === "number" && Number.isFinite(v);
  const rows = [];
  for (const id of Object.keys(manifest.items).sort()) {
    const item = manifest.items[id];
    if (item.kind !== "sound") continue;
    const spans = item.pieces.map((p) => {
      const found = byId.get(p.id) ?? [];
      const s = found.length === 1 ? found[0].sounding : null;
      if (!s || !num(s.start) || !num(s.end) || !num(p.seconds) || !num(found[0].seconds)) return null;
      if (Math.abs(found[0].seconds - p.seconds) > SAME_SECONDS) return null;
      if (!(s.start >= 0 && s.end > s.start && s.end <= p.seconds + SAME_SECONDS)) return null;
      return [s.start, s.end, p.seconds];
    });
    rows.push({ id, spans });
  }
  return rows;
};

/** How many sounds and pieces carry a span, and which sounds have a piece without one. */
export const spanCounts = (rows) => ({
  sounds: rows.length,
  pieces: rows.reduce((n, r) => n + r.spans.length, 0),
  without: rows.filter((r) => r.spans.some((s) => s === null)).map((r) => r.id),
});

/** How many sounds, how many of several pieces, and in how many of those the order is not the cut order. */
export const rankedCounts = (rows) => ({
  sounds: rows.length,
  several: rows.filter((r) => r.order.length > 1).length,
  byPeak: rows.filter((r) => r.order.length > 1 && r.by === "peakDb").length,
  moved: rows.filter((r) => r.order.some((n, i) => n !== i)).length,
});

/** The file's text: one sound a line, so a change of one order is one changed line. */
export const rankedText = (manifest) => {
  const rows = rankedOrders(manifest);
  const c = rankedCounts(rows);
  const head = {
    what: "The order of every shipped sound's pieces from soft to hard, as piece numbers from 0 (the manager's call M52, step 1). Written by npm run sound:ranked from public/audio/manifest.json: by peakDb where every piece carries one, else in the order they were cut. Never edited by hand. Read by plannedBook of src/sound/book.ts, the one book of the page and of the takes, from tick 0. `spans` (the manager's call M69): for every shipped sound that is not a loop, where each piece sounds inside its own file, as [start, end, seconds] in seconds from the top of the file, by piece number from 0; read from the list's own record (record.sfx, `sounding`) and given out by soundingSpanOf (src/sound/book.ts).",
    list: LIST,
    listVersion: manifest.version ?? null,
    counts: c,
  };
  const lines = rows.map((r, i) => `    ${JSON.stringify(r.id)}: ${JSON.stringify(r.order)}${i + 1 < rows.length ? "," : ""}`);
  const cut = rows.filter((r) => r.by === "cut").map((r) => r.id);
  const spans = soundingSpans(manifest);
  const spanLines = spans.map((r, i) => `    ${JSON.stringify(r.id)}: ${JSON.stringify(r.spans)}${i + 1 < spans.length ? "," : ""}`);
  return `{\n  "what": ${JSON.stringify(head.what)},\n  "list": ${JSON.stringify(head.list)},\n  "listVersion": ${JSON.stringify(head.listVersion)},\n  "counts": ${JSON.stringify(head.counts)},\n  "inCutOrder": ${JSON.stringify(cut)},\n  "orders": {\n${lines.join("\n")}\n  },\n  "spanCounts": ${JSON.stringify(spanCounts(spans))},\n  "spans": {\n${spanLines.join("\n")}\n  }\n}\n`;
};

export const main = (argv = process.argv) => {
  const manifest = JSON.parse(readFileSync(join(ROOT, LIST), "utf8"));
  const text = rankedText(manifest);
  const c = rankedCounts(rankedOrders(manifest));
  const sc = spanCounts(soundingSpans(manifest));
  const says = `${c.sounds} sounds, ${c.several} of several pieces, ${c.byPeak} of them by peakDb, ${c.moved} whose order is not the order they were cut; ${sc.pieces} spans of ${sc.sounds} sounds that are not loops, ${sc.without.length} with a piece that has none`;
  const file = join(ROOT, OUT);
  if (argv.includes("--check")) {
    const now = existsSync(file) ? readFileSync(file, "utf8") : "";
    if (now !== text) {
      console.error(`sound:ranked: ${OUT} is not what the tool writes now from ${LIST}. Run npm run sound:ranked and commit the file.`);
      return 1;
    }
    console.log(`sound:ranked: ${OUT} is what the tool writes now (${says}).`);
    return 0;
  }
  writeFileSync(file, text);
  console.log(`sound:ranked: wrote ${OUT} (${says}).`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exit(main());
