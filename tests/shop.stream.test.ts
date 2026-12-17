// THE AIMED STREAM OF THE HAIRSPRAY AND THE EXTINGUISHER (the lead's B8380 and B8388, Dec 16, 2026:
// "use a finite aimed stream starting at the visible nozzle and pointing along its real modeled axis from its
// current grip rotation, against drawn heads in the stream, first in range only ... strict away, near miss, out of
// range, wrong side, trigger and no-aim cases, actual marks, sound and no duplicate use"; "Show actual miss before
// and successful actual aim after, not changing who is hit by widening or extending the stream to cover a wrong
// direction. Include release and re-press").
//
// 1 to 3: THE RULE ALONE (src/shop/stream.ts) against the three heads as a real night draws them.
// 4 to 6: REAL HANDS in a real night, every system: the thing bought by the page's press, served, taken by the
// scripted take with closed fingers, the wrist then led to a place a seated arm reaches (no farther from its
// shoulder than REACH_M) and turned until the nozzle's own axis is on the man, the index finger closed, opened and
// closed again. Read: the shop's events, world.shop.marks, the night's sound rows. Asserted by ticks; no wall time.
// What the wrist's turn is for a person is the hands' unit's to say; it is printed here. A headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Thing, Vec3, World } from "../src/core/world";
import { qAxis, qConj, qMul, rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { shoulderOf } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { eyesOf } from "../src/scenes/table/layout";
import { secondsToTicks } from "../src/shop/catalog";
import { HEAD_REACH_M, manAt } from "../src/shop/hears";
import { HEAD_BALL_M, manInStream, nozzleOf, STREAM, streamRead } from "../src/shop/stream";
import { WORKING_END } from "../src/shop/things";

type Man = "Sal" | "Vince" | "Donnie";
type Kind = "hairspray" | "extinguisher";
const MEN: readonly Man[] = ["Sal", "Vince", "Donnie"];
const KINDS_OF_STREAM: readonly Kind[] = ["hairspray", "extinguisher"];
const SEED = 1987;
/** How far from its shoulder the wrist is led, metres: under the drawn arm's 0.56 m (the hands' own measure). */
const REACH_M = 0.5;
const ARM_M = 0.56;

const sub = (a: readonly number[], b: readonly number[]): Vec3 => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
const add = (a: readonly number[], b: readonly number[]): Vec3 => [a[0]! + b[0]!, a[1]! + b[1]!, a[2]! + b[2]!];
const mul = (a: readonly number[], k: number): Vec3 => [a[0]! * k, a[1]! * k, a[2]! * k];
const len = (a: readonly number[]): number => Math.hypot(a[0]!, a[1]!, a[2]!);
const unit = (a: readonly number[]): Vec3 => mul(a, 1 / len(a));
const dot = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const cross = (a: readonly number[], b: readonly number[]): Vec3 => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
const deg = (r: number): number => (r * 180) / Math.PI;
const rad = (d: number): number => (d * Math.PI) / 180;
const m3 = (v: readonly number[]): string => v.map((n) => n.toFixed(3)).join(" ");
/** The turn that takes the unit vector `a` to the unit vector `b` by the shortest way. */
const turnTo = (a: Vec3, b: Vec3): Quat => {
  const c = Math.min(1, Math.max(-1, dot(a, b)));
  if (c > 1 - 1e-12) return [0, 0, 0, 1];
  let axis = cross(a, b);
  if (len(axis) < 1e-9) axis = cross(a, Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
  return qAxis(unit(axis), Math.acos(c));
};
/** `v` turned by `d` degrees about the room's up. */
const yawed = (v: Vec3, d: number): Vec3 => rot(qAxis([0, 1, 0], rad(d)), v);

/** The nozzle of a kind in the thing's own axes, metres from its middle, and its own axis. */
const ownNozzle = (kind: Kind): { at: Vec3; toward: Vec3 } => {
  const size = KINDS[kind]!.size, end = WORKING_END[kind]!;
  return { at: [(end.at[0] * size[0]) / 2, (end.at[1] * size[1]) / 2, (end.at[2] * size[2]) / 2], toward: end.toward };
};
/** A thing of `kind` whose nozzle stands at `from` and points along `along`. */
const thingWith = (kind: Kind, from: Vec3, along: Vec3): Pick<Thing, "kind" | "p" | "q"> => {
  const own = ownNozzle(kind);
  const q = turnTo(unit(own.toward), unit(along));
  return { kind, p: sub(from, rot(q, own.at)), q } as Pick<Thing, "kind" | "p" | "q">;
};

const nightOf = () => {
  const night = startNight({ preset: "night.later", seed: SEED });
  return { night, world: night.engine.world as World };
};
/** A night stepped until every man sits at rest with a head as drawn. */
const restingWorld = (): World => {
  const { night, world } = nightOf();
  night.engine.step(30);
  for (let i = 0; i < 600 && !MEN.every((m) => world.men[m].action === "idle" && world.men[m].headDrawn); i++) night.engine.step(1);
  for (const m of MEN) expect(world.men[m].headDrawn, `${m} has a head as drawn`).toBeTruthy();
  return world;
};
const headOf = (world: World, man: Man): { p: Vec3; half: Vec3; most: number } => {
  const h = world.men[man].headDrawn!;
  return { p: [...h.p] as Vec3, half: [...h.halfM] as Vec3, most: Math.max(...h.halfM) };
};
/** Where a seated arm's nozzle is for the pure rows: REACH_M from the nearer shoulder toward the man's head. */
const seatFrom = (world: World, man: Man): Vec3 => {
  const head = headOf(world, man).p;
  const shoulder = shoulderOf(head[0] < 0 ? "left" : "right");
  return add(shoulder, mul(unit(sub(head, shoulder)), REACH_M));
};

describe("the stream's rule alone, against the heads as a real night draws them (src/shop/stream.ts; B8380)", () => {
  it("1. from a seated arm's reach, aimed at each man: he is in it and no other; the same nozzle aimed away, beside him, or turned a quarter round names nobody; the old rule named nobody at that place (the miss before)", () => {
    const world = restingWorld();
    const lines: string[] = [];
    for (const kind of KINDS_OF_STREAM) {
      const { rangeM, halfDeg } = STREAM[kind];
      for (const man of MEN) {
        const head = headOf(world, man);
        const from = seatFrom(world, man);
        const aim = unit(sub(head.p, from));
        const aimed = thingWith(kind, from, aim);
        const n = nozzleOf(aimed)!;
        expect(len(sub(n.from, from)), "the made thing's nozzle is where it was put").toBeLessThan(1e-9);
        expect(len(sub(n.along, aim)), "and points where it was pointed").toBeLessThan(1e-9);
        const row = streamRead(world, aimed).find((r) => r.man === man)!;
        // BEFORE: the nearness rule (hears.ts, manAt: the thing's middle within HEAD_REACH_M of the middle of his head).
        const before = manAt(world, aimed.p as Vec3);
        // The angle beside him at which the stream leaves his head, found by halving (to a hundredth of a degree).
        let lo = 0, hi = 90;
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (manInStream(world, thingWith(kind, from, yawed(aim, mid))) === man) lo = mid;
          else hi = mid;
        }
        const edge = (lo + hi) / 2;
        lines.push(`${kind} at ${man}: nozzle ${m3(from)}, ${(row.farM * 1000).toFixed(0)} mm from the middle of his head (range ${rangeM} m); the thing's middle ${(len(sub(aimed.p as Vec3, head.p)) * 1000).toFixed(0)} mm from it: the old rule (${HEAD_REACH_M} m) named ${before ?? "nobody"}, the stream names ${manInStream(world, aimed)}; turned beside him it leaves his head at ${edge.toFixed(2)} degrees (the cone's half ${halfDeg}, his head ${deg(Math.atan(head.most / row.farM)).toFixed(2)} at the widest)`);
        expect(row.farM, `${kind} at ${man}: a seated arm's nozzle is in range`).toBeLessThan(rangeM);
        expect(manInStream(world, aimed), `${kind} aimed at ${man}`).toBe(man);
        expect(streamRead(world, aimed).filter((r) => r.inside).map((r) => r.man), `${kind} aimed at ${man}: who is in it`).toEqual([man]);
        // BEFORE, MEASURED: from the seat the old rule reaches nobody.
        expect(before, `${kind} at ${man}: the old rule at that place`).toBeNull();
        // STRICTLY AWAY, and a quarter round to each side: nobody.
        expect(manInStream(world, thingWith(kind, from, mul(aim, -1))), `${kind} at ${man}: aimed away`).toBeNull();
        expect(manInStream(world, thingWith(kind, from, [0, 1, 0])), `${kind} at ${man}: aimed at the ceiling`).toBeNull();
        expect(manInStream(world, thingWith(kind, from, [0, -1, 0])), `${kind} at ${man}: aimed at the felt`).toBeNull();
        // THE NEAR MISS: two degrees past the edge nobody is this man; two degrees inside it he is.
        expect(manInStream(world, thingWith(kind, from, yawed(aim, edge + 2))), `${kind} at ${man}: two degrees past the edge`).not.toBe(man);
        expect(manInStream(world, thingWith(kind, from, yawed(aim, edge - 2))), `${kind} at ${man}: two degrees inside the edge`).toBe(man);
        // The edge is the cone's own half angle and his head's, and no wider: no direction is covered that is not his head's.
        expect(edge, `${kind} at ${man}: the edge`).toBeGreaterThan(halfDeg);
        expect(edge, `${kind} at ${man}: the edge`).toBeLessThan(halfDeg + deg(Math.asin(Math.min(1, head.most / row.farM))) + 1);
      }
    }
    console.log(`MEASURED, night.later seed ${SEED}, tick ${world.tick}, every man at rest:\n  ${lines.join("\n  ")}`);
  }, 120000);

  it("2. out of range, the wrong side, and the first of two: past the range nobody, just inside it he; a nozzle beside his head and turned from it names nobody though the old rule named him; of two men on one line the nearer alone", () => {
    const world = restingWorld();
    const lines: string[] = [];
    for (const kind of KINDS_OF_STREAM) {
      const { rangeM, halfDeg } = STREAM[kind];
      const widen = Math.tan(rad(halfDeg));
      for (const man of MEN) {
        const head = headOf(world, man);
        const aim = unit(sub(head.p, seatFrom(world, man)));
        // OUT OF RANGE: on the same line, the nozzle so far back that the stream's end is short of his head.
        const short = Math.min(...head.half);
        const past = rangeM + head.most + rangeM * widen + 0.02;
        const inside = rangeM + short - 0.02;
        expect(manInStream(world, thingWith(kind, sub(head.p, mul(aim, past)), aim)), `${kind} at ${man}: ${past.toFixed(3)} m off`).toBeNull();
        expect(manInStream(world, thingWith(kind, sub(head.p, mul(aim, inside)), aim)), `${kind} at ${man}: ${inside.toFixed(3)} m off`).toBe(man);
        // THE WRONG SIDE: the nozzle 0.25 m before his head on that line, turned straight away from him.
        const near = sub(head.p, mul(aim, 0.25));
        const turned = thingWith(kind, near, mul(aim, -1));
        const old = manAt(world, turned.p as Vec3);
        lines.push(`${kind} at ${man}: past the range at ${past.toFixed(3)} m nobody, at ${inside.toFixed(3)} m he; the nozzle 250 mm before his head and turned away: the old rule named ${old ?? "nobody"}, the stream ${manInStream(world, turned) ?? "nobody"}`);
        expect(old, `${kind} at ${man}: the old rule beside his head`).toBe(man);
        expect(manInStream(world, turned), `${kind} at ${man}: turned away beside his head`).toBeNull();
        // Turned a quarter round there: nobody either.
        expect(manInStream(world, thingWith(kind, near, yawed(aim, 90))), `${kind} at ${man}: turned a quarter round beside his head`).not.toBe(man);
      }
      // THE FIRST OF TWO: on the line through Vince's and Donnie's heads, from beyond each.
      const v = headOf(world, "Vince"), d = headOf(world, "Donnie");
      const line = unit(sub(d.p, v.p));
      const apart = len(sub(d.p, v.p));
      const fromV = thingWith(kind, sub(v.p, mul(line, v.most + 0.15)), line);
      const fromD = thingWith(kind, add(d.p, mul(line, d.most + 0.15)), mul(line, -1));
      const inV = streamRead(world, fromV).filter((r) => r.inside).map((r) => r.man), inD = streamRead(world, fromD).filter((r) => r.inside).map((r) => r.man);
      lines.push(`${kind}, Vince's and Donnie's heads ${(apart * 1000).toFixed(0)} mm apart: from beyond Vince in it ${inV.join(" and ")}, named ${manInStream(world, fromV)}; from beyond Donnie in it ${inD.join(" and ")}, named ${manInStream(world, fromD)}`);
      expect(manInStream(world, fromV), `${kind}: from beyond Vince`).toBe("Vince");
      expect(manInStream(world, fromD), `${kind}: from beyond Donnie`).toBe("Donnie");
      // (the extinguisher's stream is long enough to have both in it: the first alone is named)
      if (apart + v.most + 0.15 < rangeM) expect([...inV].sort(), `${kind}: both are in it from beyond Vince`).toEqual(["Donnie", "Vince"]);
    }
    console.log(`MEASURED, night.later seed ${SEED}:\n  ${lines.join("\n  ")}`);
  }, 120000);

  // (world.men.<man>.headDrawn is a read his system lays on his row each tick and JSON does not keep it: a copy
  // through JSON has the ball about his eyes, as the nearness rule's manAt has there. So the same answer is asked
  // of a second night stepped to the same tick.)
  it("3. no other kind has a stream; a second night stepped to the same tick answers the same to the last digit; a man who writes no head as drawn has a ball about his eyes of the layout", () => {
    const world = restingWorld();
    for (const kind of ["lighter", "tonic", "clippers", "camera", "flare", "glass"]) {
      const t = { kind, p: [0, 1, 0.4], q: [0, 0, 0, 1] } as unknown as Thing;
      expect(nozzleOf(t), kind).toBeNull();
      expect(streamRead(world, t), kind).toEqual([]);
      expect(manInStream(world, t), kind).toBeNull();
    }
    expect(nozzleOf(null)).toBeNull();
    expect(nozzleOf({ kind: "hairspray", p: [NaN, 0, 0], q: [0, 0, 0, 1] } as unknown as Thing)).toBeNull();
    const copy = restingWorld();
    expect(copy.tick).toBe(world.tick);
    const bare = { men: { Sal: {}, Vince: {}, Donnie: {} } } as unknown as World;
    for (const kind of KINDS_OF_STREAM)
      for (const man of MEN) {
        const from = seatFrom(world, man);
        const aimed = thingWith(kind, from, unit(sub(headOf(world, man).p, from)));
        expect(streamRead(copy, aimed)).toEqual(streamRead(world, aimed));
        // No head as drawn: the ball about his eyes of the layout, aimed at from 0.6 m.
        const eyes = eyesOf(man);
        const at = thingWith(kind, add(eyes, [0, 0, 0.6]), [0, 0, -1]);
        expect(manInStream(bare, at), `${kind} at ${man}'s eyes of the layout`).toBe(man);
        expect(manInStream(bare, thingWith(kind, add(eyes, [0, HEAD_BALL_M + 0.6 * Math.tan(rad(STREAM[kind].halfDeg)) + 0.05, 0.6]), [0, 0, -1])), `${kind} over ${man}'s ball`).not.toBe(man);
      }
  }, 120000);
});

// ---------------------------------------------------------------------------------------------------------------
// REAL HANDS.
// ---------------------------------------------------------------------------------------------------------------

interface Aim {
  side: HandSide;
  from: number;
  /** The wrist's place and turn asked from tick `from` + LEAD on, and those it had. */
  p: Vec3;
  q: Quat;
  p0: Vec3;
  q0: Quat;
  /** The index finger is closed in these spans of ticks counted from `from`. */
  closed: readonly (readonly [number, number])[];
}
const LEAD = 40;

const nightByHands = (item: Kind) => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let aim: Aim | null = null;
  // What the source said of each index finger on the tick last asked (hears.ts reads the source's own input: the
  // world's hand has the grip's fingers while a thing is held).
  const said: Record<HandSide, number> = { left: 0, right: 0 };
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push(`shop.buy:${item}`);
      if (aim && n >= aim.from) {
        const k = n - aim.from;
        const u = Math.min(1, (k + 1) / LEAD);
        const hand = inputs.hands[aim.side];
        hand.wrist = { p: add(aim.p0, mul(sub(aim.p, aim.p0), u)), q: u < 0.5 ? aim.q0 : aim.q };
        hand.pinch = aim.closed.some(([a, b]) => k >= a && k < b) ? 1 : 0;
      }
      said.left = Number(inputs.hands.left.pinch) || 0;
      said.right = Number(inputs.hands.right.pinch) || 0;
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  return { night, world, hands, said, n: () => n, aimAt: (a: Omit<Aim, "from">) => (aim = { ...a, from: n }) };
};
type Night = ReturnType<typeof nightByHands>;

interface Played {
  events: string[];
  sounds: string[];
  /** On the ticks the index finger closed anew on the held thing: the stream's read and the old rule's. */
  closings: { tick: number; named: Man | null; old: Man | null; rows: string; farM: number; wristOut: number; turned: number; blocked: boolean }[];
  held: number;
}
/** Plays `ticks` ticks; writes down the shop's events, the night's sound rows of the thing, and each closing. */
const play = (n: Night, ticks: number, id: string, side: HandSide, man: Man, q0: Quat): Played => {
  const { night, world } = n;
  const out: Played = { events: [], sounds: [], closings: [], held: 0 };
  const blocked: number[] = [];
  let seen = night.set.shop.dispatchedEvents().length;
  const soundsOf = (): { id: string; tick: number; action?: string; source?: string }[] => ((world as unknown as { sound?: { events?: { id: string; tick: number; action?: string; source?: string }[] } }).sound?.events ?? []);
  let heard = soundsOf().length;
  let was = 0;
  for (let i = 0; i < ticks; i++) {
    // The tick this step plays (the sound's rows carry it; world.tick is one more when the step returns).
    const tick = world.tick;
    night.engine.step(1);
    const all = night.set.shop.dispatchedEvents() as unknown as { event: string }[];
    for (; seen < all.length; seen++) out.events.push(`${all[seen]!.event}@${tick}`);
    // (the night's log of sounds asked for, the rows added on this step; a play row is written `id@tick`, the others `id:action@tick`)
    const log = soundsOf();
    for (; heard < log.length; heard++) {
      const s = log[heard]!;
      if (s.id.startsWith("spray.") || s.id.startsWith("ext.")) out.sounds.push(`${s.id}${s.action && s.action !== "play" ? `:${s.action}` : ""}@${s.tick}`);
    }
    if (world.hands[side].holds === id) out.held += 1;
    if (world.hands.more[side].blocked) blocked.push(tick);
    const pinch = n.said[side];
    if (pinch >= 0.5 && was < 0.5 && world.hands[side].holds === id) {
      const more = (world.hands as unknown as { more?: Record<HandSide, { thing?: { p: Vec3; q: Quat }; blocked?: boolean }> }).more?.[side];
      const t = world.things.list.find((x) => x.id === id)!;
      const held = { kind: t.kind, p: more?.thing?.p ?? t.p, q: more?.thing?.q ?? t.q } as Pick<Thing, "kind" | "p" | "q">;
      const rows = streamRead(world, held);
      const w = world.hands[side].wrist;
      const c = Math.min(1, Math.abs(dot4(w.q as Quat, q0)));
      out.closings.push({
        tick,
        named: manInStream(world, held) as Man | null,
        old: manAt(world, held.p as Vec3) as Man | null,
        rows: rows.map((r) => `${r.man} ${r.inside ? "in" : "out"} ${(r.farM * 1000).toFixed(0)} mm ${r.offDeg.toFixed(1)} deg`).join(", "),
        farM: rows.find((r) => r.man === man)?.farM ?? NaN,
        wristOut: len(sub(w.p, shoulderOf(side))),
        turned: deg(2 * Math.acos(c)),
        blocked: Boolean(more?.blocked),
      });
    }
    was = pinch;
  }
  expect(blocked, "the wrist clears the table throughout the lead and aim, even between closings").toEqual([]);
  return out;
};
const dot4 = (a: Quat, b: Quat): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

/**
 * The thing bought, served, taken by the scripted take; then the wrist led to REACH_M from its shoulder toward the
 * man and turned until the held thing's nozzle points `offDeg` degrees beside the middle of his head as drawn
 * (0: at it; null: straight away from him), the index finger closed in `closed`.
 */
const worked = (item: Kind, man: Man, offDeg: number | null, closed: readonly (readonly [number, number])[], ticks = 260) => {
  const n = nightByHands(item);
  const { night, world, hands } = n;
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
  night.engine.step(120);
  const side: HandSide = "left";
  hands.add([{ do: "take", hand: side, thing: id! }]);
  for (let i = 0; i < 150; i++) night.engine.step(1);
  expect(world.hands[side].holds, `the scripted take holds the ${item}`).toBe(id);
  for (let i = 0; i < 600 && world.men[man].action !== "idle"; i++) night.engine.step(1);
  expect(world.men[man].action, `${man} at rest`).toBe("idle");
  // The held thing in the wrist's own axes, as the grip has it now; the aim is that turned with the wrist.
  const w = world.hands[side].wrist;
  const more = (world.hands as unknown as { more?: Record<HandSide, { thing?: { p: Vec3; q: Quat } }> }).more?.[side];
  const t = world.things.list.find((x) => x.id === id)!;
  const held = { kind: t.kind, p: more?.thing?.p ?? t.p, q: more?.thing?.q ?? t.q } as Pick<Thing, "kind" | "p" | "q">;
  const nozzle = nozzleOf(held)!;
  const inv = qConj(w.q as Quat);
  const nLocal = rot(inv, sub(nozzle.from, w.p)), aLocal = rot(inv, nozzle.along);
  const head = world.men[man].headDrawn!.p as Vec3;
  const shoulder = shoulderOf(side);
  // Straight across the felt at Sal, the extinguisher's bottom rim would go 20 mm into it.
  // Lead the arm one cylinder width above his head, still at REACH_M; aim the nozzle at the head itself.
  const lead = item === "extinguisher" && man === "Sal" ? add(head, [0, KINDS[item]!.size[0], 0]) : head;
  const p = add(shoulder, mul(unit(sub(lead, shoulder)), REACH_M));
  let q: Quat = [...(w.q as Quat)] as Quat;
  for (let i = 0; i < 12; i++) {
    const from = add(p, rot(q, nLocal));
    const to = unit(sub(head, from));
    const want = offDeg === null ? mul(to, -1) : yawed(to, offDeg);
    q = qMul(turnTo(rot(q, aLocal), want), q);
  }
  n.aimAt({ side, p, q, p0: [...w.p] as Vec3, q0: [...(w.q as Quat)] as Quat, closed });
  const got = play(n, ticks, id!, side, man, [...(w.q as Quat)] as Quat);
  const marks = { ...(world.shop.marks[man] as unknown as Record<string, number | null>) };
  const inWrist = `the nozzle's axis in the wrist's own axes ${m3(aLocal)}`;
  return { got, marks, world, id: id!, inWrist };
};
const say = (g: Played): string => `closings: ${g.closings.map((c) => `tick ${c.tick}: stream ${c.named ?? "nobody"} (${c.rows}), old rule ${c.old ?? "nobody"}, wrist ${(c.wristOut * 1000).toFixed(0)} mm from its shoulder, turned ${c.turned.toFixed(0)} deg from the take's${c.blocked ? ", HELD BACK" : ""}`).join("; ") || "none"}; events: ${g.events.join(", ") || "none"}; sounds: ${g.sounds.join(", ") || "none"}`;
const onMen = (e: string): boolean => /^use\.(hairspray|extinguisher)\./.test(e);

describe("the stream by real hands, every system (B8380, B8388): bought, served, taken with closed fingers, aimed from a seated arm's reach", () => {
  // NO DUPLICATE USE is the temper's own rule and stays as it is (src/shop/temper.ts: "Two acts of the same event
  // less than talk.betweenCausesSeconds apart are one act", addendum 001, section 4): a re-press inside that time
  // sprays again (its sound, his mark) and tells the game nothing new; a re-press after it is a new use.
  const ONE_ACT = secondsToTicks(config.talk.betweenCausesSeconds, config);
  // The hairspray: closed 50 to 80 (one burst), open, closed 110 to 140 (the re-press inside one act's time), open,
  // closed 290 to 320 (the re-press after it).
  const SPRAY: readonly (readonly [number, number])[] = [[50, 80], [110, 140], [290, 320]];
  // The extinguisher: closed 50 to 70 (the pin), 90 to 130 (the squeeze, held), 160 to 190 (the re-press inside one
  // act's time), 340 to 370 (the re-press after it).
  const BLAST: readonly (readonly [number, number])[] = [[50, 70], [90, 130], [160, 190], [340, 370]];
  const TICKS = 440;

  it.each(MEN)("4. the hairspray aimed at %s from the seat: use.hairspray.spray.<man> on the first closing, none on the re-press inside one act's time, one on the re-press after it and none between; he is wet; spray.burst once for each closing; the old rule named nobody there", (man) => {
    const { got, marks, world, inWrist } = worked("hairspray", man, 0, SPRAY, TICKS);
    console.log(`MEASURED the hairspray at ${man}, ${inWrist}: ${say(got)}; marks ${JSON.stringify(marks)}`);
    const low = man.toLowerCase();
    expect(got.closings.length, "closings of the index finger").toBe(3);
    for (const c of got.closings) {
      expect(c.wristOut, "the wrist is on a seated arm").toBeLessThanOrEqual(ARM_M);
      expect(c.blocked, "the hand is not held back").toBe(false);
      expect(c.named, "the stream on the closing tick").toBe(man);
      expect(c.old, "the old rule on the closing tick (the miss before)").toBeNull();
    }
    const [one, soon, late] = got.closings;
    expect(soon!.tick - one!.tick, "the second closing is inside one act's time").toBeLessThan(ONE_ACT);
    expect(late!.tick - soon!.tick, "the third is after it").toBeGreaterThanOrEqual(ONE_ACT);
    expect(got.events.filter(onMen), "the shop's events of the can").toEqual([`use.hairspray.spray.${low}@${one!.tick}`, `use.hairspray.spray.${low}@${late!.tick}`]);
    expect(got.sounds.filter((s) => s.startsWith("spray.burst")), "the night's sound rows").toEqual(got.closings.map((c) => `spray.burst@${c.tick}`));
    expect(marks.wetUntil, "he is wet").toBeGreaterThan(world.tick);
    for (const other of MEN) if (other !== man) expect(world.shop.marks[other].wetUntil ?? null, `${other} is not`).toBeNull();
  }, 240000);

  it.each(MEN)("5. the extinguisher aimed at %s from the seat: the pin, then use.extinguisher.blast.<man> on the squeeze, none while it is held, none on the re-press inside one act's time, one on the re-press after it; he is frosted; the loop starts and stops with the finger each time", (man) => {
    const { got, marks, world, inWrist } = worked("extinguisher", man, 0, BLAST, TICKS);
    console.log(`MEASURED the extinguisher at ${man}, ${inWrist}: ${say(got)}; marks ${JSON.stringify(marks)}`);
    const low = man.toLowerCase();
    expect(got.closings.length, "closings of the index finger").toBe(4);
    for (const c of got.closings) {
      expect(c.wristOut, "the wrist is on a seated arm").toBeLessThanOrEqual(ARM_M);
      expect(c.blocked, "the hand is not held back").toBe(false);
      expect(c.named, "the stream on the closing tick").toBe(man);
      expect(c.old, "the old rule on the closing tick (the miss before)").toBeNull();
    }
    const [pin, first, soon, late] = got.closings;
    expect(soon!.tick - first!.tick, "the re-press is inside one act's time").toBeLessThan(ONE_ACT);
    expect(late!.tick - soon!.tick, "the last is after it").toBeGreaterThanOrEqual(ONE_ACT);
    expect(got.events.filter(onMen), "the shop's events of the extinguisher").toEqual([`use.extinguisher.blast.${low}@${first!.tick}`, `use.extinguisher.blast.${low}@${late!.tick}`]);
    expect(got.sounds.filter((s) => s.startsWith("ext.pin")), "the pin").toEqual([`ext.pin@${pin!.tick}`]);
    expect(got.sounds.filter((s) => /^ext\.blast@/.test(s)), "the loop begins on each squeeze and at no other tick").toEqual([first, soon, late].map((c) => `ext.blast@${c!.tick}`));
    expect(got.sounds.filter((s) => s.startsWith("ext.blast:stop")).length, "and stops with each opening").toBe(3);
    expect(marks.frostUntil, "he is frosted").toBeGreaterThan(world.tick);
    for (const other of MEN) if (other !== man) expect(world.shop.marks[other].frostUntil ?? null, `${other} is not`).toBeNull();
  }, 240000);

  it.each(KINDS_OF_STREAM)("6. the %s by real hands at Sal, not on him: aimed straight away, and beside him past the cone, the trigger works (its sound) and names nobody, nobody is marked; aimed at him with the finger never closed, nothing at all", (item) => {
    const closed = item === "hairspray" ? SPRAY : BLAST;
    const lines: string[] = [];
    for (const off of [null, 25, -25] as const) {
      const { got, world, inWrist } = worked(item, "Sal", off, closed, TICKS);
      lines.push(`${off === null ? "straight away" : `${off} degrees beside him`}, ${inWrist}: ${say(got)}`);
      expect(got.closings.length, "closings").toBe(closed.length);
      for (const c of got.closings) expect(c.named, `aimed ${off === null ? "away" : `${off} degrees beside`}: the stream on the closing tick`).toBeNull();
      expect(got.events.filter(onMen), "no man is named").toEqual([]);
      // THE TRIGGER WORKED: the thing made its sound.
      expect(got.sounds.filter((s) => (item === "hairspray" ? /^spray\.burst@/ : /^ext\.blast@/).test(s)).length, "its sound, once for each working of the trigger").toBe(3);
      for (const m of MEN) expect([world.shop.marks[m].wetUntil ?? null, world.shop.marks[m].frostUntil ?? null], `${m} is not marked`).toEqual([null, null]);
    }
    // AIMED AT HIM, THE FINGER NEVER CLOSED.
    const { got, world } = worked(item, "Sal", 0, [], 200);
    lines.push(`aimed at him, the finger open: ${say(got)}`);
    expect(got.closings).toEqual([]);
    expect(got.events.filter(onMen)).toEqual([]);
    expect(got.sounds.filter((s) => /^(spray\.|ext\.(pin|start|blast))/.test(s))).toEqual([]);
    expect([world.shop.marks.Sal.wetUntil ?? null, world.shop.marks.Sal.frostUntil ?? null]).toEqual([null, null]);
    console.log(`MEASURED the ${item} at Sal, not on him:\n  ${lines.join("\n  ")}`);
  }, 480000);
});
