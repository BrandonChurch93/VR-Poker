// HOW MANY SIRENS A NIGHT HAS, COUNTED OVER MANY SEEDS (the manager's call M88; the lead's job 4 (d), Dec 2, 2026).
//
//   node src/sound/testing/sirencount.mjs [--from 21] [--to 40] [--silent-lengths]
//
// For the tree that has the room's street (src/scenes/room/street.ts; the lead's ruling B2291 (2), Dec 7, 2026). Each night is the engine's own whole night
// (`sirenNight` of src/capture/testing/sirens.ts with no siren given, so only the room's own street asks for one),
// from sitting down to its end. By default the list is read first, as the page reads it; with --silent-lengths no
// list is read (Node's old night). The first line and the record say which (the manager's call M100).
// It counts and changes nothing. About 8 s a night.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const from = Number(flag("from", 21));
const to = Number(flag("to", 40));
const silent = process.argv.includes("--silent-lengths");
const started = Date.now();
register();
const { readTheList, silentLengths } = await import(pathToFileURL(join(root, "src/sound/testing/listread.ts")).href);
const read = silent ? silentLengths() : await readTheList();
console.log(read.said);
const { sirenNight } = await import(pathToFileURL(join(root, "src/capture/testing/sirens.ts")).href);
const nights = [];
for (let seed = from; seed <= to; seed++) {
  const n = sirenNight(seed, []);
  const row = { seed, sirens: n.sirens.length, startTicks: n.sirens.map((s) => s.startTick), lastTick: n.lastTick, hands: n.hands };
  nights.push(row);
  console.log(`seed ${seed}: ${row.sirens} siren(s) at ticks ${JSON.stringify(row.startTicks)}; the night ends in tick ${row.lastTick}, ${row.hands} hands`);
}
const count = (k) => nights.filter((n) => n.sirens === k).length;
const more = nights.filter((n) => n.sirens > 2).length;
const said = `SEEDS ${from} TO ${to}, ${read.timed.toUpperCase()}: ${nights.length} nights. No siren: ${count(0)}. One: ${count(1)}. Two: ${count(2)}. More than two: ${more}.`;
console.log(`${said} ${((Date.now() - started) / 1000).toFixed(0)} s.`);
const outDir = join(root, "out/work/sound");
mkdirSync(outDir, { recursive: true });
const file = join(outDir, `sirencount.s${from}-${to}${silent ? ".silent" : ""}.json`);
writeFileSync(file, JSON.stringify({ what: "The sirens of each night, counted (src/sound/testing/sirencount.mjs).", linesTimed: read.timed, linesTimedFromList: read.linesTimed, lines: read.lines, from, to, none: count(0), one: count(1), two: count(2), moreThanTwo: more, nights }, null, 1));
console.log(`Record: ${file}`);
