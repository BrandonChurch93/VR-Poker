// VINCE'S BLOCK BY A REAL HAND (the lead's B9201, Dec 16, 2026: "Prove the directly attempted input route (no
// arbitrary world writes)").
//
// The night is night.later, seed 1987, played by hands: the hands' own scripted source with the right wrist led by
// this file from stop to stop, the way tests/shop.touch-again.test.ts leads it to Donnie's crown. Here the place is
// the crown of VINCE's head as drawn (world.men.Vince.headDrawn), read anew before each landing. Nothing of the
// world is written: the shop hears each landing itself (src/shop/hears.ts, touchesHeard) and gives it to its
// engine. Three landings bring him to his last step (hands.hair.vince three times: nothing to take from a bare
// hand, so he dodges); every landing after that is a reach he dodges.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { DODGE_GESTURE } from "../src/scenes/men/dodge";
import { linePoseAt } from "../src/scenes/men/lineplay";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
interface Stop { to: Vec3 | null; ticks: number; hold: number }
const rot = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
/** The rows' own places: metres past the top of Vince's head as drawn, along the head's own up. */
const CROWN_PAST_TOP_M = 0.02;
const CLEAR_PAST_TOP_M = 0.15;
const overVince = (world: World, past: number): Vec3 => {
  const h = world.men.Vince.headDrawn;
  expect(h, "world.men.Vince.headDrawn").toBeDefined();
  const r = rot(h!.q, [0, h!.halfM[1] + past, 0]);
  return [h!.p[0] + r[0], h!.p[1] + r[1], h!.p[2] + r[2]];
};
const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

interface Landing {
  /** The night's tick the wrist began to come. */
  from: number;
  heard: string[];
  /** The shop's events of a hand that the game was given. */
  said: string[];
  rows: { tick: number; event: string }[];
  dodgingBefore: boolean;
  /** The palm: the tick it began, the ticks its hand was drawn off its place, its largest share. */
  palm: { since: number | null; drawn: number; top: number } | null;
  lines: string[];
  sounds: string[];
}

const nightLed = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let path: { from: number; stops: Stop[] } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (path) {
        let k = n - path.from;
        const hand = inputs.hands.right;
        const rest = [...hand.wrist.p] as Vec3;
        let was = rest;
        for (const stop of path.stops) {
          const to = stop.to ?? rest;
          if (k < 0) break;
          if (k < stop.ticks + stop.hold) {
            hand.wrist = { p: k < stop.ticks ? lerp(was, to, (k + 1) / stop.ticks) : to, q: hand.wrist.q };
            break;
          }
          k -= stop.ticks + stop.hold;
          was = to;
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  /** What the whole night told, tick by tick: for the night beside it. */
  const lines: string[] = [], game: string[] = [], acts: string[] = [], rang: string[] = [];
  let actWas = -1, rangFrom = 0;
  const step = (): void => {
    night.engine.step(1);
    for (const l of world.talk.started) lines.push(`${world.tick} ${l.speaker} ${l.lineId}`);
    for (const e of world.game.happenings) game.push(`${world.tick} ${JSON.stringify(e)}`);
    for (const s of night.set.shop.engine().sounds.slice(rangFrom)) rang.push(`${s.tick} ${s.id} ${s.source ?? ""}`);
    rangFrom = night.set.shop.engine().sounds.length;
    const v = world.men.Vince;
    if (v.actionSince !== actWas) {
      actWas = v.actionSince;
      acts.push(`${v.actionSince} ${v.action} ${JSON.stringify(v.args)}`);
    }
  };
  /** The wrist left at the hand's own rest for these ticks. */
  const rest = (ticks: number): void => {
    path = null;
    const from = world.tick;
    for (let i = 0; i < ticks; i++) {
      step();
      expect(world.shop.vinceDodged).toBeUndefined();
      // No palm is begun while the hand rests (one begun by the landing before may still be finishing).
      const g = world.men.Vince.gesture;
      if (g?.id === DODGE_GESTURE) expect(g.cue).toBeLessThanOrEqual(from);
    }
  };
  /** One landing on his crown: 40 ticks there, 40 on it, 10 ticks clear of him, `off` ticks clear, then the hand's own rest. */
  const land = (off: number): Landing => {
    const stops: Stop[] = [
      { to: overVince(world, CROWN_PAST_TOP_M), ticks: 40, hold: 40 },
      { to: overVince(world, CLEAR_PAST_TOP_M), ticks: 10, hold: off },
      { to: null, ticks: 40, hold: 0 },
    ];
    path = { from: n, stops };
    const got: Landing = { from: world.tick, heard: [], said: [], rows: [], dodgingBefore: world.shop.vinceDodging, palm: null, lines: [], sounds: [] };
    const heardBefore = night.set.shop.heardByHands().length;
    const soundsBefore = night.set.shop.engine().sounds.length;
    const total = stops.reduce((a, s) => a + s.ticks + s.hold, 0);
    for (let i = 0; i < total; i++) {
      const before = night.set.shop.dispatchedEvents().length;
      step();
      for (const e of night.set.shop.dispatchedEvents().slice(before)) if (e.event.startsWith("hands.") || e.event.startsWith("temper.")) got.said.push(e.event);
      if (world.shop.vinceDodged) got.rows.push({ tick: world.tick, event: world.shop.vinceDodged.event });
      for (const l of world.talk.started) if (l.speaker === "Vince") got.lines.push(l.lineId);
      const g = world.men.Vince.gesture;
      if (g?.id === DODGE_GESTURE) {
        got.palm ??= { since: null, drawn: 0, top: 0 };
        if (g.since != null) got.palm.since = g.since;
        const pose = linePoseAt(world, "Vince", world.tick, K);
        if (pose?.id === DODGE_GESTURE && pose.R.share > 0) {
          got.palm.drawn++;
          got.palm.top = Math.max(got.palm.top, pose.R.share);
        }
      }
    }
    got.heard = night.set.shop.heardByHands().slice(heardBefore).filter((h) => h.by === "touch").map((h) => h.what);
    got.sounds = night.set.shop.engine().sounds.slice(soundsBefore).map((s) => `${s.id}@${s.source ?? ""}`);
    return got;
  };
  return { night, world, land, rest, lines, game, acts, rang };
};
/** The ticks of one landing: 40 there, 40 on him, 10 clear, `off` clear of him, 40 home. */
const ticksOf = (off: number): number => 40 + 40 + 10 + off + 40;

describe("a real hand on Vince's crown while he dodges", () => {
  /** Ticks the hand stays clear of him after a landing: more than his own stroke at his hair (H1.14, 46 steps of his body) and the temper's 1.5 s. */
  const OFF = 240;
  it("three landings bring him to his last step; each landing after that is blocked by his open palm once, lands nothing, sounds nothing and starts no line", () => {
    const led = nightLed(), beside = nightLed();
    led.night.engine.step(30);
    beside.night.engine.step(30);
    const first: Landing[] = [];
    for (let i = 0; i < 3; i++) {
      first.push(led.land(OFF));
      beside.land(OFF);
    }
    // By the hand alone: the shop heard each landing and the game was given each, until he began to dodge.
    for (const l of first) expect(l.said).toContain("hands.hair.vince");
    expect(first.map((l) => l.dodgingBefore)).toEqual([false, false, false]);
    expect(led.world.shop.vinceDodging).toBe(true);
    // The night beside it does the same three and then leaves its hand at rest: dodging by itself moves nothing.
    const more = 4;
    const after: Landing[] = [];
    for (let i = 0; i < more; i++) after.push(led.land(OFF));
    beside.rest(more * ticksOf(OFF));
    for (const l of after) console.log(`MEASURED landing from tick ${l.from}: ${JSON.stringify(l)}`);
    for (const l of after) {
      expect(l.dodgingBefore).toBe(true);
      expect(l.heard, "the shop heard the hand").toEqual(["hair_ruffle.Vince"]);
      // Nothing lands: no event of the shop for the game, and no sound of the shop at all.
      expect(l.said).toEqual([]);
      expect(l.sounds).toEqual([]);
    }
    // One row for one attempt. (The first of the four comes inside talk.betweenCausesSeconds of the hand's way
    // home through his head after the third landing, which he dodged and blocked: the temper counts it the same act.)
    const fresh = after.filter((l) => l.rows.length > 0);
    expect(fresh.length).toBeGreaterThanOrEqual(3);
    for (const l of fresh) {
      expect(l.rows).toEqual([{ tick: l.rows[0]!.tick, event: "hands.hair.vince" }]);
      expect(l.palm, "his palm").not.toBeNull();
      expect(l.palm!.since).not.toBeNull();
      // It began within 3 steps of his body of the row.
      expect(l.palm!.since! - l.rows[0]!.tick).toBeLessThanOrEqual(3 * K);
      expect(l.palm!.top).toBe(1);
    }
    // The talk, the game and his own actions are what they are in the night whose hand stayed at rest.
    expect(led.lines).toEqual(beside.lines);
    expect(led.game).toEqual(beside.game);
    expect(led.acts).toEqual(beside.acts);
    expect(led.rang).toEqual(beside.rang);
  });
});
