// VINCE'S BLOCK BY A REAL HAND (the lead's B9201, Dec 16, 2026: "Prove the directly attempted input route (no
// arbitrary world writes)").
//
// The night is night.later, seed 1987, played by hands: the hands' own scripted source with the right wrist led by
// this file from stop to stop, the way tests/shop.touch-again.test.ts leads it to Donnie's crown. Here the place is
// the crown of VINCE's head as drawn (world.men.Vince.headDrawn), read anew before each landing. Nothing of the
// world is written: the shop hears each landing itself (src/shop/hears.ts, touchesHeard) and gives it to its
// engine. Three landings bring him to his last step (hands.hair.vince three times: nothing to take from a bare
// hand, so he dodges); every landing after that is a reach he dodges.
//
// THE WAY HOME (the lead's B11882, Dec 18, 2026). A landing is one touch only if the hand leaves him clear. The clear
// place of a landing used to be read once, at its first tick; while the hand waited there his head could turn, and
// the straight way home from that place then passed through his hair: a second real touch of the same hand
// (MEASURED Dec 18, 2026, 2:07 PM MT: the landings from 1510 and 2250, touched again 299 and 300 ticks after their
// first touch; each touch had its own row and its own palm). So:
//   - `land(off)` keeps the waiting hand over his head AS IT IS DRAWN ON EACH TICK, and goes home from the place it
//     has on its last tick there. One landing, one touch: the first test.
//   - `land(off, true)` waits and goes home the old way, at and from the place read at the first tick. Where that
//     way crosses his hair it is a second attempt, and the second test reads it as one: its own row, its own palm,
//     and the same act when it comes inside talk.betweenCausesSeconds of the attempt before.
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
/** `to`: a place; null, the hand's own rest; a function, a place read anew on every tick the hand goes to it or waits at it. */
interface Stop { to: Vec3 | null | (() => Vec3); ticks: number; hold: number }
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
  /** Every touch of his hair the shop heard in this landing: the tick it was read on, and whether he was dodging before that step. */
  touches: { tick: number; dodging: boolean }[];
  /** Every palm asked for in this landing, in order (`Palm`, below). */
  palms: Palm[];
  lines: string[];
  sounds: string[];
}
/** One palm of his: the tick it was asked for, the tick it began, its largest share (read to the night's last step). */
interface Palm { cue: number; since: number | null; top: number }

const nightLed = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let path: { from: number; stops: Stop[]; read: (Vec3 | undefined)[] } | null = null;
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
        for (const [i, stop] of path.stops.entries()) {
          if (k < 0) break;
          // A place that is read anew: on each tick of its own stop; after that, as it was last read.
          const to = typeof stop.to === "function" ? (k < stop.ticks + stop.hold ? (path.read[i] = stop.to()) : path.read[i]!) : stop.to ?? rest;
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
  /** Every palm of the night in order, each read on every step it stands. */
  const palms: Palm[] = [];
  const step = (): void => {
    night.engine.step(1);
    const g = world.men.Vince.gesture;
    if (g?.id === DODGE_GESTURE) {
      if (palms.at(-1)?.cue !== g.cue) palms.push({ cue: g.cue, since: null, top: 0 });
      const p = palms.at(-1)!;
      if (g.since != null) p.since ??= g.since;
      const pose = linePoseAt(world, "Vince", world.tick, K);
      if (pose?.id === DODGE_GESTURE && pose.R.share > 0) p.top = Math.max(p.top, pose.R.share);
    }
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
  /**
   * One landing on his crown: 40 ticks there, 40 on it, 10 ticks clear of him, `off` ticks clear, then the hand's own
   * rest. The clear place is over his head as it is drawn on each tick, so the hand is clear of him wherever he
   * turns and starts home from there. `oldWayHome`: the clear place is the one read at the first tick, to the end.
   */
  const land = (off: number, oldWayHome = false): Landing => {
    const clearAtFirst = overVince(world, CLEAR_PAST_TOP_M);
    const stops: Stop[] = [
      { to: overVince(world, CROWN_PAST_TOP_M), ticks: 40, hold: 40 },
      { to: oldWayHome ? clearAtFirst : () => overVince(world, CLEAR_PAST_TOP_M), ticks: 10, hold: off },
      { to: null, ticks: 40, hold: 0 },
    ];
    path = { from: n, stops, read: [] };
    const got: Landing = { from: world.tick, heard: [], said: [], rows: [], dodgingBefore: world.shop.vinceDodging, palm: null, lines: [], sounds: [], touches: [], palms: [] };
    const heardBefore = night.set.shop.heardByHands().length;
    const soundsBefore = night.set.shop.engine().sounds.length;
    const total = stops.reduce((a, s) => a + s.ticks + s.hold, 0);
    for (let i = 0; i < total; i++) {
      const before = night.set.shop.dispatchedEvents().length;
      const heardWas = night.set.shop.heardByHands().length, dodgingWas = world.shop.vinceDodging;
      step();
      for (const h of night.set.shop.heardByHands().slice(heardWas)) if (h.by === "touch" && h.what === "hair_ruffle.Vince") got.touches.push({ tick: world.tick, dodging: dodgingWas });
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
    got.palms = palms.filter((p) => p.cue > got.from);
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
    // One touch a landing, the three before he dodged too: the hand goes home clear of him.
    for (const l of [...first, ...after]) expect(l.touches.length, `touches of the landing from ${l.from}`).toBe(1);
    // One row for one attempt: every landing is its own attempt, more than talk.betweenCausesSeconds after the last.
    const fresh = after.filter((l) => l.rows.length > 0);
    expect(fresh.length).toBe(more);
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

  it("the old way home through his hair is a second real touch: its own row and its own palm, begun as soon as the first's; a touch inside talk.betweenCausesSeconds of the last attempt is the same act and gives no row", () => {
    const led = nightLed(), beside = nightLed();
    led.night.engine.step(30);
    beside.night.engine.step(30);
    const all: Landing[] = [];
    for (let i = 0; i < 3; i++) {
      all.push(led.land(OFF, true));
      beside.land(OFF, true);
    }
    expect(led.world.shop.vinceDodging).toBe(true);
    const more = 4;
    for (let i = 0; i < more; i++) all.push(led.land(OFF, true));
    // The hand at rest for the length of the landings' wait: a palm of the last way home is read whole.
    led.rest(OFF);
    beside.rest(more * ticksOf(OFF) + OFF);
    const lockout = Math.round(config.talk.betweenCausesSeconds * clock.tickHz);
    // Every touch of the night in order. An attempt: a touch not inside the lockout of the attempt before it.
    let last = -Infinity;
    const seen: string[] = [];
    let secondBlocked = 0, bothBlocked = 0, sameAct = 0;
    for (const l of all) {
      const mine = l.touches.map((t) => {
        const attempt = t.tick - last >= lockout;
        if (attempt) last = t.tick;
        return { ...t, attempt };
      });
      seen.push(`from ${l.from}: touches ${mine.map((t) => `${t.tick}${t.attempt ? "" : " (same act)"}${t.dodging ? "" : " (landed)"}`).join(", ")}; rows ${l.rows.map((r) => r.tick).join(", ") || "none"}; palms asked/begun ${l.palms.map((p) => `${p.cue}/${p.since}`).join(", ") || "none"}`);
      // Never more than the touch on his crown and one on the way home, and that one after the whole wait clear of him.
      expect(mine.length, `touches of the landing from ${l.from}`).toBeLessThanOrEqual(2);
      if (mine.length === 2) expect(mine[1]!.tick - mine[0]!.tick, "the wait clear of him").toBeGreaterThan(OFF);
      // One row for each attempt he dodged, read on the step the shop heard it; none for a touch that is the same act.
      const dodged = mine.filter((t) => t.attempt && t.dodging);
      expect(l.rows).toEqual(dodged.map((t) => ({ tick: t.tick, event: "hands.hair.vince" })));
      // One palm for each row, in order: asked for after its own row, begun within 3 steps of his body of it, whole.
      expect(l.palms.length, `palms of the landing from ${l.from}`).toBe(dodged.length);
      dodged.forEach((t, i) => {
        const p = l.palms[i]!;
        expect(p.cue, "asked for after its own row").toBeGreaterThan(t.tick);
        expect(p.since, "begun").not.toBeNull();
        expect(p.since! - t.tick).toBeLessThanOrEqual(3 * K);
        expect(p.top).toBe(1);
      });
      // Nothing lands while he dodges: no event of the shop for the game, no sound of the shop.
      if (l.dodgingBefore) {
        expect(l.said).toEqual([]);
        expect(l.sounds).toEqual([]);
      }
      if (mine.length === 2 && mine[1]!.attempt && mine[1]!.dodging) secondBlocked++;
      if (dodged.length === 2) bothBlocked++;
      sameAct += mine.filter((t) => !t.attempt).length;
    }
    console.log(`MEASURED the old way home, night.later seed 1987, ${all.length} landings: ${seen.join(" | ")}. Second touches on the way home that he blocked: ${secondBlocked}; landings with both touches blocked: ${bothBlocked}; touches that were the same act: ${sameAct}`);
    // The path holds what it is here for: a second touch on the way home that he blocked, and a touch held by the lockout.
    expect(secondBlocked, "a second touch on the way home, blocked").toBeGreaterThan(0);
    expect(sameAct, "a touch inside the lockout").toBeGreaterThan(0);
    // The night beside it, its hand at rest after the three: the same talk, game, actions and sounds.
    expect(led.lines).toEqual(beside.lines);
    expect(led.game).toEqual(beside.game);
    expect(led.acts).toEqual(beside.acts);
    expect(led.rang).toEqual(beside.rang);
  });
});
