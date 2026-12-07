// THE ROOM'S OWN SCHEDULE OVER WHOLE NIGHTS (kit/addenda/014, section 3.7; the manager's calls M54 and M69).
// The whole nights of seeds 2, 3 and 1987 are played with the street as the room has it (src/scenes/room/street.ts):
// no test gives a siren here, the room asks for each one itself. Held: no line of level 3 or 4 but D1.m15's starts
// inside a quiet; no line is cut by a siren; no hand has two exchanges; D1.m15 is said at most once a night and
// never without a siren. And the rows: the siren's row is written on the tick the talk starts it.
//
// The nights are stepped by the engine's helper (src/capture/testing/sirens.ts, not this file's): with no tick given
// it asks for no siren itself. Each night is played three times: with no span for the siren's sound (the talk then
// drops every siren that is due, which gives the night as it stood before the street), with the shipped span, and
// once more by this file to read the sound log, which the helper does not give. Nine nights, 15 to 25 s each.
import { describe, expect, test } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { SIREN_LINES, sirenNight, sirenSpanOfTheList, wordsOfSirens, type SaidLine, type SirenNight } from "../src/capture/testing/sirens";
import { MOMENT } from "../src/talk/data";
import { sirensOf } from "../src/talk";
import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "../src/talk/tuning";
import { SOUND, STREET, carTicks, fileSeconds, hornTicks, sirenHands, streetAt, streetPath, ticksOf } from "../src/scenes/room";

const hz = config.clock.tickHz;
const phases = config.game.phases;
const SEEDS = [2, 3, 1987] as const;
const LONG = 900_000;
/** The nights as they stood before the street: the readings tests/talk.siren.test.ts holds (the first 16 of the chained sha256 of world.game and world.talk). */
// WRITTEN ANEW when the street was laid on the scratch (6407ca1f), Dec 7, 2026, by the street's builder: this is the
// street's own copy of the talk's standing readings, and it was four days behind them. Seed 3 was a62cb5907cf039ee at
// 96,524 and is e29b0a4233f47c91 at 96,413; seed 1987 was ce02366e72ee7eff and is 17f7f3c7b2c59215, at 113,921 as
// before; seed 2 is as it was. Each is the number tests/talk.siren.test.ts holds today (its STANDING), and each was
// MEASURED here with no span for the siren's sound (Dec 7, 1:14 AM MT). The hands are as they were.
const STANDING: Record<number, { chain: string; lastTick: number; hands: number }> = {
  2: { chain: "e2a102439332e890", lastTick: 67059, hands: 13 },
  3: { chain: "e29b0a4233f47c91", lastTick: 96413, hands: 18 },
  1987: { chain: "17f7f3c7b2c59215", lastTick: 113921, hands: 23 },
};
const span = sirenSpanOfTheList();
const sec = (ticks: number) => (ticks / hz).toFixed(1);

interface Read {
  before: SirenNight;
  now: SirenNight;
  /** The street's rows of the sound log of the same night, stepped once more here. */
  rows: SoundEvent[];
  allRows: number;
  lastTick: number;
}
const reads = new Map<number, Read>();
const readOf = (seed: number): Read => {
  if (!reads.has(seed)) {
    const before = sirenNight(seed, [], null);
    const now = sirenNight(seed, [], span);
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND ? span : null) });
    const world = night.engine.world as World;
    while (!world.game.over && world.tick < 60 * 60 * hz) night.engine.step(1);
    // The third run is the second one: the same sirens at the same ticks.
    expect(sirensOf(world).map((s) => [s.dueTick, s.startTick, s.hand]), `seed ${seed}: the night read for its rows is the night of the helper`).toEqual(now.sirens.map((s) => [s.dueTick, s.startTick, s.hand]));
    expect(world.tick).toBe(now.lastTick);
    reads.set(seed, { before, now, rows: world.sound.events.filter((e) => e.id.startsWith("street.")), allRows: world.sound.events.length, lastTick: world.tick });
  }
  return reads.get(seed) as Read;
};
const quietEnd = (n: SirenNight, i: number): number => n.sirens[i].quietEndTick ?? n.lastTick + 1;
const quietAt = (n: SirenNight, tick: number): number => n.sirens.findIndex((s, i) => tick >= s.startTick && tick < quietEnd(n, i));
const isExchange = (m: string) => /^(D1|E4|E8)\./.test(m) || m === "E5.m03" || MOMENT.get(m)?.block === "D2";
const byHand = (lines: SaidLine[]): Map<number, string[]> => {
  const out = new Map<number, string[]>();
  for (const l of lines) out.set(l.hand, [...(out.get(l.hand) ?? []), l.lineId]);
  return out;
};

describe("the street over the whole nights of seeds 2, 3 and 1987, by the room's own schedule", () => {
  test("the nights are read; with no span for the siren's sound the night is the one that stood before the street", { timeout: LONG }, () => {
    expect(span).toEqual({ start: 0.73, end: 10.19, seconds: 12 });
    expect(SIREN_LINES).toEqual(["D1.164", "D1.165", "D1.166"]);
    for (const seed of SEEDS) {
      const r = readOf(seed);
      expect(r.before.sirens, `seed ${seed}: no siren starts where its sound has no span`).toEqual([]);
      expect(r.before.chain.slice(0, 16), `seed ${seed}: the old chain`).toBe(STANDING[seed].chain);
      expect(r.before.lastTick).toBe(STANDING[seed].lastTick);
      expect(r.before.hands).toBe(STANDING[seed].hands);
      for (const line of wordsOfSirens(r.now)) console.log(`MEASURED ${line}`);
    }
  });

  test("every siren that is due and whose hand the night reaches starts, in the hand it is due from or a later one", () => {
    for (const seed of SEEDS) {
      const { now } = readOf(seed);
      const due = sirenHands(seed, phases);
      expect(due.length === 1 || due.length === 2).toBe(true);
      const reached = due.filter((h) => h <= now.hands);
      expect(now.sirens.length, `seed ${seed}: sirens due from hands ${due.join(", ")}, the night has ${now.hands} hands`).toBe(reached.length);
      now.sirens.forEach((s, i) => {
        expect(s.hand, `seed ${seed}, siren ${i + 1}`).toBeGreaterThanOrEqual(reached[i]);
        expect(s.startTick).toBeGreaterThanOrEqual(s.dueTick);
      });
      // Siren 1 is due in the middle of the night; where it also starts there, the night had its chance of D1.m15.
      expect(due[0]).toBeGreaterThanOrEqual(phases.middleHands[0]);
      expect(due[0]).toBeLessThanOrEqual(phases.middleHands[1]);
    }
  });

  test("1. no line of level 3 or 4 but D1.m15's starts inside a quiet", () => {
    for (const seed of SEEDS) {
      const { now: n } = readOf(seed);
      let inQuiet = 0;
      for (const l of n.lines) {
        const q = quietAt(n, l.startTick);
        if (q < 0) continue;
        inQuiet++;
        if (l.level >= 3) expect(SIREN_LINES.includes(l.lineId), `seed ${seed}: ${l.lineId} (${l.momentId}, level ${l.level}) started at tick ${l.startTick} inside the quiet of the siren of tick ${n.sirens[q].startTick}`).toBe(true);
      }
      const held = n.sirens.flatMap((s) => s.held);
      const longest = held.reduce((a, h) => Math.max(a, h.untilTick - h.fromTick), 0);
      console.log(`MEASURED rule 1, seed ${seed}: ${n.sirens.length} quiet(s); ${inQuiet} lines started inside one, each of level 1 or 2 or D1.m15's own; ${held.length} start(s) of level 3 or 4 held back, the longest ${sec(longest)} s${held.length ? ` (${held.map((h) => `${h.moment} ${h.then} after ${sec(h.untilTick - h.fromTick)} s`).join(", ")})` : ""}`);
    }
  });

  test("2. no line is cut by a siren: none is being said on the tick one starts", () => {
    for (const seed of SEEDS) {
      const { now: n } = readOf(seed);
      n.saidAtStart.forEach((said, i) => expect(said, `seed ${seed}: being said when the siren of tick ${n.sirens[i].startTick} started`).toEqual([]));
      for (const s of n.sirens) expect(n.lines.filter((l) => l.cutTick === s.startTick && l.startTick < s.startTick).map((l) => l.lineId), `seed ${seed}`).toEqual([]);
      console.log(`MEASURED rule 2, seed ${seed}: ${n.sirens.length} siren(s) started; lines being said on the tick of a start 0; lines cut on that tick 0`);
    }
  });

  test("3. no hand has two exchanges (D1.m15 is its hand's one)", () => {
    for (const seed of SEEDS) {
      const { now: n } = readOf(seed);
      const first = new Map<string, number>();
      for (const l of n.lines) if (l.momentId && isExchange(l.momentId) && !first.has(l.momentId)) first.set(l.momentId, l.hand);
      const hands = new Map<number, string[]>();
      for (const [m, h] of first) hands.set(h, [...(hands.get(h) ?? []), m]);
      for (const [h, ms] of hands) expect(ms.length, `seed ${seed}, hand ${h}: ${ms.join(", ")}`).toBe(1);
      console.log(`MEASURED rule 3, seed ${seed}: ${n.hands} hands; ${hands.size} have an exchange or story that started in them, each exactly one`);
    }
  });

  test("4. D1.m15 is said at most once a night and never without a siren, only to a siren of the middle of the night", () => {
    for (const seed of SEEDS) {
      const { now: n, before } = readOf(seed);
      for (const id of SIREN_LINES) {
        expect(n.lines.filter((l) => l.lineId === id).length, `seed ${seed}: ${id}`).toBeLessThanOrEqual(1);
        expect(before.lines.filter((l) => l.lineId === id).length, `seed ${seed}: ${id} with no siren`).toBe(0);
      }
      const after: string[] = [];
      for (const l of n.lines.filter((x) => SIREN_LINES.includes(x.lineId))) {
        const q = quietAt(n, l.startTick);
        expect(q, `seed ${seed}: ${l.lineId} at tick ${l.startTick} is inside a siren's quiet`).toBeGreaterThanOrEqual(0);
        expect(n.sirens[q].setOff && n.sirens[q].phase === "middle", `seed ${seed}: ${l.lineId} is said to a siren that started in the middle of the night`).toBe(true);
        if (l.lineId === SIREN_LINES[0]) expect(l.startTick - n.sirens[q].startTick).toBeGreaterThanOrEqual(Math.round(TUNING.sirenFallSeconds * hz) + Math.round(0.75 * hz));
        after.push(`${l.lineId} ${l.speaker} ${((l.startTick - n.sirens[q].startTick) / hz).toFixed(2)} s after the start${l.cutTick !== null ? " (cut)" : ""}`);
      }
      expect(n.sirens.filter((s) => s.saidTick !== null).length, `seed ${seed}: sirens to which D1.m15 was said`).toBeLessThanOrEqual(1);
      for (const s of n.sirens) if (s.phase !== "middle") expect(s.setOff, `seed ${seed}: the siren of hand ${s.hand} (${s.phase}) sets nothing off`).toBe(false);
      expect(MOMENT.get(SIREN_MOMENT)?.level).toBe(3);
      console.log(`MEASURED rule 4, seed ${seed}: D1.m15 said to ${n.sirens.filter((s) => s.saidTick !== null).length} siren(s)${after.length ? `: ${after.join("; ")}` : ""}`);
    }
  });

  test("the rows: a siren's row on the tick the talk starts it, moving along the line outside; the cars and horns of the schedule", () => {
    const lasts = ticksOf(fileSeconds(SOUND.streetSiren), hz);
    for (const seed of SEEDS) {
      const { now: n, rows, allRows, lastTick } = readOf(seed);
      const sirenPlays = rows.filter((e) => e.id === SOUND.streetSiren && e.action === "play");
      // One writer for the row: one `play` for each siren, on its start tick, at the line's left end, at the plain level.
      expect(sirenPlays.map((e) => e.tick), `seed ${seed}: the ticks of the siren's rows`).toEqual(n.sirens.map((s) => s.startTick));
      for (const p of sirenPlays) {
        expect([p.at, p.key, p.gain, p.rate, p.kind, p.loop, p.take]).toEqual([streetPath.from, SOUND.streetSiren, 1, 1, "sound", false, 0]);
        const moves = rows.filter((e) => e.id === SOUND.streetSiren && e.action === "set" && e.tick > p.tick && e.tick < p.tick + lasts);
        if (p.tick + lasts <= lastTick) expect(moves.length).toBe(Math.ceil(lasts / STREET.moveEveryTicks) - 1);
        let x = p.at![0];
        for (const m of moves) {
          expect([m.key, m.gain, m.rate]).toEqual([SOUND.streetSiren, 1, 1]);
          expect(m.at![0]).toBeGreaterThan(x);
          x = m.at![0];
        }
        // Half way through its file it is at the middle of the line, outside the wall's middle.
        const mid = moves.find((m) => m.tick === p.tick + lasts / 2);
        if (mid) expect(mid.at![0]).toBeCloseTo((streetPath.from[0] + streetPath.to[0]) / 2, 9);
      }
      expect(rows.filter((e) => e.id === SOUND.streetSiren && e.action !== "play" && e.action !== "set")).toEqual([]);

      // The cars and the horns: those of the schedule, less the ones that came due while a siren's file played.
      const underSiren = (t: number) => n.sirens.some((s) => s.startTick <= t && t < s.startTick + lasts);
      const carsDue = carTicks(seed, lastTick - 1, hz);
      const hornsDue = hornTicks(seed, lastTick - 1, hz);
      const cars = rows.filter((e) => e.id === SOUND.streetCar && e.action === "play");
      const horns = rows.filter((e) => e.id === SOUND.streetHorn);
      expect(cars.map((e) => e.tick)).toEqual(carsDue.filter((t) => !underSiren(t)));
      expect(horns.map((e) => e.tick)).toEqual(hornsDue.filter((t) => !underSiren(t)));
      for (const h of horns) expect([h.action, h.at]).toEqual(["play", streetAt]);
      // No car and no horn starts while a siren's file plays.
      for (const e of [...cars, ...horns]) expect(underSiren(e.tick), `seed ${seed}: ${e.id} at tick ${e.tick}`).toBe(false);
      console.log(
        `MEASURED the rows, seed ${seed}: ${sirenPlays.length} siren row(s) at ticks ${sirenPlays.map((e) => e.tick).join(", ")}; ${cars.length} cars (${carsDue.length} due, ${carsDue.length - cars.length} left out under a siren) at seconds ${cars.map((e) => sec(e.tick)).join(", ")}, takes ${cars.map((e) => e.take).join("")}; ` +
          `${horns.length} far horn(s) (${hornsDue.length} due) at seconds ${horns.map((e) => sec(e.tick)).join(", ") || "none"}; ${rows.length} street rows of ${allRows} rows in the night's sound log`,
      );
    }
  });

  test("THE COUNTS of 014, section 3.7, and the lines of the nights that changed", () => {
    const out: Record<string, unknown> = {};
    for (const seed of SEEDS) {
      const { before, now: n, rows } = readOf(seed);
      const due = sirenHands(seed, phases);
      const held = n.sirens.flatMap((s) => s.held);
      const longest = held.reduce((a, h) => Math.max(a, h.untilTick - h.fromTick), 0);
      const was = byHand(before.lines);
      const is = byHand(n.lines);
      const changed: { hand: number; saidBefore: string[]; saidNow: string[] }[] = [];
      for (let h = 0; h <= Math.max(before.hands, n.hands); h++) {
        const a = was.get(h) ?? [];
        const b = is.get(h) ?? [];
        if (a.join(" ") !== b.join(" ")) changed.push({ hand: h, saidBefore: a, saidNow: b });
      }
      const counts = {
        seed,
        sirensDueFromHands: due,
        hands: n.hands,
        sirensStarted: n.sirens.map((s) => ({ dueTick: s.dueTick, startTick: s.startTick, second: Number(sec(s.startTick)), hand: s.hand, phase: s.phase, waitedSeconds: Number(sec(s.startTick - s.dueTick)), quietSeconds: s.quietEndTick === null ? null : Number(sec(s.quietEndTick - s.startTick)), d1m15Said: s.saidTick !== null, setOff: s.setOff, held: s.held.length })),
        d1m15Said: n.sirens.filter((s) => s.saidTick !== null).length,
        linesHeldBack: held.length,
        longestHoldSeconds: Number(sec(longest)),
        cars: rows.filter((e) => e.id === SOUND.streetCar && e.action === "play").length,
        horns: rows.filter((e) => e.id === SOUND.streetHorn).length,
        oldChain: before.chain,
        newChain: n.chain,
        oldLastTick: before.lastTick,
        newLastTick: n.lastTick,
        oldHands: before.hands,
        linesBefore: before.lines.length,
        linesNow: n.lines.length,
        changed,
      };
      out[seed] = counts;
      console.log(
        `MEASURED THE COUNTS, seed ${seed}: sirens due ${due.length} (from hands ${due.join(", ")}; the night has ${n.hands} hands); started ${n.sirens.length}${n.sirens.map((s) => ` [hand ${s.hand} (${s.phase}), second ${sec(s.startTick)}, ${sec(s.startTick - s.dueTick)} s after it was due]`).join("")}; ` +
          `D1.m15 said to ${counts.d1m15Said}; lines held back ${held.length}, the longest ${sec(longest)} s; cars ${counts.cars}; horns ${counts.horns}; ` +
          `chain before ${before.chain.slice(0, 16)}… (${before.hands} hands, last tick ${before.lastTick}, ${before.lines.length} lines), now ${n.chain.slice(0, 16)}… (${n.hands} hands, last tick ${n.lastTick}, ${n.lines.length} lines); hands whose lines changed: ${changed.length}`,
      );
      for (const c of changed) console.log(`  seed ${seed}, hand ${c.hand}: said before [${c.saidBefore.join(" ")}] said now [${c.saidNow.join(" ")}]`);
      // The night with a siren is not the night without one where a siren started; where none started it is the same.
      if (n.sirens.length === 0) expect(n.chain).toBe(before.chain);
    }
    mkdirSync("out/work", { recursive: true });
    writeFileSync("out/work/street.nights.json", JSON.stringify(out, null, 1));
  });
});
