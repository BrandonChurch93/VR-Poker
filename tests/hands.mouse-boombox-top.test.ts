// THE POINTER ON A BOOMBOX'S TOP OR SIDE IS ON THE BOOMBOX (the lead's B9692, B9696).
//
// MEASURED before the mend, on 63e5385a: the third boombox Sal serves lies at (0.700, 0.149, 0.480) by the floor.
// The pointer on the middle of its top passes 0.100 m from its middle; `pointed` (src/hands/sources/mouse.ts)
// named a thing only within its `radius` of its middle, 0.082 m for a boombox (half its depth), so E leaned to
// the felt and the press took nothing. The first and the second lie nearer under the eyes (0.054 and 0.052 m).
//
// Each row: three boomboxes bought and at rest, the look to the box's side, then with E held the eyes go down
// to what the pointer is on. HIT_DROP_M and MISS_DROP_M are this file's own bars for that reading (the lean to
// a box by the floor lowers the eyes 0.30 m or more; the lean to the felt 0.08 m or less).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Thing, Vec3, World, Inputs } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { TABLE } from "../src/scenes/table/layout";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";

type Side = "left" | "right";
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const SERVE_MOST = 2400 * 3;
const HIT_DROP_M = 0.25;
const MISS_DROP_M = 0.12;
const NEAR_MISS_M = 0.03;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const xyz = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;

/** Three boomboxes at rest; the `nth` (from 0) is pointed at by the hand on its side or the one across; the press at the end is on `last`. */
const night = (nth: number, which: "own" | "across", last: "top" | "side", lighter?: "before" | "behind", direct = false) => {
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  const n = startNight({ preset: "night.later", seed: config.seed });
  const world = n.engine.world;
  let ticks = 0;
  n.setSource({
    name: mouse.name,
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = mouse.at(tick, w);
      const k = (ticks - 30) / 10;
      if (ticks >= 30 && Number.isInteger(k) && k < 3) i.presses.push("shop.buy:boombox");
      ticks++;
      return i;
    },
  } as Parameters<typeof n.setSource>[0]);
  const mine = (): Thing[] => world.shop.bought.map((row) => world.things.list.find((t) => t.data?.bought === row.uid)).filter((t): t is Thing => !!t);
  let wristMost = 0;
  let watched: string | null = null;
  const lift = { steps: 0, gap: 0, boxStep: 0, wristStep: 0, strikes: 0, lost: 0, crossed: false, below: 0 };
  let lastBox: Vec3 | undefined, lastWrist: Vec3 | undefined;
  /** A thing this file keeps where it set it while no hand has it (the one before the box hangs in the air). */
  let pin: { t: Thing; at: Vec3 } | null = null;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      n.engine.step(1);
      if (pin && pin.t.heldBy === null && world.hands.left.holds !== pin.t.id && world.hands.right.holds !== pin.t.id) {
        pin.t.p = [...pin.at];
        pin.t.v = [0, 0, 0];
        pin.t.w = [0, 0, 0];
        pin.t.asleep = true;
      }
      if (!watched) continue;
      if (direct) {
        const box = mine()[nth]!;
        const handNow = world.hands[hand];
        const hold = world.hands.more[hand].thing;
        // The table starts a new event list each tick, including consecutive contacts.
        lift.strikes += world.things.happened.filter((e) => e.what === "struck").length;
        if (handNow.holds === watched) {
          if (!hold || box.heldBy !== hand) throw new Error("the hand and the table disagree on the hold");
          lift.steps++;
          lift.gap = Math.max(lift.gap, dist(box.p, hold.p as Vec3));
          if (lastBox) lift.boxStep = Math.max(lift.boxStep, dist(box.p, lastBox));
          if (lastWrist) lift.wristStep = Math.max(lift.wristStep, dist(handNow.wrist.p, lastWrist));
          const r = Math.hypot(box.p[0], box.p[2]);
          if (r <= TABLE.radius) {
            lift.crossed = true;
            lift.below = Math.max(lift.below, TABLE.feltY + (r > TABLE.feltRadius ? TABLE.railRise : 0) + half[1] - box.p[1]);
          }
        } else if (lift.steps) lift.lost++;
        lastBox = [...box.p];
        lastWrist = [...handNow.wrist.p];
      }
      const head = world.hands.head.p;
      for (const x of ["left", "right"] as const) {
        if (world.hands[x].holds !== watched) continue;
        const S = shoulderOf(x, config);
        wristMost = Math.max(wristMost, dist(world.hands[x].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
      }
    }
  };
  const ready = () => mine().length === 3 && mine().every((t) => t.asleep && t.where === "floor");
  while (world.tick < SERVE_MOST && !ready()) step(1);
  if (!ready()) throw new Error(`three boomboxes not at rest by the floor by tick ${SERVE_MOST}`);
  step(60);
  const thing = mine()[nth]!;
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  const own: Side = lay[0] < 0 ? "left" : "right";
  const hand: Side = which === "own" ? own : own === "left" ? "right" : "left";
  const others = mine().filter((t) => t.id !== thing.id).map((t) => ({ id: t.id, p: [...t.p] as Vec3 }));
  const size = kindOf(thing.kind).size;
  const half: Vec3 = [size[0] / 2, size[1] / 2, size[2] / 2];
  // toward the eyes and away from them, flat
  const flat = Math.hypot(seatHead[0] - lay[0], seatHead[2] - lay[2]);
  const toEyes: Vec3 = [(seatHead[0] - lay[0]) / flat, 0, (seatHead[2] - lay[2]) / flat];
  const axes: Vec3[] = [rot(thing.q, [1, 0, 0]), rot(thing.q, [0, 0, 1])];
  const facing = (a: Vec3) => a[0] * toEyes[0] + a[2] * toEyes[2];
  // the upright face turned most toward the eyes: its middle
  const faces = [0, 1].flatMap((i) => [1, -1].map((sign) => ({ normal: axes[i]!.map((v) => v * sign) as Vec3, by: i === 0 ? half[0] : half[2] })));
  faces.sort((a, b) => facing(b.normal) - facing(a.normal));
  const face = faces[0]!;
  // how far the box reaches away from the eyes, flat (its support that way)
  const reach = Math.abs(facing(axes[0]!)) * half[0] + Math.abs(facing(axes[1]!)) * half[2];
  const points = {
    top: [lay[0], lay[1] + half[1], lay[2]] as Vec3,
    side: [lay[0] + face.normal[0] * face.by, lay[1], lay[2] + face.normal[2] * face.by] as Vec3,
    // level with the top, past its far edge from the eyes: the ray goes on down beyond the box
    miss: [lay[0] - toEyes[0] * (reach + NEAR_MISS_M), lay[1] + half[1], lay[2] - toEyes[2] * (reach + NEAR_MISS_M)] as Vec3,
  };
  // A small thing set by hand on the line from the seat's eyes through the middle of the top (the one thing this
  // file places, and keeps there: `pin`): in the air 0.25 m before the top, or on the floor behind the box where
  // the box hides it.
  const small = lighter ? world.things.list.find((t) => t.kind === "lighter" && t.heldBy === null) : undefined;
  if (lighter && !small) throw new Error("no lighter in the night to set by the box");
  let smallAt: Vec3 | null = null;
  if (small) {
    const along = dist(points.top, seatHead);
    const d: Vec3 = [(points.top[0] - seatHead[0]) / along, (points.top[1] - seatHead[1]) / along, (points.top[2] - seatHead[2]) / along];
    const hy = kindOf(small.kind).size[1] / 2;
    const far = lighter === "before" ? along - 0.25 : (hy - seatHead[1]) / d[1];
    smallAt = [seatHead[0] + d[0] * far, seatHead[1] + d[1] * far, seatHead[2] + d[2] * far];
    small.p = [...smallAt];
    small.v = [0, 0, 0];
    small.w = [0, 0, 0];
    small.asleep = true;
    small.where = "floor";
    pin = { t: small, at: smallAt };
  }
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, k: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= k; i++) {
      x = x0 + ((tx - x0) * i) / k;
      y = y0 + ((ty - y0) * i) / k;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const seen = (p: Vec3) => {
    const s = mouse.screenOf(p);
    return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  };
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  // the look to its side, as tests/shop.servedreach.test.ts makes it
  const side = lay[0] < 0 ? -1 : 1;
  go(-0.9 * side, 0.95, 5);
  mouse.push(world.tick, { type: "down" });
  step(2);
  go(0.9 * side, -0.95, 20);
  mouse.push(world.tick, { type: "up" });
  step(5);
  const inPicture = { top: seen(points.top), side: seen(points.side), miss: seen(points.miss) };
  /** With the pointer there and E held: how far the eyes come down, metres. Then E is let go and he sits up. */
  const drop = (p: Vec3): number => {
    const s = mouse.screenOf(p)!;
    go(s[0], s[1], 24);
    step(10);
    key("lean", true);
    step(90);
    const by = seatHead[1] - world.hands.head.p[1];
    key("lean", false);
    for (let i = 0; i < 400 && dist(world.hands.head.p, seatHead) > 0.001; i++) step(1);
    expect(dist(world.hands.head.p, seatHead), "he sits up again when E is let go").toBeLessThanOrEqual(0.001);
    step(10);
    return by;
  };
  const drops = lighter || direct ? { top: NaN, side: NaN, miss: NaN } : { top: inPicture.top ? drop(points.top) : NaN, side: inPicture.side ? drop(points.side) : NaN, miss: inPicture.miss ? drop(points.miss) : NaN };
  const smallStayed = small && smallAt ? dist(small.p, smallAt) : 0;
  const pressAt: Vec3 = smallAt ?? points[last];
  // the take: the pointer on it, E, the pointer on it again from where he leans, the press
  watched = thing.id;
  let s = mouse.screenOf(pressAt);
  if (s) {
    go(s[0], s[1], direct ? 20 : 24);
    step(10);
    key("lean", true);
    step(60);
    for (const k of direct ? [6] : [18, 6]) {
      s = mouse.screenOf(pressAt);
      if (s) go(s[0], s[1], k);
      step(direct ? 20 : 10);
    }
    mouse.push(world.tick, { type: "down" });
    step(120);
  }
  const took: Side | null = world.hands.right.holds === thing.id ? "right" : world.hands.left.holds === thing.id ? "left" : null;
  if (direct) {
    key("lean", false);
    go(0, 1 - (520 / 720) * 2, 20);
    step(320);
  }
  const moved = others.map((o) => dist(world.things.list.find((t) => t.id === o.id)!.p, o.p));
  const told = `MEASURED boombox ${nth + 1} of 3 at ${xyz(lay)}, the ${hand} hand: in the picture top ${inPicture.top}, side ${inPicture.side} at ${xyz(points.side)}, near miss ${inPicture.miss}; eyes down with E on the top ${drops.top.toFixed(3)} m, on the side ${drops.side.toFixed(3)} m, ${NEAR_MISS_M} m past the top's far edge ${drops.miss.toFixed(3)} m; press on the ${last}: taken by ${took ?? "no hand"}, wrist at most ${wristMost.toFixed(3)} m from the leaned shoulder (arm ${ARM_M} m); the other two moved ${moved.map((m) => m.toFixed(4)).join(", ")} m`;
  const holds = world.hands[hand].holds;
  const toldSmall = small ? `MEASURED boombox ${nth + 1} of 3 at ${xyz(lay)}, the ${hand} hand, ${small.id} set ${lighter} it at ${xyz(smallAt!)} (lay still to ${smallStayed.toFixed(4)} m before the press), the pointer on the lighter: the hand holds ${holds ?? "nothing"}` : "";
  return { lay, inPicture, drops, took, wristMost, moved, told, own, holds, small: small?.id ?? null, smallStayed, toldSmall, thing: thing.id, lift };
};

// The first press after looking down, without first leaning three times to check the outline.
// Before B9773 the third box jumped from 0.6906 to 0.901 m at the rail. It stayed in the hand
// by ID, but the table drew it 67 mm above the grip. Check each pose, not just the final hold.
describe("bringing a purchase over the rail and sitting back (B9773)", () => {
  for (const nth of [2, 0, 1]) {
    it(`keeps boombox ${nth + 1} with the lifting hand without a jump or a bang`, () => {
      const r = night(nth, "own", "top", undefined, true);
      console.log("MEASURED B9773", nth + 1, r.lift, "reach", r.wristMost);
      expect(r.took).toBe(r.own);
      expect(r.holds).toBe(r.thing);
      expect(r.lift.steps).toBeGreaterThanOrEqual(340);
      expect(r.lift.lost).toBe(0);
      expect(r.lift.crossed).toBe(true);
      expect(r.lift.strikes).toBe(0);
      expect(r.lift.below).toBeLessThan(0.00001);
      expect.soft(r.lift.boxStep).toBeLessThanOrEqual(0.055);
      expect.soft(r.lift.wristStep).toBeLessThanOrEqual(0.037);
      expect.soft(r.lift.gap).toBeLessThan(0.00001);
      expect(r.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      for (const m of r.moved) expect(m).toBeLessThan(0.005);
    }, 120_000);
  }
});

describe("the pointer on a boombox's top or side is on the boombox (B9692, B9696)", () => {
  for (const nth of [0, 1, 2]) {
    for (const last of ["top", "side"] as const) {
      it(`boombox ${nth + 1} of 3, the hand on its side: the top and the side are pointed at, a near miss is not, the press on the ${last} takes it`, () => {
        const r = night(nth, "own", last);
        console.log(r.told);
        expect(r.inPicture, "his look brings all three points into the picture").toEqual({ top: true, side: true, miss: true });
        expect(r.drops.top, "E with the pointer on the top leans to the box").toBeGreaterThanOrEqual(HIT_DROP_M);
        expect(r.drops.side, "E with the pointer on the side leans to the box").toBeGreaterThanOrEqual(HIT_DROP_M);
        expect(r.drops.miss, "E with the pointer past the top's edge does not").toBeLessThanOrEqual(MISS_DROP_M);
        expect(r.took, "the hand on its side took it").toBe(r.own);
        expect(r.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
        for (const m of r.moved) expect(m, "the other two lie where they lay").toBeLessThan(0.005);
      }, 300_000);
    }
    if (nth === 0) {
      it("a small thing nearer the eyes than the box's face keeps the press: the box is not taken through it", () => {
        const r = night(nth, "own", "top", "before");
        console.log(r.toldSmall);
        expect(r.smallStayed, "it lay where it was set until the press").toBeLessThan(0.001);
        expect(r.holds, "not the boombox").not.toBe(r.thing);
        expect(r.took, "no hand holds the boombox").toBe(null);
      }, 300_000);
      it("a small thing the box hides is not taken through the box: the press there takes the boombox", () => {
        const r = night(nth, "own", "top", "behind");
        console.log(r.toldSmall);
        expect(r.smallStayed, "it lay where it was set until the press").toBeLessThan(0.001);
        expect(r.holds, "the boombox, whose top the pointer is on").toBe(r.thing);
      }, 300_000);
    }
    it(`boombox ${nth + 1} of 3, the hand across: the top and the side are pointed at, a near miss is not (its take is printed)`, () => {
      const r = night(nth, "across", "top");
      console.log(r.told);
      expect(r.inPicture, "his look brings all three points into the picture").toEqual({ top: true, side: true, miss: true });
      expect(r.drops.top, "E with the pointer on the top leans to the box").toBeGreaterThanOrEqual(HIT_DROP_M);
      expect(r.drops.side, "E with the pointer on the side leans to the box").toBeGreaterThanOrEqual(HIT_DROP_M);
      expect(r.drops.miss, "E with the pointer past the top's edge does not").toBeLessThanOrEqual(MISS_DROP_M);
      for (const m of r.moved) expect(m, "the other two lie where they lay").toBeLessThan(0.005);
    }, 300_000);
  }
});
