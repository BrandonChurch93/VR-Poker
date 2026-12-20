import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type ThingHappening, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { CRACKER_GOES_OFF_MPS, FLIGHT_SECONDS, trackCrackerFlights } from "../../src/shop/hears";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
const play = (target: "Sal" | "floor" | "regrip", intervene: boolean) => {
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0], lost = false;
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: lost && s === "left" ? null : { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  night.setSource(xr);

  const contacts: (ThingHappening & { tick: number })[] = [];
  const gone: string[] = [], made: string[] = [];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const h of w.things.happened) if (h.id.startsWith("made.")) contacts.push({ ...h, tick });
      for (const m of w.shop.made) made.push(m.id);
      gone.push(...w.shop.gone);
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Bad ideas", "firecrackers", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
    move(side, at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching).toBe(true);
    move(side, at(0.055), 8);
  }
  const delivery = () => w.things.list.find(t => t.kind === "firecrackers" && t.id.startsWith("bought"));
  for (let i = 0; i < 2400 && !delivery()?.asleep; i++) engine.step(1);
  expect(w.shop.bought.map(b => b.item)).toEqual(["firecrackers"]);
  expect(delivery()?.asleep).toBe(true);

  const string = delivery()!;
  const pose = (s: HandSide, id: string) => graspPose(s, config, tablePort.shape(w, id)!);
  const g = pose(side, string.id), shoulder = shoulderOf(side, config);
  const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
  move(side, { ...g, p: add(g.p, [0, 0.1, 0]) }, 45, body);
  move(side, g, 12);
  step(5);
  squeeze.right = 1;
  step(24);
  move(side, { ...g, p: [0.12, 1.17, 0.4] }, 35, [0, 0, -0.22]);
  step(8);
  const pull = () => {
    expect(w.hands.right.holds).toBe(string.id);
    expect(w.hands.right.gripBlend).toBe(1);
    expect(w.shop.lighterLit).not.toBe(true);
    const count = made.length;
    trigger.right = 1;
    step(2);
    trigger.right = 0;
    expect(made).toHaveLength(count + 1);
    const t = w.things.list.find(t => t.id === made[count])!;
    expect(t).toMatchObject({ kind: "firecracker", where: "air", data: { made: t.id, from: string.id } });
    return t;
  };
  const a = pull(), catchPose = pose("left", a.id);
  move("left", { ...catchPose, p: add(catchPose.p, [0, -0.11, 0]) }, 8);
  expect(a.where).toBe("air");
  expect(a.v[1]).toBeLessThan(0);
  trigger.left = 1;
  step(2);
  expect(w.hands.left.holds).toBe(a.id);
  step(16);
  const b = pull();
  step(36);
  move("right", { ...g, p: [0.39, 1.08, 0.44] }, 18);
  const start: Pose = { ...catchPose, p: [-0.08, 1.03, 0.62] };
  move("left", start, 24);
  step(6);
  expect(w.hands.left.holds).toBe(a.id);
  expect(b.where).toBe("table");
  const before = w.shop.temper.Sal;
  const stroke: Vec3 = target === "Sal" ? [0.02, 0.18, -0.2] : target === "floor" ? [-0.14, 0.18, 0.04] : [0, 0.1, 0];
  move("left", { ...start, p: add(start.p, stroke) }, 4);
  const launch = w.tick;
  trigger.left = 0;
  step(1);
  expect(w.hands.more.left).toMatchObject({ lastHeld: a.id, letGoAt: launch });
  expect(a.where).toBe("air");
  const velocity = [...a.v];
  let second: number | null = null;
  if (target === "regrip") {
    trigger.left = 1;
    step(2);
    expect(w.hands.left.holds).toBe(a.id);
    step(15);
    move("left", { ...start, p: [-0.24, 1.18, 0.34] }, 24);
    step(5);
    expect(w.hands.left.holds).toBe(a.id);
    lost = true;
    step(1);
    expect(w.hands.left.tracked).toBe(false);
    expect(w.hands.left.holds).toBeNull();
  } else if (intervene) {
    move("left", pose("left", b.id), 12);
    step(2);
    trigger.left = 1;
    step(7);
    expect(w.hands.left.holds).toBe(b.id);
    expect(a.where).toBe("air");
    second = w.tick;
    trigger.left = 0;
    step(1);
    expect(w.hands.more.left).toMatchObject({ lastHeld: b.id, letGoAt: second });
    // Replay the observed release into a separate reader. A stale lastHeld cannot renew it.
    const flights = new Map<string, number>(), hz = config.clock.tickHz;
    const last = second + FLIGHT_SECONDS * hz;
    trackCrackerFlights(w, second, hz, flights);
    trackCrackerFlights(w, last, hz, flights);
    expect(flights.get(b.id)).toBe(second);
    trackCrackerFlights(w, last + 1, hz, flights);
    expect(flights.size).toBe(0);
  }
  step(60);
  const hit = contacts.find(h => h.id === a.id && (h.what === "hit" || h.what === "landed"))!;
  if (target === "regrip") expect(["Sal", "Vince", "Donnie"]).not.toContain(hit.on);
  else expect(hit.on).toBe(target);
  expect(hit.tick).toBeGreaterThan(second ?? launch);
  expect(hit.tick - launch).toBeLessThanOrEqual(FLIGHT_SECONDS * config.clock.tickHz);
  if (target !== "Sal") expect(hit.speed).toBeGreaterThanOrEqual(CRACKER_GOES_OFF_MPS);
  if (second !== null) {
    const since = second;
    const soft = contacts.find(h => h.id === b.id && h.tick > since && h.what === "landed")!;
    expect(soft.speed).toBeLessThan(CRACKER_GOES_OFF_MPS);
  }
  const events = night.set.shop.dispatchedEvents().map(e => e.event);
  const sounds = w.sound.events.filter(e => e.id === "crackers.single").map(e => e.source);
  console.log(JSON.stringify({ target, made, launch, velocity, second, hit, gone, sounds, events }));
  expect(made).toEqual([a.id, b.id]);
  expect(gone).toEqual(target === "regrip" ? [] : [a.id]);
  expect(sounds).toEqual(target === "regrip" ? [] : [target === "Sal" ? "Sal" : "firecracker"]);
  expect(events).toEqual(["buy.card", "buy.firecrackers", ...(target === "Sal" ? ["use.firecrackers.single.sal"] : [])]);
  expect(w.shop.temper.Sal).toBe(before + Number(target === "Sal"));
  if (target === "regrip") expect(a.where).not.toBe("away");
  else expect(a.where).toBe("away");
  expect(b.where).toBe("table");
  expect(w.hands.right.holds).toBe(string.id);
  return { launch, velocity, hit };
};

for (const target of ["Sal", "floor"] as const) {
  it(`answers the same ${target} impact even after the throwing hand lets another single go`, () => {
    const control = play(target, false);
    expect(play(target, true)).toEqual(control);
  });
}
it("a regrip cancels the old flight and tracking loss does not start another", () => {
  play("regrip", false);
});
