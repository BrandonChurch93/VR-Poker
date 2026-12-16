// THE ACTS OF SAL'S LINES THAT ARE NO ACTION OF THE TABLE (the register's rows sal.act.*; the lead's B8028,
// Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so: his body file holds a performance for the act of 34 of his lines (he points at the line on the
// felt, he stares back, he wipes his eyes...). Six of those lines started an action of the table (a laugh, a
// lean in, a puff, a lean back) that played the act; for the others no code started anything and he sat as he
// was through the line. Now: each line of ACT_LINES starts an action of its own, "act <line>", when he begins
// to say it and is free; it is as long as the act's performance and plays it whole.
//
// The rows read ticks, steps and names only; seconds are printed, never asserted against a wall clock.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { readAct } from "../src/scenes/men/acts.tool";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { ACT_OF_LINE, performanceAt, playedFor } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { SAL_FLAGS } from "../src/scenes/sal/parts";
import { ACTIONS, ACT_LINES, actActionOf } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const STEP_HZ = (seconds as unknown as { stepHz: number }).stepHz;
const STEPS = (seconds as unknown as { steps: Record<string, number> }).steps;
const LINES = JSON.parse(readFileSync(join(__dirname, "..", "script", "lines.json"), "utf8")) as { id: string; speaker: string; kind: string; detail: string | null }[];
const clipOf = (line: string): string => `sal.act.${line}.1`;

describe("the acts of Sal's lines that are no action of the table", () => {
  it("names lines of Sal's that the script gives something to do, each with a performance in his file and an action of its own as long as it", () => {
    expect(new Set(ACT_LINES).size).toBe(ACT_LINES.length);
    expect(ACT_LINES.length).toBeGreaterThan(0);
    const names = new Set(Object.keys(STEPS));
    for (const line of ACT_LINES) {
      const row = LINES.find((l) => l.id === line);
      expect(row?.speaker, line).toBe("Sal");
      expect(row?.detail, line).toBeTruthy();
      expect(STEPS[clipOf(line)], line).toBeGreaterThan(0);
      const action = actActionOf(line), def = ACTIONS[action]!;
      expect(def, action).toBeDefined();
      expect(def.kind, action).toBe("react");
      expect(def.variants, action).toBe(1);
      expect(def.seconds([]), action).toBeCloseTo(STEPS[clipOf(line)]! / STEP_HZ, 5);
      expect(def.seconds([], { unit: "sal", variant: 0 }), action).toBeCloseTo(STEPS[clipOf(line)]! / STEP_HZ, 5);
      // The line starts it (parts.ts, ACTS; played.ts, ACT_OF_LINE) and the action plays the act's own performance.
      expect(SAL_FLAGS.acts[line]?.action, line).toBe(action);
      expect(ACT_OF_LINE[line], line).toBe(action);
      expect(playedFor(action, 0, names)).toMatchObject({ kind: "PLAYS", name: clipOf(line) });
    }
    // The acts that are an action of the table stay as they were.
    const table = Object.entries(ACT_OF_LINE).filter(([line]) => !ACT_LINES.includes(line));
    expect(table.map(([line, action]) => `${line} ${action}`).sort()).toEqual(["C9.03 lean in", "D2.10 laugh", "D2.34 lean in", "D2.38 laugh", "E8.06 puff his cigar", "H1.04 lean back"]);
    console.log(`MEASURED: ${ACT_LINES.length} lines start an act of their own (${ACT_LINES.join(", ")}); ${table.length} start an action of the table.`);
  });

  it("is begun in the night's first minute with the line \"See the line on the felt?\" (E2.01), on the puppet step he begins it, and drawn whole", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const names = new Set(Object.keys(STEPS));
    const action = actActionOf("E2.01");
    let since = -1, until = -1, lineSince = -1, drawn = 0;
    for (let n = 0; n < 6000 && (until < 0 || world.tick < until); n += 1) {
      night.engine.step(1);
      const s = world.men.Sal!;
      if (since < 0 && s.action === action) { since = s.actionSince; until = s.actionUntil; lineSince = s.lineSince; expect(s.lineId).toBe("E2.01"); expect(s.busyUntil).toBeNull(); }
      if (since >= 0 && world.tick < until) {
        expect(s.action).toBe(action);
        expect(performanceAt(s, world.tick, k, names)).toMatchObject({ name: clipOf("E2.01"), as: "PLAYS", step: Math.floor((world.tick - since) / k) });
        drawn += 1;
      }
    }
    expect(since).toBeGreaterThan(0);
    expect(since - lineSince).toBeGreaterThanOrEqual(0);
    expect(since - lineSince).toBeLessThanOrEqual(k);
    expect(since % k).toBe(0);
    expect(until - since).toBe(STEPS[clipOf("E2.01")]! * k);
    expect(drawn).toBe(until - since);
    console.log(`MEASURED (night.first, seed 1987, a made-up player): the line E2.01 from tick ${lineSince}; "${action}" from tick ${since} to ${until}, ${until - since} ticks (${((until - since) / clockNumbers(config).tickHz).toFixed(2)} s).`);
  }, 120_000);

  it("is drawn by the built man of the rough tier for every line of the list, his hands empty and his cards in his hand, with no hand under the table's top", async () => {
    await readTheList();
    const seated = await seatThree("rough", false);
    try {
      let reads = 0, deepest = Infinity;
      for (const [preset, at] of [["night.first", 60], ["hand.before-draw", 40]] as const) {
        for (const line of ACT_LINES) {
          const r = readAct(seated, line, preset, 1987, at);
          const where = `${line} in ${preset}`;
          expect(r.said, where).toBe(true);
          expect(r.startsAfter, where).toBeGreaterThanOrEqual(0);
          expect(r.startsAfter, where).toBeLessThanOrEqual(k);
          expect(r.cutBy, where).toBeNull();
          expect(r.ticks, where).toBe(STEPS[clipOf(line)]! * k);
          // The tick it starts on and its last are read too: every tick but the last is drawn as the act.
          expect(r.drawn, where).toBeGreaterThanOrEqual(r.ticks - 1);
          expect(r.underL + r.underR, where).toBe(0);
          reads += r.reads;
          deepest = Math.min(deepest, r.deepestMm);
        }
      }
      console.log(`MEASURED (rough, seed 1987): ${ACT_LINES.length} acts in 2 settings, ${reads} ticks drawn, 0 with a hand under the top; the lowest point of a hand ${deepest.toFixed(1)} mm over it.`);
    } finally {
      seated.leave();
    }
  }, 600_000);
});
