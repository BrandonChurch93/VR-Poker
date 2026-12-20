// kit/13 §6 and addendum 001 §5. Same seated controller pickup as shop.page-reach,
// but three deliberate approaches after retreat, not a contact during cooldown.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, norm, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { carryPose, graspPose, restPose } from "../../src/hands/poses";
import { BOUND } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { KEPT } from "../../src/shop/kept";
import { cutterBack, cutterInFlight } from "../../src/shop/stockcutter";
import { readTheList } from "../../src/sound/testing/listread";

it("Vince takes only the held stock cutter, finishes the catch, keeps it and gives it back after the hand", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const shoulder = shoulderOf("left", config), right = restPose("right", config);
  let pose: Pose = restPose("left", config), by: Vec3 = [0, 0, 0], squeeze = 0;
  const ctl = ({ p, q }: Pose, s: number) => ({ joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: s });
  night.setSource(headsetSource(() => ({
    head: { ...init.head, p: add(init.head.p, by) }, left: ctl(pose, squeeze), right: ctl(right, 0),
  }), init));
  engine.step(30);
  const id = "cigar_cutter";
  const c = w.things.list.find(t => t.id === id)!, shape = tablePort.shape(w, id)!;
  let arm = 0, lean = 0, away = -1, free = -1, ended = -1, rested = -1, counter = -1;
  const taken: number[] = [], back: number[] = [];
  const events = () => night.set.shop.dispatchedEvents().filter(e => /^(hands.cutter.|temper.vince.)/.test(e.event))
    .map(e => [e.event, e.raisedTick] as const);
  const step = () => {
    engine.step(1);
    const tick = w.tick - 1;
    if (w.shop.taken?.includes(id)) taken.push(tick);
    if (cutterBack(w)) back.push(tick);
    if (w.men.Vince.counter && counter < 0) counter = tick;
    if (w.game.happenings.some(h => h.kind === "hand_ended") && ended < 0) ended = tick;
    if (c.where === "away" && away < 0) away = tick;
    if (c.where === "away" && !cutterInFlight(w, c)) throw new Error("missing table cutter pose on " + tick);
    if (away >= 0 && w.hands.left.holds === null && free < 0) free = tick;
    if (away >= 0 && ended < 0 && c.where !== "away") throw new Error("cutter returned early on " + tick);
    if (w.shop.gone.includes(id) || w.shop.bought.some(b => b.uid === id)) throw new Error("invented a purchase");
    if (back.length && c.where !== "away" && c.where !== "air" && c.asleep) rested = tick;
  };
  const move = (to: Pose, n: number) => {
    const from = pose, start = by, dir = sub(to.p, shoulder);
    const body = scale(norm(dir), Math.max(0, dist(to.p, shoulder) - .52));
    for (let i = 1; i <= n; i++) {
      by = lerp3(start, body, i / n);
      pose = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step();
      arm = Math.max(arm, dist(w.hands.left.wrist.p, add(shoulder, sub(w.hands.head.p, init.head.p))));
      lean = Math.max(lean, dist(w.hands.head.p, init.head.p));
    }
  };
  const g = graspPose("left", config, shape);
  move({ ...g, p: add(g.p, [0, .13, 0]) }, 70);
  move(g, 18);
  squeeze = 1;
  move(g, 24);
  expect(w.hands.left.holds).toBe(id);
  move({ ...g, p: add(g.p, [0, .18, 0]) }, 24);
  const home = carryPose("left", config, shape, [-.17, 1.01, .51]);
  move(home, 72);
  const at = (dy: number) => carryPose("left", config, shape, add(w.men.Vince.handR!, [0, dy, .028]));
  for (let i = 0; i < 3; ++i) {
    move(home, i ? 200 : 100);
    move(at(.17), 52);
    move(at(.045), 16);
    if (i < 2) { move(at(.17), 12); move(home, 52); }
  }
  move(pose, 240);
  console.log("CUTTER", JSON.stringify({ arm, lean, events: events(), taken, away, free, counter, dodge: w.shop.vinceDodging, held: w.hands.left.holds, data: c.data }));
  expect(night.set.standIns).toEqual([]);
  expect(arm).toBeLessThanOrEqual(BOUND.armM);
  expect(lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect(events().filter(([e]) => e === "hands.cutter.vince")).toHaveLength(3);
  expect(taken).toHaveLength(1);
  expect(away).toBe(taken[0]! + 1);
  expect(free).toBeGreaterThanOrEqual(away);
  expect(counter).toBeGreaterThanOrEqual(taken[0]!);
  expect(w.shop.vinceDodging).toBe(false);
  expect(events().filter(([e]) => e === "temper.vince.3")).toEqual([["temper.vince.3", taken[0]! + KEPT.catchTicks]]);
  expect(w.shop.kept).toMatchObject([{ id, man: "Vince", since: taken[0], away: true }]);
  expect(c.data.bought).toBeUndefined();
  squeeze = 0;
  move(restPose("left", config), 80);
  // Let the game's own hand player play out the poker. No synthetic hand-end or table writes.
  w.hands.autoplay = true;
  for (let n = 0; n < 12000 && rested < 0; ++n) step();
  console.log("RETURN", JSON.stringify({ taken, away, free, ended, back, rested, where: c.where, at: c.p, hand: w.game.view?.handNumber }));
  expect(ended).toBeGreaterThan(away);
  expect(back).toEqual([ended]);
  expect(rested).toBeGreaterThan(ended);
  expect(c.where).toBe("table");
  expect(w.shop.kept).toBeUndefined();
  expect(w.things.list.filter(t => t.id === id)).toEqual([c]);
  expect(c.data.bought).toBeUndefined();
  expect(events().filter(([e]) => e === "temper.vince.3")).toHaveLength(1);
}, 120_000);
