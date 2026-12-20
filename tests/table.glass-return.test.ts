// kit/13 §§6–7. Only the projectile is placed. The solver decides if a glass actually goes over.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { handbackPoseAt } from "../src/scenes/sal/puppet/handback";
import { HAND, homeOf, system } from "../src/scenes/table";
import { stepDrinks, MAN_SIP_L } from "../src/scenes/table/drinks";
import { stepLiquids, tiltOf } from "../src/scenes/table/glass";
import { glassReturnAt, stepGlassReturn } from "../src/scenes/table/glass-return";
import { kindOf, plainRadius, qAxis, qMul, qOnItsSide, qTurn } from "../src/scenes/table/kinds";
import { SEATS, TABLE } from "../src/scenes/table/layout";
import { litresOf, lostByLean, mouthPointOf, stepPours } from "../src/scenes/table/pour";
import { layAt, letFly, thingById } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
beforeAll(async () => { await readTheList(); });

// Measure in the moving glass's frame, independently of the arm solve.
function contact(g: Thing, at: Vec3) {
  const [x, y, z, w] = g.q;
  const offset: Vec3 = [at[0] - g.p[0], at[1] - g.p[1], at[2] - g.p[2]];
  const local = qTurn([-x, -y, -z, w], offset);
  if (Math.abs(Math.hypot(local[0], local[2]) - plainRadius(kindOf("glass"))) > 1e-7 ||
      Math.abs(local[1]) > 1e-7 || offset[1] < -1e-7) throw Error("Index off wall or underneath glass");
  return local;
}

it.each([
  ["miss", 1.25, -0.263], ["tip", 1.25, -0.143], ["break", 3.8, -0.143],
] as const)("%s: Donnie puts back only his glass, without buying a drink", (label, speed, z) => {
  const { engine } = startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false });
  const w = engine.world;
  const g = thingById(w.things, "glass.Donnie")!;
  const home = g.p.slice(), bowl = thingById(w.things, "peanut_bowl")!;
  bowl.p = [0.214, TABLE.feltY + 0.065, z];
  letFly(bowl, [speed, 0, 0]);
  const rows: string[] = [], owners: string[] = [];
  let prev = g.p.slice(), debris = false, peak = 0, reach = 0, carried = 0;
  for (let i = 0; i < 1500; i++) {
    engine.step(1);
    const own = w.things.list.filter(t => t.kind === "glass" && t.owner === "Donnie");
    if (own.length !== 1 || own[0] !== g) throw Error("Lost or duplicate glass");
    const view = w.game.view!;
    if (view.potDollars || view.order.some(n => view.seats[n].dollars !== config.game.startMoney)) throw Error("Payment");
    for (const e of w.things.happened) if (e.id === g.id) {
      rows.push(e.cue ?? e.what);
      if (e.what === "came_back") owners.push(String(e.on));
    }
    const pose = handbackPoseAt(w, "Donnie", w.tick, k);
    const step = Math.hypot(...g.p.map((x, j) => x - prev[j]));
    // Debris stays at impact; the new vessel is a different physical object.
    if (g.where === "man" && pose && pose.R.share > 0.95) {
      if (Math.hypot(...g.p.map((x, j) => x - pose.R.at[j])) > 0.05) throw Error("Empty hand");
      contact(g, pose.R.at);
      if (step > 1e-6) carried++;
    }
    if (pose && pose.R.share > 0) reach++;
    if (debris && g.where === "man") {
      expect(g.p[1]).toBeLessThan(TABLE.feltY);
      expect(g.data.glassDebris).toBeTruthy();
    } else peak = Math.max(peak, step);
    debris = g.where === "shards";
    prev = g.p.slice();
  }
  console.log({ label, reach, carried, peak, owners, at: g.p, fill: g.data.fill,
    nearby: w.things.list.filter(t => t.where === "table" && Math.hypot(t.p[0] - home[0], t.p[2] - home[2]) < 0.15).map(t => [t.id, ...t.p]),
    pending: w.game.pending?.actor, due: w.game.nextStepTick, business: w.men.Donnie.nextBusinessAt });
  expect(rows.filter(r => r === "spill")).toHaveLength(label === "miss" ? 0 : 1);
  expect(rows.filter(r => r === "glass.smash")).toHaveLength(label === "break" ? 1 : 0);
  expect(owners).toEqual(label === "miss" ? [] : ["Donnie"]);
  expect(peak).toBeLessThan(0.05);
  expect(reach > 0 && carried > 0).toBe(label !== "miss");
  if (label === "miss") expect(g.p).toEqual(home);
  else {
    expect(g.where).toBe("table");
    expect(g.data.on).toBe("felt");
    expect(Math.hypot(g.p[0] - home[0], g.p[2] - home[2])).toBeLessThan(0.07);
    expect(Math.hypot(g.p[0] - bowl.p[0], g.p[2] - bowl.p[2])).toBeGreaterThan(0.103);
  }
  expect(tiltOf(g)).toBeLessThan(0.01);
  expect(g.data.fill).toBe(label === "miss" ? 0.5 : 0);
  if (label === "miss") return;

  // A real stream out of the bottle into the recovered glass. No write to the glass's fill.
  const b = thingById(w.things, "whiskey_bottle")!;
  b.q = [1, 0, 0, 0];
  const mouth = mouthPointOf(b);
  b.p = b.p.map((x, j) => x - mouth[j] + g.p[j] + (j === 1 ? 0.16 : 0)) as Vec3;
  for (let i = 0; i < 40; i++) {
    stepLiquids(w.things, lostByLean);
    stepPours(w.things, w.tick + i, clock.tickHz);
  }
  const full = Number(g.data.fill);
  expect(full * litresOf("glass")).toBeGreaterThan(MAN_SIP_L);
  Object.assign(w.men.Donnie, { action: "sip", actionSince: w.tick + 40, actionUntil: w.tick + 140, cut: false });
  stepDrinks(w, w.tick + 90, clock.tickHz);
  stepDrinks(w, w.tick + 91, clock.tickHz);
  expect((full - Number(g.data.fill)) * litresOf("glass")).toBeCloseTo(MAN_SIP_L, 8);
});

it("leaves a glass on the keys' spot through the drop and retrieves it exactly once afterward", () => {
  const w = emptyWorld(config, 1987), ctx = { config, clock, random: createRandom(1987) };
  system.init(w, ctx);
  const g = thingById(w.things, "glass.Vince")!, home = g.p.slice();
  const keys = thingById(w.things, "keys")!, spot = homeOf(w.things, keys)!.at;
  g.data.fill = 0.31;
  const [x, y, z] = qTurn(keys.q, HAND.gripOffset);
  w.hands.right.wrist = { p: [0.1 - x, TABLE.feltY + 0.12 - y, -z], q: keys.q };
  w.hands.right.holds = keys.id;
  w.men.Vince.action = "idle";
  let returns = 0, settled = -1, lifted = -1;
  for (let t = 0; t < 600; t++) {
    w.tick = t;
    if (t === 12) {
      expect(keys.heldBy).toBe("right");
      layAt(w.things, g, ...spot, [0, 0, 0, 1]);
    }
    if (t === 52) w.hands.right.holds = null;
    system.step(w, stillInputs(t, config), t, ctx);
    if (t >= 12 && settled < 0) {
      expect([g.p[0], g.p[2]]).toEqual(spot);
      if (t >= 52 && keys.asleep && !keys.heldBy && !keys.data.path && !keys.data.letGo) settled = t;
      else expect(g.data.glassSince).toBeUndefined();
    }
    if (lifted < 0 && g.where === "man") lifted = t;
    returns += w.things.happened.filter(e => e.what === "came_back" && e.id === g.id && e.on === "Vince").length;
  }
  expect(settled).toBeGreaterThan(52);
  expect(lifted).toBeGreaterThan(settled);
  expect(returns).toBe(1);
  expect(g.p).toEqual(home);
  expect(g.data.fill).toBe(0.31);
});

it("a blocked hand can span the hand boundary; a displacement alone does not spill or refill", () => {
  const w = emptyWorld(config, 1987), ctx = { config, clock, random: createRandom(1987) };
  system.init(w, ctx);
  const g: Thing = thingById(w.things, "glass.Vince")!, home = g.p.slice();
  const view = startNight({ preset: "night.first", seed: 1987 }).engine.world.game.view!;
  const owner = w.men.Vince;
  let returns = 0;
  g.data.fill = 0.31;
  layAt(w.things, g, home[0] + 0.08, home[2], [0, 0, 0, 1]);
  for (let t = 0; t < 1000; t++) {
    w.tick = t;
    w.game.view = { ...view, stage: "none", handNumber: t < 400 ? 1 : 2 };
    owner.action = t < 390 || (t >= 400 && t < 500) ? "push a bet" : "idle";
    system.step(w, stillInputs(t, config), t, ctx);
    returns += w.things.happened.filter(e => e.what === "came_back" && e.id === g.id && e.on === "Vince").length;
    if (t === 398) expect(handbackPoseAt(w, "Vince", t, k)?.R.share).toBeGreaterThan(0);
    if (t === 499) {
      expect(returns).toBe(0);
      expect(g.p[0]).toBeCloseTo(home[0] + 0.08);
    }
  }
  expect(returns).toBe(1);
  expect(g.p).toEqual(home);
  expect(g.data.fill).toBe(0.31);
});

it.each(["Sal", "Vince", "Donnie"] as const)("%s keeps the same exterior contact through a fall in any direction", man => {
  const w = emptyWorld(config, 1987);
  system.init(w, { config, clock, random: createRandom(1987) });
  w.men[man].action = "idle";
  const g = thingById(w.things, "glass." + man)!, home = g.p.slice();
  const [x, z] = SEATS[man].facing;
  const endOn = Math.atan2(-x - 0.4 * z, -z + 0.4 * x);
  const yaws = [endOn - 1e-7, endOn, endOn + 1e-7, endOn + Math.PI,
    ...Array.from({ length: 24 }, (_, i) => i * Math.PI / 12)];
  let maxStep = 0, slip = 0;
  for (const yaw of yaws) for (const angle of [0, Math.PI / 4, Math.PI / 2]) {
    const q = angle === Math.PI / 2 ? qOnItsSide(yaw) : qMul(qAxis([0, 1, 0], yaw), qAxis([1, 0, 0], angle));
    g.data.tip = angle > 0;
    layAt(w.things, g, home[0] + x * 0.08, home[2] + z * 0.08, q);
    let initial: Vec3 | undefined, last: Vec3 | undefined;
    for (let age = 0; age <= 41; age++) {
      w.tick = 50 + age;
      stepGlassReturn(w, g, w.tick, clock);
      const pose = glassReturnAt(w.things, man, w.tick);
      if ((g.where === "man") !== (age >= 10 && age < 29)) throw Error("Carry timing");
      if (age === 0 || age === 41) {
        expect(pose).toBeNull();
        continue;
      }
      if (!pose || (pose.share === 1) !== (age >= 10 && age <= 29)) throw Error("Grip timing");
      const local = contact(g, pose.at);
      if (initial) slip = Math.max(slip, Math.hypot(...local.map((v, j) => v - initial![j])));
      if (last) maxStep = Math.max(maxStep, Math.hypot(...pose.at.map((v, j) => v - last![j])));
      initial ??= local;
      last = pose.at;
    }
    expect(g.data.glassGripX).toBeUndefined();
    expect(g.data.glassGripZ).toBeUndefined();
    expect(tiltOf(g)).toBeLessThan(0.01);
  }
  console.log({ man, maxStep, slip });
  expect(maxStep).toBeLessThan(0.05);
  expect(slip).toBeLessThan(1e-7);
});
