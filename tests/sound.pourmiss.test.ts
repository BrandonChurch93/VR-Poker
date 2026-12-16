// A POUR THAT MISSES EVERY GLASS (the table's src/scenes/table/pour.ts: the drink lands wet, `data.wetTick`, `wetOn`;
// the sound's stepPour, src/sound/things.ts; the lead's B8246, Dec 15, 2026: "Continue the ... miss-pour ... tests").
//
// WHAT IS ASKED: a whole night of the game with a made-up hand (the table's own hold and carry). The whiskey bottle is
// tipped where no glass stands under its mouth. The table says the drink lands wet on a ground on ticks of the pour,
// no glass gains a drop, and the sound writes what it writes for any pour from the hand: one looped pour.stream from
// the first tick drink leaves the bottle, its stop POUR.holdSeconds after the last, and one pour.end; and none of
// pour.glug, pour.overflow, pour.short, glass.*: a pour that misses is not given the sound of a glass filling.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds. The list (sound/sounds.json) has no sound of drink
// landing on felt, wood or floor: that landing is silent, reported as a gap and not filled with another sound.
// Asserted by ticks; MEASURED in Node. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { carry, hold } from "../src/scenes/table";
import { POUR, POUR_KEY } from "../src/sound/things";

const hz = config.clock.tickHz;
const HOLD_TICKS = Math.round(POUR.holdSeconds * hz);
const lean = (a: number): [number, number, number, number] => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
const AT: [number, number, number] = [0.2, 1.05, 0.45];

describe("a pour that misses every glass", () => {
  it("the whiskey tipped over no glass: the drink lands wet, no glass gains, and the sound is the stream and its end alone", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    for (let t = 0; t < 300; t++) night.engine.step(1);
    const world = (): World => night.engine.world;
    const bottle = world().things.list.find((t) => t.kind === "whiskey_bottle" && t.where !== "away") as Thing;
    expect(bottle, "the night's whiskey bottle").toBeDefined();
    expect(hold(world().things, bottle.id, "right", { p: AT, q: lean(0) })).toBe(true);
    const glasses = world().things.list.filter((t) => t.kind === "glass");
    const before = glasses.map((g) => Number(g.data.fill ?? 0));
    const from = world().sound.events.length;
    const ran: number[] = [];
    const wet: number[] = [];
    const grounds = new Set<string>();
    for (let t = 0; t < 900; t++) {
      const a = t < 60 ? 0 : t < 300 ? ((t - 60) / 240) * 2.4 : t < 420 ? 2.4 : Math.max(0, 2.4 - ((t - 420) / 60) * 2.4);
      carry(world().things, bottle.id, "right", { p: AT, q: lean(a) });
      const tick = world().tick;
      night.engine.step(1);
      if (world().things.happened.some((r) => r.what === "spill" && r.id === bottle.id) || bottle.data.pourTick === tick) ran.push(tick);
      if (bottle.data.wetTick === tick) {
        wet.push(tick);
        grounds.add(String(bottle.data.wetOn));
      }
    }
    const rows = world().sound.events.slice(from).filter((e) => /^(pour|glass|liquid)\./.test(e.id));
    console.log(`MEASURED night.later seed 1987: drink left the bottle on ${ran.length} ticks (${ran[0]} to ${ran.at(-1)}), landed wet on ${wet.length} ticks (${wet[0]} to ${wet.at(-1)}) on ${[...grounds].join(", ")}; sound rows: ${rows.map((e) => `${e.tick} ${e.action} ${e.id}`).join("; ")}`);
    expect(ran.length).toBeGreaterThan(5);
    // The drink lands wet somewhere, and only after it began to leave the bottle; no glass gained a drop.
    expect(wet.length).toBeGreaterThan(0);
    expect(wet[0]!).toBeGreaterThanOrEqual(ran[0]!);
    expect(glasses.map((g) => Number(g.data.fill ?? 0))).toEqual(before);
    const stop = ran.at(-1)! + HOLD_TICKS;
    expect(rows.map((e) => `${e.tick} ${e.action} ${e.id}`)).toEqual([`${ran[0]} play pour.stream`, `${stop} stop pour.stream`, `${stop} play pour.end`]);
    expect(rows[0]!.key).toBe(POUR_KEY);
    expect(rows[0]!.source).toBe(`thing:${bottle.id}`);
    // The stream is sounding on every tick the drink lands wet.
    expect(wet.every((t) => t >= ran[0]! && t <= stop)).toBe(true);
  });
});
