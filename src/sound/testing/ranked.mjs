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
// TODAY NOTHING READS THIS FILE. The page, the takes and the log draw as they did. The step that
// makes `plannedBook` (src/sound/book.ts) read it is M52's and is written in src/sound/HAND-OVER.md.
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
    what: "The order of every shipped sound's pieces from soft to hard, as piece numbers from 0 (the manager's call M52, step 1). Written by npm run sound:ranked from public/audio/manifest.json: by peakDb where every piece carries one, else in the order they were cut. Never edited by hand. Nothing reads it yet (src/sound/HAND-OVER.md).",
    list: LIST,
    listVersion: manifest.version ?? null,
    counts: c,
  };
  const lines = rows.map((r, i) => `    ${JSON.stringify(r.id)}: ${JSON.stringify(r.order)}${i + 1 < rows.length ? "," : ""}`);
  const cut = rows.filter((r) => r.by === "cut").map((r) => r.id);
  return `{\n  "what": ${JSON.stringify(head.what)},\n  "list": ${JSON.stringify(head.list)},\n  "listVersion": ${JSON.stringify(head.listVersion)},\n  "counts": ${JSON.stringify(head.counts)},\n  "inCutOrder": ${JSON.stringify(cut)},\n  "orders": {\n${lines.join("\n")}\n  }\n}\n`;
};

export const main = (argv = process.argv) => {
  const manifest = JSON.parse(readFileSync(join(ROOT, LIST), "utf8"));
  const text = rankedText(manifest);
  const c = rankedCounts(rankedOrders(manifest));
  const says = `${c.sounds} sounds, ${c.several} of several pieces, ${c.byPeak} of them by peakDb, ${c.moved} whose order is not the order they were cut`;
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
