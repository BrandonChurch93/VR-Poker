#!/usr/bin/env node
// npm run sound:drawdiff -- --before A.take.json --after B.take.json [--json]
// THE ROWS WHOSE DRAWN PIECE CHANGES BETWEEN TWO TAKES OF ONE NIGHT (the manager's call M52: "the
// count of rows whose draw changes", named to the manager with the join). It reads the sound log of
// two takes (`npm run take`, or `npm run sound:nightguard -- --seeds N --take-only`), one made
// before a change and one after, and counts, sound by sound, the plays whose piece, tick or level
// is not the same. Nothing is changed and nothing is heard: the answer is numbers.
//
// HOW A PLAY IS MATCHED: the plays of one sound are put in the order of their place (`at`) and
// then of the log. So the n-th play of a sound at one place before is held against the n-th play
// of that sound at that place after. A card's sound is so matched to the same card's sound even
// where two cards change places in the log (the marks of the pieces of cards.deal differ).
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { takeTimed } from "./taketimed.mjs";

const here = dirname(new URL(import.meta.url).pathname);
const ROOT = resolve(here, "../../..");

/** The plays of every sound of a take's log, by id, in the order of their place and then of the log. */
export const playsOf = (take) => {
  const by = new Map();
  for (const e of take.sound ?? []) {
    if (e.action !== "play" || e.kind !== "sound") continue;
    if (!by.has(e.id)) by.set(e.id, []);
    by.get(e.id).push(e);
  }
  for (const [id, list] of by) {
    const seen = new Map();
    const keyed = list.map((e, i) => {
      const k = JSON.stringify(e.at ?? null);
      seen.set(k, (seen.get(k) ?? 0) + 1);
      return { k, n: seen.get(k), i, e };
    });
    keyed.sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.n - b.n || a.i - b.i));
    by.set(id, keyed.map((x) => x.e));
  }
  return by;
};

/** The counts, sound by sound, and in all. `orders` is the `orders` of src/sound/ranked.json. */
export const drawDiff = (before, after, orders = {}) => {
  const b = playsOf(before);
  const a = playsOf(after);
  const count = (list) => {
    const c = {};
    for (const e of list) c[e.take] = (c[e.take] ?? 0) + 1;
    return c;
  };
  const rows = [];
  let plays = 0;
  let several = 0;
  let changed = 0;
  for (const id of [...new Set([...b.keys(), ...a.keys()])].sort()) {
    const x = b.get(id) ?? [];
    const y = a.get(id) ?? [];
    const n = Math.min(x.length, y.length);
    let piece = Math.abs(x.length - y.length);
    let tick = 0;
    let level = 0;
    for (let i = 0; i < n; i++) {
      if (x[i].take !== y[i].take) piece++;
      if (x[i].tick !== y[i].tick) tick++;
      if (x[i].gain !== y[i].gain) level++;
    }
    const most = Math.max(x.length, y.length);
    plays += most;
    const order = Object.prototype.hasOwnProperty.call(orders, id) ? orders[id] : null;
    if (order && order.length > 1) several += most;
    changed += piece;
    if (piece || tick || level) rows.push({ id, playsBefore: x.length, playsAfter: y.length, piece, tick, level, order, piecesBefore: count(x), piecesAfter: count(y) });
  }
  return { rowsBefore: (before.sound ?? []).length, rowsAfter: (after.sound ?? []).length, plays, several, changed, rows };
};

export const diffText = (d) => {
  const out = [`sound:drawdiff: rows of the log ${d.rowsBefore} before and ${d.rowsAfter} after; plays of sounds ${d.plays}, of them ${d.several} of sounds that ship several pieces; plays whose drawn piece changes: ${d.changed}. MEASURED now.`];
  out.push("sound | plays before, after | piece changed | tick changed | level changed | the order soft to hard | pieces before (piece: plays) | pieces after");
  const pieces = (c) => Object.entries(c).map(([k, v]) => `${k}: ${v}`).join(", ");
  for (const r of d.rows) out.push(`${r.id} | ${r.playsBefore}, ${r.playsAfter} | ${r.piece} | ${r.tick} | ${r.level} | ${r.order ? r.order.join(", ") : "not shipped"} | ${pieces(r.piecesBefore)} | ${pieces(r.piecesAfter)}`);
  if (!d.rows.length) out.push("No play differs in piece, tick or level.");
  return out.join("\n");
};

export const main = (argv = process.argv) => {
  const flag = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i > 0 ? argv[i + 1] : undefined;
  };
  const before = flag("before");
  const after = flag("after");
  if (!before || !after) {
    console.error("sound:drawdiff: give two takes: --before A.take.json --after B.take.json");
    return 2;
  }
  const read = (p) => JSON.parse(readFileSync(resolve(p), "utf8"));
  const orders = JSON.parse(readFileSync(resolve(ROOT, "src/sound/ranked.json"), "utf8")).orders;
  const d = drawDiff(read(before), read(after), orders);
  // How each take's lines were timed (the manager's call M100). This tool makes no take; it reads two.
  const timed = { before: takeTimed(resolve(before)), after: takeTimed(resolve(after)) };
  if (argv.includes("--json")) console.log(JSON.stringify({ linesTimed: { before: timed.before.linesTimed, after: timed.after.linesTimed, readFromTheTakes: [timed.before.fromTheTake, timed.after.fromTheTake] }, ...d }, null, 1));
  else console.log(`BEFORE: ${timed.before.said}\nAFTER: ${timed.after.said}\n${diffText(d)}`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exit(main());
