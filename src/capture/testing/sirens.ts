// THE SIREN AND THE TABLE, READ OVER A WHOLE NIGHT (kit/addenda/014, the manager's call M69). A whole night with
// `startNight` (every system, the talk joined, a made-up player) and a schedule of sirens given here: the room
// has no schedule yet, so the ticks a siren is due on are the caller's. It reads the night and changes nothing.
//
//   npx tsx src/capture/testing/sirens.ts                 seeds 2, 3 and 1987, a siren due at minutes 7 and 14
//   npx tsx src/capture/testing/sirens.ts 2 --due=5,9,13  the seeds named, a siren due at these minutes
//   npx tsx src/capture/testing/sirens.ts --none          no siren: the night's chained hash as it stands today
//   npx tsx src/capture/testing/sirens.ts --street=off    the room's own street switched off (`streetOff`), so only these sirens are due
//
// The siren's span is read from the shipped list (public/audio/manifest.json, record.sfx, the row's `sounding`),
// the numbers the sound's `soundingSpanOf` gives. About 15 s a night.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import * as room from "../../scenes/room";
import { MOMENT } from "../../talk/data";
import { sirenDue, sirensOf, type SirenRecord } from "../../talk";
import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "../../talk/tuning";

const MOST_TICKS = 400_000;
const hz = config.clock.tickHz;

/**
 * The room's switch for tests: `streetOff(world)` of src/scenes/room/street.ts, which the room's index gives out
 * (origin/agent/room-table, 374b2a4c; the lead's word of Dec 2, 2026, 5:31 PM MT). Read by name off the module,
 * because the street reaches main in a join of its own: until then the room has no street, the name is not
 * there, and there is nothing to switch off. Once it is on main this becomes the plain import
 * `import { streetOff } from "../../scenes/room"`.
 */
const streetOff = (room as unknown as { streetOff?: (world: World) => void }).streetOff;

/** The siren's span as the shipped list has it, or null when the list has no such row. */
export const sirenSpanOfTheList = (file = "public/audio/manifest.json"): { start: number; end: number; seconds: number } | null => {
  const list = JSON.parse(readFileSync(file, "utf8")) as { record?: { sfx?: { id: string; sounding?: { start: number; end: number }; seconds?: number }[] } };
  const row = list.record?.sfx?.find((r) => r.id === SIREN_SOUND);
  return row?.sounding ? { start: row.sounding.start, end: row.sounding.end, seconds: row.seconds ?? 0 } : null;
};

/** One line, wordless sound or cue of the night, with the level it was said at. */
export interface SaidLine {
  lineId: string;
  speaker: string;
  startTick: number;
  endTick: number;
  level: number;
  momentId: string | null;
  /** The game's hand it started in. */
  hand: number;
  /** The tick it was cut off on, or null. */
  cutTick: number | null;
}

export interface SirenNight {
  seed: number;
  lastTick: number;
  hands: number;
  /** A hash of the game's and the talk's slices, chained tick by tick (as tests/men.cuts.test.ts chains it). */
  chain: string;
  sirens: SirenRecord[];
  /** The ticks the schedule called `sirenDue`, and what it answered. */
  asked: { tick: number; taken: boolean }[];
  lines: SaidLine[];
  /** For each siren: the lines that were being said on the tick it started. Should be empty. */
  saidAtStart: string[][];
}

/**
 * Steps a whole night. `dueTicks`: the ticks from which a siren is due, in order. `street`: true leaves the
 * room's own street on, as the game has it; false switches it off once, before the first tick, so that the
 * only sirens of the night are the ones `dueTicks` asks for.
 */
export const sirenNight = (seed: number, dueTicks: readonly number[], span = sirenSpanOfTheList(), street = true): SirenNight => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND ? span : null) });
  const world = night.engine.world as World;
  if (!street) streetOff?.(world);
  const due = [...dueTicks];
  const asked: SirenNight["asked"] = [];
  const lines: SaidLine[] = [];
  const live = new Map<string, { line: SaidLine; spoken: { cutTick: number | null } | null }>();
  const saidAtStart: string[][] = [];
  let hand = 0;
  let seen = 0;
  let chain = createHash("sha256").update(String(seed)).digest("hex");
  while (!world.game.over && world.tick < MOST_TICKS) {
    night.engine.step(1);
    chain = createHash("sha256").update(chain).update(JSON.stringify(world.game)).update(JSON.stringify(world.talk)).digest("hex");
    for (const e of world.game.happenings) if (e.kind === "hand_started") hand++;
    const talk = night.set.talk.talk()?.talk;
    // Every line that started on this tick, with the level the engine said it at.
    for (const v of talk?.saying() ?? []) {
      const key = `${v.lineId}|${v.startTick}`;
      if (live.has(key)) continue;
      const spoken = [...world.talk.started, ...world.talk.speaking, ...world.talk.coming].find((l) => l.lineId === v.lineId && l.startTick === v.startTick) ?? null;
      const line: SaidLine = { lineId: v.lineId, speaker: v.speaker, startTick: v.startTick, endTick: v.endTick, level: v.level, momentId: spoken?.momentId ?? null, hand, cutTick: null };
      live.set(key, { line, spoken });
      lines.push(line);
    }
    for (const [key, l] of live) {
      if (l.spoken && l.spoken.cutTick !== null) l.line.cutTick = l.spoken.cutTick;
      if (l.line.endTick <= world.tick) live.delete(key);
    }
    const sirens = sirensOf(world);
    while (seen < sirens.length) {
      const s = sirens[seen++];
      saidAtStart.push((talk?.saying() ?? []).filter((v) => v.startTick < s.startTick && v.endTick > s.startTick).map((v) => v.lineId));
    }
    // The schedule (the room's, one day): a siren is due from this tick on.
    if (due.length && world.tick >= due[0]) {
      const taken = sirenDue(world);
      asked.push({ tick: world.tick, taken });
      if (taken) due.shift();
    }
  }
  return { seed, lastTick: world.tick, hands: hand, chain, sirens: sirensOf(world).map((s) => ({ ...s, held: [...s.held] })), asked, lines, saidAtStart };
};

/** The lines of D1.m15, by the script. */
export const SIREN_LINES: readonly string[] = (MOMENT.get(SIREN_MOMENT)?.entries ?? []).map((e) => e.id);

const r1 = (v: number): number => Math.round(v * 10) / 10;
export const wordsOfSirens = (n: SirenNight): string[] => {
  const out = [`seed ${n.seed}: ${n.hands} hands, last tick ${n.lastTick}; ${n.sirens.length} siren(s); chained sha256 of world.game and world.talk ${n.chain.slice(0, 16)}…`];
  for (const s of n.sirens) {
    const said = n.lines.filter((l) => SIREN_LINES.includes(l.lineId) && l.startTick >= s.startTick && (s.quietEndTick === null || l.startTick < s.quietEndTick));
    const longest = s.held.reduce((a, h) => Math.max(a, h.untilTick - h.fromTick), 0);
    out.push(
      `  due at tick ${s.dueTick}, started at tick ${s.startTick} (held ${r1((s.startTick - s.dueTick) / hz)} s for a calm table), hand ${s.hand} (${s.phase}); sound ends at ${s.soundEndTick}, the quiet ends at ${s.quietEndTick ?? "the night's end"}` +
        ` (${s.quietEndTick === null ? "" : r1((s.quietEndTick - s.startTick) / hz) + " s"}); D1.m15 ${!s.setOff ? "not set off" : s.saidTick === null ? "set off and dropped unsaid" : `said: ${said.map((l) => `${l.lineId} ${l.speaker} at ${r1((l.startTick - s.startTick) / hz)} s${l.cutTick !== null ? " (cut)" : ""}`).join(", ")}`}` +
        `; starts of level 3 or 4 held: ${s.held.length}${s.held.length ? ` (longest ${r1(longest / hz)} s; ${s.held.map((h) => `${h.moment} ${h.then}`).join(", ")})` : ""}`,
    );
  }
  return out;
};

const ranByHand = typeof process !== "undefined" && /sirens\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const args = process.argv.slice(2);
  const named = args.filter((a) => /^\d+$/.test(a)).map(Number);
  const minutes = args.includes("--none") ? [] : (args.find((a) => a.startsWith("--due="))?.slice(6).split(",").map(Number) ?? [7, 14]);
  console.log(`the siren's span by the shipped list: ${JSON.stringify(sirenSpanOfTheList())}; the fall (the talk's tuning) ${TUNING.sirenFallSeconds} s; a siren due at minutes ${minutes.join(", ") || "none"}`);
  for (const seed of named.length ? named : [2, 3, 1987]) for (const line of wordsOfSirens(sirenNight(seed, minutes.map((m) => Math.round(m * 60 * hz)), sirenSpanOfTheList(), !args.includes("--street=off")))) console.log(line);
}
