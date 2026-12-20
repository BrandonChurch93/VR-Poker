import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Thing, type Vec3 } from "../src/core/world";
import { makeThing } from "../src/scenes/table/things";
import { createShopEngine } from "../src/shop/engine";
import { newWorkMemory, worksHeard, type WorkedUse } from "../src/shop/hears";
import { SPRAY_EMIT_SECONDS } from "../src/shop/stream";
import { workingEnd } from "../src/shop/things";
import { USES_LOOK_BACK_SECONDS, usePieces } from "../src/shop/uses";
import { placeOf } from "../src/sound/places";

const hz = config.clock.tickHz;
const opening = Math.round(hz * SPRAY_EMIT_SECONDS);
const rig = () => {
  const w = emptyWorld(config, 1987);
  const e = createShopEngine();
  for (let i = 0; i < 2; i++) {
    e.buyDirect("hairspray");
    e.advanceTicks(10 * hz);
  }
  w.tick = e.tick;
  let cursor = e.syncWorld(w);
  const cans = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "hairspray", [i ? .27 : -.27, .91, .05],
    { id: uid, owner: "You", data: { bought: uid } }));
  expect(cans).toHaveLength(2);
  const a = cans[0]!, b = cans[1]!;
  const hold = (side: HandSide, can: Thing) => {
    can.heldBy = side;
    can.where = "hand";
    Object.assign(w.hands[side], { holds: can.id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p: can.p, q: can.q };
  };
  hold("right", b);
  e.readWorld(w);
  const mem = newWorkMemory();
  const acts: string[] = [], hits: string[] = [];
  const sync = () => { cursor = e.syncWorld(w, cursor); w.tick = e.tick; };
  const step = (right: number, left = 0) => {
    const input = stillInputs(w.tick, config);
    input.hands.right.pinch = right;
    input.hands.left.pinch = left;
    const orders = new Map<WorkedUse, string>(), streams: WorkedUse[] = [];
    const presses = worksHeard(w, input, mem, config, orders, streams);
    for (const use of [...presses, ...streams]) {
      if (use.item !== "hairspray") continue;
      const uid = orders.get(use)!;
      if (presses.includes(use)) acts.push(uid);
      const { effect } = e.useItem(use, { kind: use.item, uid });
      expect(effect.blocked).not.toBe(true);
      hits.push(...effect.events.map(x => x.event));
    }
    e.step();
    sync();
  };
  const holdFor = (n: number, right = 1, left = 0) => {
    for (let tick = 0; tick < n; tick++) step(right, left);
  };
  const rows = (id = "spray.stream") => w.sound.events.filter(s => s.id === id);
  const mist = (tick = w.tick) => {
    const points: Vec3[] = [];
    usePieces(w, tick, (name, x, y, z) => { if (name.startsWith("shop.hairspray.mist.")) points.push([x, y, z]); });
    return points;
  };
  step(0);
  return { w, e, a, b, acts, hits, hold, step, holdFor, rows, mist, sync };
};

describe("a physical hairspray squeeze", () => {
  it("keeps a short tap a single burst and does not put it on the spare", () => {
    const { a, b, rows, step, holdFor, mist } = rig();
    holdFor(opening - 1);
    step(0);
    expect(rows()).toHaveLength(0);
    expect(rows("spray.burst")).toMatchObject([{ action: "play", at: b.p, source: "thing:" + b.id }]);
    a.heldBy = "left";
    b.where = "away";
    expect(mist()).toEqual([]);
  });

  it("has no hole between puff and hold, follows the moving can even after the lookback, then goes quiet", () => {
    const { w, a, b, rows, acts, step, mist } = rig();
    const start = w.tick;
    for (let i = 0; i < 5 * hz; i++) {
      step(1);
      expect(mist().length, "mist on held tick " + i).toBeGreaterThan(0);
    }
    expect(acts).toEqual([b.id]);
    expect(rows("spray.burst")).toHaveLength(1);
    expect(rows()).toMatchObject([{ tick: start + opening, action: "play", at: b.p, loop: true, source: "thing:" + b.id }]);
    const past = w.tick + (USES_LOOK_BACK_SECONDS + 2) * hz;
    const before = mist(past);
    expect(before.length).toBeGreaterThan(0);
    a.heldBy = "left";
    b.p[0] += .13;
    expect(placeOf(rows()[0]!.source, w, config)).toEqual(b.p);
    const after = mist(past);
    expect(after).toHaveLength(before.length);
    after.forEach((p, i) => expect(p[0] - before[i]![0]).toBeCloseTo(.13, 8));
    step(0);
    expect(rows().map(s => s.action)).toEqual(["play", "stop"]);
    expect(rows()[1]!.key).toBe(rows()[0]!.key);
    expect(w.shop.sprayStream).toBeUndefined();
    expect(mist()).toEqual([]);
  });

  it("reaches each man once per squeeze, including while sweeping during the opening puff", () => {
    const { w, b, acts, hits, holdFor, step, rows } = rig();
    const { at, toward } = workingEnd(b)!;
    const aim = (who: "Sal" | "Donnie" | "Vince") => {
      for (const man of ["Sal", "Donnie", "Vince"] as const) {
        const p: Vec3 = man === who
          ? [at[0] + toward[0] * .6, at[1] + toward[1] * .6, at[2] + toward[2] * .6]
          : [-1, 1.4, -.8];
        w.men[man].headDrawn = { p, q: [0, 0, 0, 1], radiusM: .1, halfM: [.1, .1, .1] };
      }
    };
    aim("Sal"); step(1);
    aim("Donnie"); step(1);
    aim("Sal"); holdFor(hz);
    aim("Vince"); holdFor(hz);
    aim("Donnie"); holdFor(hz);
    expect(acts).toEqual([b.id]);
    expect(hits).toEqual(["use.hairspray.spray.sal", "use.hairspray.spray.donnie", "use.hairspray.spray.vince"]);
    expect(rows("spray.burst")).toHaveLength(1);
    step(0); step(1);
    expect(acts).toEqual([b.id, b.id]);
    expect(hits.slice(3)).toEqual(["use.hairspray.spray.donnie"]);
  });

  it.each(["tracking", "pinch", "pose", "settling", "recovery"] as const)("stops on %s loss and needs a fresh opening", reason => {
    const { w, b, rows, step, holdFor, hold, mist } = rig();
    holdFor(opening + 2);
    const right = w.hands.right, extra = w.hands.more.right;
    if (reason === "tracking") right.tracked = false;
    if (reason === "pose") extra.thing = null;
    if (reason === "settling") right.gripBlend = .9;
    if (reason === "recovery") extra.recovering = true;
    step(reason === "pinch" ? NaN : 1);
    expect(rows().map(s => s.action)).toEqual(["play", "stop"]);
    expect(mist()).toEqual([]);
    delete extra.recovering;
    hold("right", b);
    holdFor(hz);
    expect(rows("spray.burst")).toHaveLength(1);
    expect(rows()).toHaveLength(2);
    step(0); holdFor(opening + 1);
    expect(rows("spray.burst")).toHaveLength(2);
    expect(rows().map(s => s.action)).toEqual(["play", "stop", "play"]);
  });

  it("does not steal a running voice and stops the old owner before changing hands", () => {
    const { w, a, b, hold, step, holdFor, rows } = rig();
    holdFor(hz);
    hold("left", a);
    step(1, 0); holdFor(hz, 1, 1);
    expect(rows()).toHaveLength(1);
    expect(w.shop.sprayStream?.thing).toBe(b.id);
    step(0, 1);
    expect(rows().map(s => [s.action, s.source])).toEqual([
      ["play", "thing:" + b.id], ["stop", "thing:" + b.id], ["play", "thing:" + a.id],
    ]);
    expect(w.shop.sprayStream?.thing).toBe(a.id);
    step(0, 0);
    expect(rows().map(s => s.action)).toEqual(["play", "stop", "play", "stop"]);
  });

  it("refuses a stale physical order even when another can is available, but allows a scripted gag", () => {
    const { e, a, rows, sync } = rig();
    const burst = { item: "hairspray", kind: "spray", men: [] } as const;
    expect(e.useItem(burst, { uid: a.id, kind: "hairspray" }).effect.blocked).toBe(true);
    e.useItem(burst);
    sync();
    expect(rows("spray.burst")).toMatchObject([{ source: "hairspray" }]);
  });

  it("resumes only the held loop after a gag and clears its owner at night end", () => {
    const { w, e, b, rows, holdFor, step, sync } = rig();
    holdFor(hz);
    e.onGagEnd(); sync();
    expect(w.shop.sprayStream).toBeUndefined();
    step(1);
    expect(rows().map(s => s.action)).toEqual(["play", "stop", "play"]);
    expect(rows()[2]!.source).toBe("thing:" + b.id);
    e.onNightEnd(); sync();
    expect(w.shop.sprayStream).toBeUndefined();
    expect(rows().map(s => s.action)).toEqual(["play", "stop", "play", "stop"]);
  });
});
