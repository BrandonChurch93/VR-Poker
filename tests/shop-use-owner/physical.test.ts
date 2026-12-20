// kit/13 §5. Real shop reader, order ledger, hand triggers and flat-piece positions.
// The two served objects and their grips are fixtures, not a claim about seated reach.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Thing, type Vec3, type World } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { printsOutOf } from "../../src/shop/printout";
import { shopSystem } from "../../src/shop/system";
import { workingEnd } from "../../src/shop/things";
import { usePieces } from "../../src/shop/uses";

type Device = "camera" | "extinguisher";
const flash = "shop.camera.flash.core", puff = "shop.extinguisher.blast.";
const pieces = (w: World, key: string, at = w.tick) => {
  const result: Vec3[] = [];
  usePieces(w, at, (name, x, y, z) => { if (name.startsWith(key)) result.push([x, y, z]); });
  return result;
};
const along = (t: Thing) => workingEnd(t)!.at;
const rig = (kind: Device, first: HandSide = "left") => {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  const reset = () => sys.init(w, ctx);
  reset();
  const e = sys.engine();
  for (let i = 0; i < 2; ++i) {
    e.buyDirect(kind);
    e.advanceTicks(10 * config.clock.tickHz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  expect(w.shop.bought).toHaveLength(2);
  const hand = (side: HandSide) => {
    const id = w.shop.bought[side === first ? 0 : 1]!.uid;
    const t = makeThing(w.things, kind, [side === "left" ? -.27 : .27, .98, .24],
      { id, owner: "You", where: "hand", data: { bought: id, item: kind } });
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p: t.p, q: t.q };
    return t;
  };
  const left = hand("left"), right = hand("right");
  if (first === "right") w.things.list.reverse();
  const step = (l = 0, r = 0) => {
    const i = stillInputs(w.tick, config);
    i.hands.left.pinch = l;
    i.hands.right.pinch = r;
    sys.step(w, i, w.tick, ctx);
    w.tick++;
  };
  step();
  if (kind === "extinguisher") { step(1, 1); step(); } // Pull both pins, no discharge.
  return { w, left, right, step, reset };
};

for (const first of ["left", "right"] as const) for (const worked of ["left", "right"] as const) {
  for (const kind of ["camera", "extinguisher"] as const) {
    it(`${kind}: order one in ${first}, work ${worked}, release, replay and lose that copy`, () => {
      const r = rig(kind, first);
      const { w, step } = r, owner = r[worked];
      const key = kind === "camera" ? flash : puff;
      expect(pieces(w, key)).toEqual([]);
      step(+(worked === "left"), +(worked === "right"));
      const start = kind === "camera" ? w.shop.flashTick! : w.shop.blast!.since;
      if (kind === "camera") expect(printsOutOf(w)).toMatchObject([{ since: start, from: owner.id, lens: { hand: worked } }]);
      expect(pieces(w, key, start)).toEqual([along(owner)]);
      const capture = JSON.parse(JSON.stringify(w)) as World;
      capture.things.list.reverse();
      expect(pieces(capture, key, start)).toEqual([along(owner)]);
      owner.heldBy = null;
      owner.where = "table";
      w.hands[worked].holds = null;
      step();
      if (kind === "extinguisher") expect(w.shop.blast?.until).toBe(w.tick);
      expect(pieces(w, key).length).toBeGreaterThan(0);
      expect(pieces(w, key).every(p => Math.abs(p[0] - along(owner)[0]) < .1)).toBe(true);
      owner.data.broken = true;
      expect(pieces(w, key)).toEqual([]);
      owner.data.broken = false;
      owner.where = "away";
      expect(pieces(w, key)).toEqual([]);
      w.things.list.splice(w.things.list.indexOf(owner), 1);
      expect(pieces(w, key)).toEqual([]);
      r.reset();
      expect(w.shop.flashTick).toBeNull();
      expect(w.shop.blast).toBeNull();
      expect(w.shop.blastSources).toBeUndefined();
      expect(pieces(w, key)).toEqual([]);
      expect(pieces(capture, key, start)).toEqual([along(owner)]);
    });
  }
}

for (const kind of ["camera", "extinguisher"] as const) {
  it(`${kind}: a stale grip does not work the spare`, () => {
    const { w, right, step } = rig(kind);
    right.data.broken = true;
    step(0, 1);
    right.data.broken = false;
    step();
    right.data.bought = "bought.1";
    step(0, 1);
    expect(w.shop.flashTick).toBeNull();
    expect(printsOutOf(w)).toHaveLength(0);
    expect(w.shop.blast).toBeNull();
    expect(w.sound.events.filter(s => s.id === "ext.blast" || s.id === "camera.shot")).toHaveLength(0);
  });
}

it("simultaneous squeezes make one first puff at each horn and a single shared start", () => {
  const { w, left, right, step } = rig("extinguisher", "right");
  step(1, 1);
  expect(pieces(w, puff)).toEqual([along(left), along(right)]);
  expect(w.sound.events.filter(s => s.id === "ext.blast").map(s => s.action)).toEqual(["play"]);
  step();
  expect(w.shop.blast?.until).toBe(w.tick);
});

it("overlap: the second horn joins without restarting the loop; it stays alone after the first stops", () => {
  const { w, left, right, step } = rig("extinguisher");
  const rows = () => w.sound.events.filter(s => s.id === "ext.blast");
  const play = w.tick;
  step(0, 1);
  const start = w.shop.blast!.since;
  // addSound stamps the step being run. The visible blast is published after engine.step.
  expect(start).toBe(play + 1);
  const started = structuredClone(rows());
  expect(started.map(s => s.action)).toEqual(["play"]);
  expect(started[0].loop).toBe(true);
  step(1, 1);
  expect(rows()).toEqual(started);
  expect(pieces(w, puff)).toContainEqual(along(left));
  expect(pieces(w, puff).some(p => Math.abs(p[0] - along(right)[0]) < .1)).toBe(true);
  const move = w.tick;
  step(1, 0);
  const moved = structuredClone(rows());
  expect(moved[0]).toEqual(started[0]);
  for (let i = 1; i < 240; i++) step(1, 0);
  expect(rows()).toEqual(moved);
  expect(w.shop.blast).toEqual({ since: start, until: null });
  expect(pieces(w, puff).length).toBeGreaterThan(0);
  expect(pieces(w, puff).every(p => p[0] < 0)).toBe(true);
  const stop = w.tick;
  step();
  expect(w.shop.blast?.until).toBe(w.tick);
  const stopped = structuredClone(rows());
  expect(stopped.slice(0, -1)).toEqual(moved);
  expect(stopped.filter(s => s.action !== "set").map(s => s.action)).toEqual(["play", "stop"]);
  for (let i = 0; i < 240; i++) step();
  expect(w.shop.blast).toBeNull();
  expect(w.shop.blastSources).toBeUndefined();
  expect(pieces(w, "shop.extinguisher.")).toEqual([]);
  expect(rows()).toEqual(stopped);
  expect(stopped.map(s => [s.action, s.tick, s.source, s.at, s.key])).toEqual([
    ["play", play, `thing:${right.id}`, right.p, "ext.blast"],
    ["set", move, `thing:${left.id}`, left.p, "ext.blast"],
    ["stop", stop, `thing:${left.id}`, left.p, "ext.blast"],
  ]);
});

it("a recharging second camera cannot steal the first flash or print", () => {
  const { w, right, step } = rig("camera");
  step(0, 1);
  step(1, 0);
  expect(printsOutOf(w)).toMatchObject([{ from: right.id }]);
  expect(pieces(w, flash)).toEqual([along(right)]);
});

it("old anonymous recordings without print or horn metadata retain single-thing placement", () => {
  const w = emptyWorld(config, 1987);
  const camera = makeThing(w.things, "camera", [-.3, .95, .24], { id: "camera" });
  const tank = makeThing(w.things, "extinguisher", [.3, .95, .24], { id: "tank" });
  w.shop.flashTick = w.tick;
  w.shop.blast = { since: w.tick, until: null };
  expect(pieces(w, flash)).toEqual([along(camera)]);
  expect(pieces(w, puff)).toEqual([along(tank)]);
});
