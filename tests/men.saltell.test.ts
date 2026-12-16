// SAL'S TELL IN HIS BODY (the register's row sal.action.his-tell; the lead's B8028, Dec 15, 2026: "the next
// unbuilt thing by npm run parts").
//
// What was so: the kit's word is "He puffs faster when he is bluffing". The game put the word sal_puffs_faster
// on his slice while he bluffed, his puffs came sooner and oftener, and his face took the tell's mix; the puff
// itself was the same slow one, and the body file's performance of the tell (four quick puffs, his shoulders up
// with each) was started by no code. Now: a puff he begins while the word shows plays that performance
// (src/scenes/sal/built/played.ts, rule 3b), and his face and the ember are told its four beats.
//
// The rows read ticks, steps and names only; seconds are printed, never asserted against a wall clock.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { readTell, sayTell } from "../src/scenes/men/tell.tool";
import { builtPuffAt, puffTold } from "../src/scenes/sal/built/man";
import { performanceAt, playedFor, TELL_ACTION, TELL_PERFORMANCE, TELL_WORD, tellFor, tellShowedAt } from "../src/scenes/sal/built/played";
import puff from "../src/scenes/sal/built/puff.json";
import seconds from "../src/scenes/sal/built/seconds.json";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const STEPS = (seconds as unknown as { steps: Record<string, number> }).steps;
const NAMES = new Set(Object.keys(STEPS));
const KNOTS = (puff as unknown as { performances: Record<string, { steps: number; knots: number[][] }> }).performances;

/** His slice of a fresh room, puffing from `since` to `until`. */
const puffing = (since: number, until: number, more: Partial<ManState> = {}): ManState => {
  const world = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [] as never }).engine.world as World;
  return { ...world.men.Sal, action: TELL_ACTION, variant: 1, actionSince: since, actionUntil: until, lineId: null, lastLineId: null, ...more };
};

describe("Sal's tell in his body: he puffs faster when he is bluffing", () => {
  it("knows from his slice alone whether the word showed on a tick: showing now, or in the showing before this one", () => {
    expect(tellShowedAt({ tellSince: {}, tellUntil: {} }, 100)).toBe(false);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, 100)).toBe(true);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, 80)).toBe(true);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, 76)).toBe(false);
    // Taken off at 140: it showed from 80 to 139.
    expect(tellShowedAt({ tellSince: {}, tellUntil: { [TELL_WORD]: { since: 80, until: 140 } } }, 100)).toBe(true);
    expect(tellShowedAt({ tellSince: {}, tellUntil: { [TELL_WORD]: { since: 80, until: 140 } } }, 140)).toBe(false);
    expect(tellShowedAt({ tellSince: {}, tellUntil: { [TELL_WORD]: { since: 80, until: 140 } } }, 76)).toBe(false);
    // Another man's word, a slice with no fields, a tick that is no number: no.
    expect(tellShowedAt({ tellSince: { vince_toothpick_stops: 0 }, tellUntil: {} }, 100)).toBe(false);
    expect(tellShowedAt(null, 100)).toBe(false);
    expect(tellShowedAt({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, Number.NaN)).toBe(false);
    // Only his puff, and only where the file holds the performance.
    expect(tellFor({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, TELL_ACTION, 100, NAMES)).toBe(TELL_PERFORMANCE);
    expect(tellFor({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, "sip", 100, NAMES)).toBeNull();
    expect(tellFor({ tellSince: { [TELL_WORD]: 80 }, tellUntil: {} }, TELL_ACTION, 100, new Set<string>())).toBeNull();
  });

  it("plays the tell's own performance through a puff begun while the word showed, to its end even where the word is taken off part way, and the puff's own otherwise", () => {
    expect(STEPS[TELL_PERFORMANCE]).toBeGreaterThan(0);
    const own = playedFor(TELL_ACTION, 1, NAMES).name;
    expect(own).not.toBe(TELL_PERFORMANCE);
    const told = puffing(200, 416, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {} });
    const off = puffing(200, 416, { tells: [], tellSince: {}, tellUntil: { [TELL_WORD]: { since: 120, until: 260 } } });
    const before = puffing(200, 416, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 260 }, tellUntil: {} });
    const none = puffing(200, 416);
    for (let tick = 200; tick < 416; tick++) {
      const step = Math.floor((tick - 200) / k);
      expect(performanceAt(told, tick, k, NAMES), `tick ${tick}`).toEqual({ name: TELL_PERFORMANCE, step, as: "PLAYS" });
      // Taken off at 260, inside the puff: he finishes the one he began.
      expect(performanceAt(off, tick, k, NAMES), `tick ${tick}, taken off`).toEqual({ name: TELL_PERFORMANCE, step, as: "PLAYS" });
      // Put on at 260, inside the puff: the slow one he began goes on.
      expect(performanceAt(before, tick, k, NAMES).name, `tick ${tick}, put on later`).toBe(own);
      expect(performanceAt(none, tick, k, NAMES).name, `tick ${tick}, no word`).toBe(own);
    }
    // The line whose act is a puff (E8.06, "he puffs") keeps the act's own performance, the word showing or not.
    const withLine = puffing(200, 328, { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {}, lineId: "E8.06", lineSince: 200, lastLineId: "E8.06" });
    expect(performanceAt(withLine, 240, k, NAMES).name).toBe("sal.act.E8.06.1");
    // No other action of his is touched by the word.
    const sip = puffing(200, 416, { action: "sip", variant: 0, tells: [TELL_WORD], tellSince: { [TELL_WORD]: 120 }, tellUntil: {} });
    expect(performanceAt(sip, 240, k, NAMES).name).toBe(playedFor("sip", 0, NAMES).name);
  });

  it("tells his face and the ember four quick puffs, and not the stand-in's one long draw laid over them", () => {
    const row = KNOTS[TELL_PERFORMANCE]!;
    expect(row).toBeDefined();
    expect(row.steps).toBe(STEPS[TELL_PERFORMANCE]);
    const full = row.knots.filter(([, v]) => v === 1).map(([s]) => s!);
    const none = row.knots.filter(([, v]) => v === 0).map(([s]) => s!);
    expect(full).toHaveLength(4);
    // A full draw, then none, four times.
    expect(row.knots.map(([, v]) => v)).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0]);
    // Quicker: from one full draw to the next in the tell is less than from the slow puff's draw to its end.
    const gaps = full.slice(1).map((s, i) => s - full[i]!);
    const slow = KNOTS["sal.action.idle-at-the-table.1"]!;
    const slowDraw = slow.knots.filter(([, v]) => v === 1).map(([s]) => s!);
    expect(Math.max(...gaps)).toBeLessThan(slowDraw[slowDraw.length - 1]! - slowDraw[0]!);
    for (const s of full) {
      expect(builtPuffAt({ name: TELL_PERFORMANCE, step: s, as: "PLAYS" })).toBe(1);
      expect(puffTold(0, { name: TELL_PERFORMANCE, step: s, as: "PLAYS" })).toBe(1);
    }
    for (const s of none) {
      // The stand-in says a full draw here (1); between the tell's quick puffs his face is told none.
      expect(puffTold(1, { name: TELL_PERFORMANCE, step: s, as: "PLAYS" }), `step ${s}`).toBe(0);
    }
    // Every other performance is told as before: the more of the two.
    expect(puffTold(0.7, { name: "sal.action.idle-at-the-table.1", step: 0, as: "PLAYS" })).toBe(0.7);
    expect(puffTold(0.2, { name: "sal.action.idle-at-the-table.1", step: 8, as: "PLAYS" })).toBe(1);
    expect(puffTold(0.6, { name: "sal.action.sip.1", step: 3, as: "PLAYS" })).toBe(0.6);
    expect(puffTold(0.6, { name: TELL_PERFORMANCE, step: 4, as: "HOLD" })).toBe(0.6);
    console.log(`MEASURED: the tell's four draws at steps ${full.join(", ")} of ${row.steps} (${gaps.join(", ")} steps apart, ${(gaps[0]! / config.clock.puppetStepHz).toFixed(2)} s); the slow puff holds one draw from step ${slowDraw[0]} to ${slowDraw[slowDraw.length - 1]}.`);
  });

  it("is drawn in a whole night: every puff begun while he bluffs is the quick one, his shoulders rise oftener in it, no hand goes under the top and no wrist jumps", async () => {
    await readTheList();
    const seated = await seatThree("rough");
    const read = readTell(seated, "night.first", 1987);
    seated.leave();
    for (const line of sayTell(read)) console.log(`MEASURED ${line}`);
    expect(read.shows).toBeGreaterThan(0);
    expect(read.puffsTold.length).toBeGreaterThan(0);
    expect(read.puffsTold.length).toBeLessThan(read.puffs);
    let whole = 0;
    for (const p of read.puffsTold) {
      const at = `puff from tick ${p.since}`;
      expect(p.rule.ticks, at).toBeGreaterThan(0);
      expect(p.rule.tell, at).toBe(p.rule.ticks);
      expect(p.bare.tell, at).toBe(0);
      expect(p.rule.under, at).toBe(0);
      expect(p.rule.wristMm, at).toBeLessThanOrEqual(BAR_MM);
      // A puff drawn through the tell's last beat (30 puppet steps): his shoulders went up oftener than in the slow one.
      if (p.rule.ticks >= 30 * k) {
        whole++;
        expect(p.rule.rises, at).toBeGreaterThanOrEqual(3);
        expect(p.rule.rises, at).toBeGreaterThan(p.bare.rises);
      }
    }
    expect(whole).toBeGreaterThan(0);
  }, 600_000);
});
