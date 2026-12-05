#!/usr/bin/env node
// npm run sound:dealtable -- --preset hand.whole --seed 2 [--out FILE.md] [--keep] [--silent-lengths]
// THE TABLE OF THE CARDS DEALT (the manager's call M49; the lead's B174, point 6). The game is run in
// node from the preset's start for the preset's own length (startNight of src/capture/worldtake.ts,
// as `npm run take` runs it), tick by tick. On every tick the table's `dealt` rows are read from
// world.things.happened; at the end the rows of cards.deal are read from the game's own sound log.
// A card's sound is the row of the log at the card's own place that starts inside its flight.
// Nothing is changed and nothing is heard: the answer is numbers. It goes to out/work/sound/.
// HOW THE TAKE'S LINES ARE TIMED (the manager's M100, Dec 2, 2026). By default the sound's list is read
// before the take, as the page does in a capture (readTheList of src/sound/testing/listread.ts): each line
// with a voice file lasts its file's length ("the list read"). --silent-lengths: no list is read and every
// line lasts its silent length, Node's old take, which the page never plays. The first printed line, the
// table's head and the record say which. The records of the two ways have different names (".silent").
// With --keep the take's record also goes to src/sound/dealt/<preset>.s<seed>.json, and src/sound/DEALT.md
// is made again from every record there: one line a take with all the counts, then each take's table
// (the lead's mail of 11:18 AM MT, Dec 2, 2026, point 4: made by the tool, not typed).
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const started = Date.now();

/** The table from the cards and the log. Pure: tests/livesound.deal.test.ts feeds it rows of its own. */
export const dealTable = ({ cards, sound, hz, markSeconds, pieceSeconds }) => {
  const deals = sound.filter((e) => e.id === "cards.deal" && e.action === "play");
  const same = (a, b) => Array.isArray(a) && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const used = new Set();
  const rows = [...cards]
    .sort((a, b) => a.restTick - b.restTick)
    .map((c) => {
      const mine = deals.filter((e) => !used.has(e) && same(e.at, c.at) && e.tick >= c.leaveTick && e.tick <= c.restTick);
      const e = mine[0] ?? null;
      if (e) used.add(e);
      const flight = c.restTick - c.leaveTick;
      return {
        card: c.id, when: c.draw ? "draw" : "deal", seat: c.seat, slot: c.slot, leaveTick: c.leaveTick, restTick: c.restTick, flight,
        sounds: mine.length,
        piece: e ? e.take : null,
        startTick: e ? e.tick : null,
        startAtOrAfterLeaving: e ? e.tick >= c.leaveTick : null,
        offMs: e ? Math.round((e.tick / hz + markSeconds[e.take] - c.restTick / hz) * 10000) / 10 : null,
        at: e ? e.at : null,
        source: e ? e.source : null,
        gain: e ? e.gain : null,
        pieceTicks: e ? pieceSeconds[e.take] * hz : null,
        longerThanFlight: e ? pieceSeconds[e.take] * hz > flight : null,
      };
    });
  const withSound = rows.filter((r) => r.piece !== null);
  let sameAsBeforeByRest = 0;
  for (let i = 1; i < withSound.length; i++) if (withSound[i].piece === withSound[i - 1].piece) sameAsBeforeByRest++;
  let sameAsBeforeInLog = 0;
  for (let i = 1; i < deals.length; i++) if (deals[i].take === deals[i - 1].take) sameAsBeforeInLog++;
  // A tail that runs into the next card's start at the same seat: a number only (B174, point 4).
  let tailIntoNext = 0;
  for (const seat of new Set(withSound.map((r) => r.seat))) {
    const atSeat = withSound.filter((r) => r.seat === seat).sort((a, b) => a.startTick - b.startTick);
    for (let i = 0; i + 1 < atSeat.length; i++) if (atSeat[i].startTick + atSeat[i].pieceTicks > atSeat[i + 1].startTick) tailIntoNext++;
  }
  return {
    rows,
    counts: {
      cards: cards.length,
      sounds: deals.length,
      cardsWithOneSound: rows.filter((r) => r.sounds === 1).length,
      soundsOfNoCard: deals.filter((e) => !used.has(e)).length,
      sameAsBeforeByRest,
      sameAsBeforeInLog,
      startBeforeLeaving: withSound.filter((r) => !r.startAtOrAfterLeaving).length,
      worstOffMs: withSound.reduce((m, r) => Math.max(m, Math.abs(r.offMs)), 0),
      longerThanFlight: withSound.filter((r) => r.longerThanFlight).length,
      tailIntoNext,
    },
  };
};

/** The values the marks' distances take, with how many cards have each: "-3.4 (13), +3.8 (12), +6.0 (2)". */
export const offValues = (rows) => {
  const n = new Map();
  for (const r of rows) if (r.offMs !== null) n.set(r.offMs, (n.get(r.offMs) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => a[0] - b[0]).map(([v, k]) => `${v > 0 ? "+" : ""}${v.toFixed(1)} (${k})`).join(", ") || "none";
};

/** DEALT.md from the kept records: one line a take, then each take's own table. Pure. */
/** How a record's lines were timed. A record with no word on it was made before the tool read the list (Dec 2, 2026, 7:50 PM MT). */
const timedText = (r) => (r.linesTimed ? `${r.linesTimed} (${r.linesTimedFromList} of ${r.lines} lines timed from the list)` : "silent lengths (the record is older than the word: the tool read no list then)");

export const summaryText = (records) => {
  const out = [];
  out.push("# The cards dealt: the counts of each take in one place", "");
  out.push("MADE BY A TOOL, not typed: `npm run sound:dealtable -- --preset P --seed N --keep` (src/sound/testing/dealtable.mjs) keeps a take's record in src/sound/dealt/ and makes this file again from every record there. Each line says how the take's lines were timed: the list read (the page's take; the tool's way from Dec 2, 2026, 8 PM MT on) or silent lengths (Node's old take, which the page never plays; `--silent-lengths`). Every number is MEASURED by that run on the tree named in its line; a tree named \"with changes not committed\" or a commit that is on no pushed branch is a trial, and its line says so. Nobody has heard any of it.", "");
  out.push("| take | how its lines were timed | tree it ran on | cards | sounds | equal | same piece as the one before: by rest, by the log | starts before the leaving | mark to rest, worst, ms | mark to rest, each value in ms (cards) | piece longer than the flight | tail still running at the next start of the same seat | rule 3 shut-outs | no piece left |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of records) {
    const c = r.counts;
    out.push(`| ${r.preset}, seed ${r.seed} | ${timedText(r)} | ${r.tree} | ${c.cards} | ${c.sounds} | ${c.cards === c.sounds && c.cardsWithOneSound === c.cards ? "yes, one a card" : "NO"} | ${c.sameAsBeforeByRest}, ${c.sameAsBeforeInLog} | ${c.startBeforeLeaving} | ${fixed(c.worstOffMs, 1)} | ${offValues(r.rows)} | ${c.longerThanFlight} | ${c.tailIntoNext} | ${r.plan.shutOut} | ${r.plan.noneLeft} |`);
  }
  out.push("", "Rule 3 (B174): a piece whose start would fall before the card leaves the hand is not in that card's draw; a shut-out is a card that had at least one such piece. No piece left: every piece was shut out, the card takes today's draw and starts on its leaving tick.", "");
  for (const r of records) out.push(r.text.replace(/^# /, "## ").trimEnd(), "", `Made ${r.made} on the tree ${r.tree}.`, "");
  return out.join("\n");
};

/**
 * The forces of a take's cards by their flights (the manager's call M52, step 2; config mix.dealForce),
 * and how many cards' levels in the log lie outside the level of their force by more than the seeded
 * spread. Pure: `rows` carry `flight`, `force` and `gain`.
 */
export const forceText = (rows, { map, hz, plainForce, spreadDb, gainOfForce, trimDb = 0 }) => {
  const by = new Map();
  let outside = 0;
  for (const r of rows) {
    const k = by.get(r.flight) ?? { force: r.force, cards: 0 };
    k.cards++;
    by.set(r.flight, k);
    if (r.gain === null || r.gain === undefined) continue;
    const db = 20 * Math.log10(r.gain / gainOfForce(r.force)) - trimDb;
    if (Math.abs(db) > spreadDb + 0.0001) outside++;
  }
  const dbOf = (force) => 20 * Math.log10(gainOfForce(force) / gainOfForce(plainForce));
  const signed = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`;
  const flights = [...by.entries()].sort((a, b) => a[0] - b[0]).map(([flight, k]) => `${flight} ticks: force ${k.force} (${signed(dbOf(k.force))} dB against plain force), ${k.cards} cards`).join("; ");
  const head = map
    ? `The force by the flight (the manager's call M52, step 2; config mix.dealForce, starting numbers): force ${map.shortForce} for a flight of ${map.shortFlightSeconds} s (${Math.round(map.shortFlightSeconds * hz * 100) / 100} ticks) or under, ${map.longForce} for ${map.longFlightSeconds} s (${Math.round(map.longFlightSeconds * hz * 100) / 100} ticks) or over, even between; plain force is ${plainForce}.`
    : `The force: the config has no group mix.dealForce that can be read, so every card has plain force (${plainForce}).`;
  return {
    outside,
    text: `${head} The flights of this take: ${flights || "none"}. Cards whose level in the log lies further from the level of their force than the seeded spread (${spreadDb} dB): ${outside}.\n`,
  };
};

const fixed = (v, n) => (v === null ? "none" : Number(v).toFixed(n));
export const tableText = (head, t, plan) => {
  const out = [];
  out.push(`# The cards dealt and their sounds: ${head}`, "");
  out.push("MEASURED by `npm run sound:dealtable` (src/sound/testing/dealtable.mjs): the game run in node, the table's `dealt` rows read on every tick, the rows of cards.deal read from the game's own sound log. Ticks are the night's ticks, 60 a second. The mark is the piece's loudest sample (B174, point 2). \"Off\" is the mark's time less the rest's time: over 0 the mark falls after the rest. Nobody has heard any of it.", "");
  out.push("| card | when | seat | slot | leaves | rests | flight | piece | starts | start at or after leaving | off, ms | place it sounds (x, y, z in room metres) | piece longer than flight |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of t.rows)
    out.push(`| ${r.card} | ${r.when} | ${r.seat} | ${r.slot} | ${r.leaveTick} | ${r.restTick} | ${r.flight} | ${r.piece === null ? "NO SOUND" : `cards.deal.${r.piece + 1}`} | ${r.startTick ?? "none"} | ${r.startAtOrAfterLeaving === null ? "none" : r.startAtOrAfterLeaving ? "yes" : "NO"} | ${r.offMs === null ? "none" : (r.offMs > 0 ? "+" : "") + fixed(r.offMs, 1)} | ${r.at ? r.at.map((v) => fixed(v, 4)).join(", ") : "none"} | ${r.longerThanFlight === null ? "none" : r.longerThanFlight ? `yes (${fixed(r.pieceTicks, 1)} ticks)` : "no"} |`);
  const c = t.counts;
  out.push("", `Cards: ${c.cards}. Sounds of cards.deal in the log: ${c.sounds}. ${c.cards === c.sounds ? "EQUAL." : "NOT EQUAL."} Cards with exactly one sound: ${c.cardsWithOneSound}. Sounds that belong to no card: ${c.soundsOfNoCard}.`);
  out.push(`A piece the same as the one before, in the order the cards come to rest: ${c.sameAsBeforeByRest}. In the order of the log (the order the pieces start): ${c.sameAsBeforeInLog}.`);
  out.push(`Sounds that start before the card leaves: ${c.startBeforeLeaving}. The mark furthest from its rest: ${fixed(c.worstOffMs, 1)} ms (half a tick is 8.3 ms).`);
  out.push(`Cards whose piece is longer than the card's flight: ${c.longerThanFlight}. The piece is placed by its mark and not by its length; it starts inside the flight and rings on after the rest.`);
  out.push(`Cards whose piece still runs when the next card of the same seat starts its own: ${c.tailIntoNext}.`);
  if (plan) out.push(`The plan's own counts: ${plan.cards} cards read, ${plan.sounds} sounds written, ${plan.shutOut} cards with a piece shut out of the draw by rule 3 (it would have started before the leaving), ${plan.noneLeft} cards with no piece left to draw, ${plan.waiting} still in the air at the take's end.`);
  return out.join("\n") + "\n";
};

const main = async () => {
  register();
  const at = (p) => pathToFileURL(join(root, p)).href;
  // The first line: how the take's lines are timed.
  const silent = process.argv.includes("--silent-lengths");
  const way = silent ? ".silent" : "";
  const { readTheList, silentLengths } = await import(at("src/sound/testing/listread.ts"));
  const read = silent ? silentLengths() : await readTheList();
  console.log(read.said);
  const { startNight } = await import(at("src/capture/worldtake.ts"));
  const { gamePresets } = await import(at("src/capture/presets.ts"));
  const { TUNING } = await import(at("src/sound/tuning.ts"));
  const { dealCounts, dealForceMapOf, forceOfFlight } = await import(at("src/sound/deal.ts"));
  const { gainOfForce } = await import(at("src/sound/log.ts"));
  const { trimDbOf } = await import(at("src/sound/levels.ts"));
  const { config } = await import(at("src/core/config.ts"));
  const preset = flag("preset", "hand.whole");
  const seedAsked = flag("seed", null);
  const night = startNight({ preset, seed: seedAsked === null ? null : Number(seedAsked), mode: "capture" });
  const hz = 60;
  const seconds = flag("seconds", null) ?? gamePresets?.[night.preset]?.seconds;
  if (!seconds) throw new Error(`No length for the preset ${night.preset}: give --seconds.`);
  const ticks = Math.floor(Number(seconds) * hz);
  const cards = [];
  const happenings = [];
  // A preset may start late in a night: the game has then been run to that tick already, with deals of
  // its own. Only the take's own ticks are counted, so the plan's counts and the log are read from here on.
  const before = dealCounts(night.engine.world);
  const firstTick = night.engine.world.tick;
  for (let t = 1; t <= ticks; t++) {
    night.engine.step(1);
    const world = night.engine.world;
    // A step leaves world.tick one past the tick it ran: the rows and the log carry the tick it ran.
    const ran = world.tick - 1;
    for (const h of world.things.happened) if (h.what === "dealt") cards.push(JSON.parse(JSON.stringify(h)));
    for (const e of world.game.happenings) if (["deal_started", "deal_done", "cards_swapped"].includes(e.kind)) happenings.push(`${e.kind} ${ran}${e.seat ? ` (${e.seat})` : ""}`);
  }
  const world = night.engine.world;
  const after = dealCounts(world);
  const plan = { cards: after.cards - before.cards, sounds: after.sounds - before.sounds, shutOut: after.shutOut - before.shutOut, noneLeft: after.noneLeft - before.noneLeft, waiting: after.waiting };
  const earlier = world.sound.events.filter((e) => e.id === "cards.deal" && e.action === "play" && e.tick < firstTick).length;
  const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
  const t = dealTable({ cards, sound: world.sound.events.filter((e) => e.tick >= firstTick), hz, markSeconds: TUNING.dealMarkSeconds, pieceSeconds: list.items["cards.deal"].pieces.map((p) => p.seconds) });
  // THE FORCE BY THE FLIGHT (M52, step 2): each card's force by the config's map, and its level in the log against it.
  const map = dealForceMapOf(config.mix);
  for (const r of t.rows) r.force = forceOfFlight(r.flight, hz, map);
  const forces = forceText(t.rows, { map, hz, plainForce: TUNING.plainForce, spreadDb: TUNING.levelSpreadDb, gainOfForce, trimDb: trimDbOf("cards.deal", config.mix) });
  t.counts.levelOutsideForce = forces.outside;
  const head = `preset ${night.preset}, seed ${night.seed}, ${ticks} ticks from the night's tick ${night.startTick}, ${read.timed} (${read.linesTimed} of ${read.lines} lines timed from the list)`;
  const text = tableText(head, t, plan) + forces.text + `\nThe game's own happenings in the take: ${happenings.join("; ") || "none"}.\nBefore the take's first tick (${firstTick}) the game had already run from the night's start: ${before.cards} cards read and ${earlier} sounds of cards.deal still in the log there; they are not in the counts above.\n`;
  const out = resolve(flag("out", join(root, "out/work/sound", `dealtable.${night.preset}.s${night.seed}${way}.md`)));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text);
  console.log(text);
  console.log(`Written to ${out} in ${((Date.now() - started) / 1000).toFixed(1)} s.`);
  if (process.argv.includes("--keep")) {
    const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
    const dirty = git("status", "--porcelain", "--", "src", "tests", "public", "sound", "config", ":(exclude)src/sound/dealt", ":(exclude)src/sound/DEALT.md") !== "";
    const [head, ...parents] = git("log", "-1", "--format=%h %p").split(" ");
    const tree = `${head}${parents.length > 1 ? ` (a merge of ${parents.join(" and ")})` : ""}${dirty ? ", with changes not committed" : ""}`;
    const made = execFileSync("date", ["+%b %-d, %Y, %-I:%M %p MT"], { env: { ...process.env, TZ: "America/Boise" }, encoding: "utf8" }).trim();
    const dir = join(root, "src/sound/dealt");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${night.preset}.s${night.seed}${way}.json`), JSON.stringify({ preset: night.preset, seed: night.seed, linesTimed: read.timed, linesTimedFromList: read.linesTimed, lines: read.lines, startTick: night.startTick, tree, made, counts: t.counts, plan, rows: t.rows, text }, null, 1) + "\n");
    const records = readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
    writeFileSync(join(root, "src/sound/DEALT.md"), summaryText(records));
    console.log(`Kept in src/sound/dealt/${night.preset}.s${night.seed}${way}.json (${read.timed}); src/sound/DEALT.md made again from ${records.length} record(s).`);
  }
  if (!cards.length) console.log("NO `dealt` ROW was written in this take: the table of this tree does not write them.");
  return t.counts.cards === t.counts.sounds && t.counts.cardsWithOneSound === t.counts.cards && cards.length > 0 ? 0 : 1;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`sound:dealtable failed: ${e.stack ?? e}`);
    process.exit(2);
  });
}
