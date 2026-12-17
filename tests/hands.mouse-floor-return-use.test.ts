// THE EXTINGUISHER IS USED AFTER IT WAS PUT BACK BY THE FLOOR, TURNED (the lead's B10065, Dec 17, 2026). The whole
// night (startNight, night.later, seed 1987), the real mouse source and the real table; only pointer moves, the button
// and the keys of src/hands/mouse-keys.json are given, as tests/hands.aim-served.test.ts gives them (its `served`,
// with the takes and put-backs before the use added). MEASURED on the page (B10032/B10054): the hand turns the
// extinguisher in place at the grab, so it lies turned after a put-back (104.8 degrees after the right hand's).
// Asked here: after one or two such put-backs, is it taken again by either hand, does its first squeeze pull the pin,
// does its nozzle lie on the man the pointer is on, does the shop hear the blast at each man, is it laid within the
// arm at the button's up, and are both hands free after. A working check by ticks, never by seconds; no picture.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Quat, Thing, Vec3 } from "../src/core/world";
import { BROUGHT_KINDS, isAimed } from "../src/hands/grips";
import { dist, qConj, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf, sleeveAim } from "../src/hands/sleeve";
import { AIM, BROUGHT, MOUSE_LEAN, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { workingEnd } from "../src/shop/things";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN = ["Sal", "Vince", "Donnie"] as const;
/** The two wrists are kept this far apart, metres (src/hands/sources/mouse.ts, APART_M). */
const KEEP_OFF_M = 0.2;
/** The longest step of a wrist in a tick, metres (mouse.ts, the hand's step: 2.2 m a second). */
const TOP_STEP_M = 2.2 / config.clock.tickHz;
/** The shop's aimed stream (src/shop/stream.ts, the lead's B8380) is on this tree: then what the shop hears by T is held too. */
const STREAM_ON_TREE = existsSync(fileURLToPath(new URL("../src/shop/stream.ts", import.meta.url)));
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180) / Math.PI;
const off = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const turnDeg = (a: Quat, b: Quat) => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string, hand: HandSide = "right", first: HandSide[] = [], before: string | null = null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  /** A second thing bought on the next tick (the same press the first is bought by). */
  let buyNext: string | null = null;
  const pinch = { left: 0, right: 0 };
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${before ?? item}`);
      if (before !== null && n === 40) i.presses.push(`shop.buy:${item}`);
      if (buyNext !== null) i.presses.push(`shop.buy:${buyNext}`);
      buyNext = null;
      n++;
      pinch.left = i.hands.left?.pinch ?? 0;
      pinch.right = i.hands.right?.pinch ?? 0;
      return i;
    },
  });
  const had = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 4800 && id === null; i++) {
    night.engine.step(1);
    const mine = world.things.list.filter((x) => !had.has(x.id) && x.id.startsWith("bought"));
    const t = mine.find((x) => x.kind === item);
    if (t && !world.shop.serve && mine.every((x) => x.asleep)) id = t.id;
  }
  expect(id).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const read = { wristMost: 0, headMost: 0, held: true, low: Infinity };
  let side: HandSide | null = null;
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (!watch || !side) continue;
      const head = world.hands.head.p;
      const S = shoulderOf(side, config);
      read.wristMost = Math.max(read.wristMost, dist(world.hands[side].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      // the carried thing's body over the felt: its round's lowest point, as the hand holds it on this tick
      const shape = tablePort.shape(world, id!);
      const t = moreOf(world)[side].thing;
      if (shape && t && world.hands[side].holds === id) {
        const up = rot(t.q, [0, 1, 0])[1];
        read.low = Math.min(read.low, t.p[1] - (shape.halfHeight * Math.abs(up) + shape.radius * Math.sqrt(Math.max(0, 1 - up * up))) - tablePort.layout(world).feltY);
      }
    }
  };
  let x = 0;
  let y = -0.2;
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(120);
  let mouseHand: HandSide = "right";
  /** The look to the thing's side and down, by a drag on empty space, as tests/hands.mouse-floor-lift-furniture.test.ts makes it; `back` undoes it. */
  const lookSide = thing().p[0] < 0 ? -1 : 1;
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
  const look = (back: boolean) => {
    const d = back ? -1 : 1;
    go(-0.9 * lookSide * d, 0.95 * d, 5);
    mouse.push(world.tick, { type: "down" });
    step(2);
    go(0.9 * lookSide * d, -0.95 * d, 20);
    mouse.push(world.tick, { type: "up" });
    step(5);
  };
  const byFloor = String(thing().where) === "floor";
  const menAt = () => MEN.map((m) => `${m} (${(mouse.screenOf(world.men[m]!.headDrawn!.p as Vec3) ?? [NaN, NaN]).map((v) => v.toFixed(2)).join(", ")})`).join(", ");
  const before0 = menAt();
  if (byFloor) look(false);
  const before1 = menAt();
  const inPicture = (to: Readonly<Vec3>): boolean => {
    const q = mouse.screenOf([to[0], to[1], to[2]]);
    return !!q && Math.abs(q[0]) <= 1 && Math.abs(q[1]) <= 1;
  };
  const notes: string[] = [`the men's heads in the picture before the look: ${before0}; after it: ${before1}`];
  /** The other hand is taken by its key (Tab), as a player takes it. */
  const use = (h: HandSide) => {
    if (h === mouseHand) return;
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
    mouseHand = h;
  };
  const yawDeg = (q: Readonly<Quat>) => (2 * Math.atan2(q[1], q[3]) * 180) / Math.PI;
  const served0 = { p: [...thing().p] as Vec3, yaw: yawDeg(thing().q), where: String(thing().where) };
  /** EACH TAKE AND PUT-BACK BEFORE THE USE: leaned, one press on it held 120 ticks, the button's up, the lean kept until it lies. */
  const returns: { hand: HandSide; took: HandSide | null; backTicks: number; where: string; off: number; yaw: number; upY: number; asleep: boolean }[] = [];
  for (const h of first) {
    use(h);
    const lay: Vec3 = [thing().p[0], thing().p[1], thing().p[2]];
    expect(point(lay, 24)).toBe(true);
    step(10);
    key("lean", true);
    step(60);
    point(lay, 18);
    step(10);
    point(lay, 6);
    step(10);
    mouse.push(world.tick, { type: "down" });
    step(120);
    const took: HandSide | null = world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
    mouse.push(world.tick, { type: "up" });
    const upTick = world.tick;
    step(1);
    while (world.tick < upTick + 900 && (world.hands.left.holds === id || world.hands.right.holds === id || !thing().asleep)) step(1);
    const backTicks = world.tick - upTick;
    step(60);
    key("lean", false);
    step(120);
    const t = thing();
    returns.push({ hand: h, took, backTicks, where: String(t.where), off: dist(t.p, served0.p), yaw: yawDeg(t.q), upY: rot(t.q, [0, 1, 0])[1], asleep: t.asleep === true });
  }
  use(hand);
  expect(point(thing().p, 24)).toBe(true);
  step(10);
  key("lean", true);
  step(60);
  point(thing().p, 18);
  step(10);
  point(thing().p, 6);
  step(10);
  mouse.push(world.tick, { type: "down" });
  for (let i = 0; i < 120 && side === null; i++) {
    step(1);
    side = world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
  }
  expect(side).not.toBeNull();
  key("lean", false);
  step(90);
  const s = side!;
  // THE MEN ARE NOT IN THE PICTURE WHILE HE LOOKS DOWN AT THE FLOOR: the look is turned back with the other hand (Tab,
  // the button's up, a drag on empty space, Tab, the button down again), as a player would have to.
  const menIn = () => MEN.map((m) => `${m} ${inPicture(world.men[m]!.headDrawn!.p as Vec3) ? "in" : "OUT"} (${(mouse.screenOf(world.men[m]!.headDrawn!.p as Vec3) ?? [NaN, NaN]).map((v) => v.toFixed(2)).join(", ")})`).join(", ");
  notes.push(`sat back with it in the ${s} hand at tick ${world.tick}: holds ${world.hands[s].holds ?? "nothing"}; the men's heads in the picture: ${menIn()}`);
  if (byFloor) {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
    notes.push(`Tab: holds left ${world.hands.left.holds ?? "nothing"}, right ${world.hands.right.holds ?? "nothing"}`);
    mouse.push(world.tick, { type: "up" });
    step(10);
    notes.push(`the button's up after Tab: holds left ${world.hands.left.holds ?? "nothing"}, right ${world.hands.right.holds ?? "nothing"}; the thing ${String(thing().where)}`);
    // the drag back, stopped where all three heads are in the picture (the first drag ran into the look's own limit)
    go(0.9 * lookSide, -0.95, 5);
    mouse.push(world.tick, { type: "down" });
    step(2);
    let dragged = 0;
    // up first, until Sal's head is as high in the picture as it was; then across, until it is as far across as it was
    const sal = () => mouse.screenOf(world.men.Sal!.headDrawn!.p as Vec3);
    for (; dragged < 200 && y < 0.95 && !(sal() && sal()![1] <= 0.3); dragged++) go(x, y + 0.02, 1);
    for (; dragged < 400 && Math.abs(x) < 0.95 && !(sal() && sal()![0] >= -0.03); dragged++) go(x - 0.01 * lookSide, y, 1);
    mouse.push(world.tick, { type: "up" });
    step(5);
    notes.push(`the drag back: ${dragged} pointer steps, ending at (${x.toFixed(2)}, ${y.toFixed(2)})`);
    notes.push(`the look turned back: holds left ${world.hands.left.holds ?? "nothing"}, right ${world.hands.right.holds ?? "nothing"}; the men's heads in the picture: ${menIn()}`);
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
    mouse.push(world.tick, { type: "down" });
    step(30);
    notes.push(`Tab back and the button down: holds left ${world.hands.left.holds ?? "nothing"}, right ${world.hands.right.holds ?? "nothing"}; the thing ${String(thing().where)} at (${thing().p.map((v) => v.toFixed(3)).join(", ")})`);
  }
  watch = true;
  const headOf = (man: (typeof MEN)[number]): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  /** The thing as the hand holds it on this tick. */
  const inHand = (): Thing => {
    const t = moreOf(world)[s].thing;
    return t ? { ...thing(), p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] } : thing();
  };
  /** The events of use the shop has sent out so far in this night ("use...."). */
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  return { night, returns, served0, notes, world, mouse, side: s, id: id!, thing, inHand, step, point, key, read, pinch, headOf, uses, up: () => mouse.push(world.tick, { type: "up" }), buy: (what: string) => void (buyNext = what) };
};

/** The button let go with the pointer on Sal's head: what became of the thing over the next `ticks`. */
const laid = (n: ReturnType<typeof served>, ticks: number) => {
  expect(n.point(n.headOf("Sal"), 20)).toBe(true);
  n.step(20);
  const from = n.inHand().p;
  n.up();
  let fastest = 0;
  for (let i = 0; i < ticks; i++) {
    const was = n.thing().p;
    n.step(1);
    fastest = Math.max(fastest, dist(n.thing().p, was) * config.clock.tickHz);
  }
  const t = n.thing();
  return { holds: n.world.hands[n.side].holds, asleep: t.asleep === true, upY: rot(t.q, [0, 1, 0])[1], fromShoulder: dist(t.p, shoulderOf(n.side, config)), went: dist(t.p, from), fastest, p: t.p };
};

beforeAll(async () => {
  await readTheList();
});

describe("the extinguisher is used after it was put back by the floor, turned (B10065)", () => {
  const CASES: { label: string; first: HandSide[]; hand: HandSide; before: string | null }[] = [
    { label: "served on the felt, no put-back before (the control)", first: [], hand: "right", before: null },
    { label: "by the floor, no put-back before (the control)", first: [], hand: "right", before: "whiskey_bottle" },
    { label: "by the floor, put back by the right hand, taken again by the right", first: ["right"], hand: "right", before: "whiskey_bottle" },
    { label: "by the floor, put back by the right hand, taken again by the left", first: ["right"], hand: "left", before: "whiskey_bottle" },
    { label: "by the floor, put back by the right and then by the left hand, taken again by the right", first: ["right", "left"], hand: "right", before: "whiskey_bottle" },
  ];
  for (const c of CASES) {
    it(`${c.label}: taken, the pin by the first squeeze, the nozzle on each man, the blast heard at each, laid within the arm, both hands free`, () => {
      const n = served("extinguisher", c.hand, [...c.first], c.before);
      const { world, side } = n;
      console.log(`B10065 ${c.label}: served ${n.served0.where} at (${n.served0.p.map((v) => v.toFixed(4)).join(", ")}), yaw ${n.served0.yaw.toFixed(1)} deg`);
      for (const r of n.returns) {
        console.log(`  put-back with the ${r.hand} hand chosen: taken by ${r.took ?? "NO HAND"}; lies ${r.where}${r.asleep ? " asleep" : " NOT asleep"} ${(r.off * 1000).toFixed(2)} mm from where it was served, yaw ${r.yaw.toFixed(1)} deg, up.y ${r.upY.toFixed(4)}, ${r.backTicks} ticks after the button's up`);
        expect(r.took, "the put-back's own take").not.toBeNull();
        expect(r.where).toBe(n.served0.where);
        expect(r.asleep).toBe(true);
        expect(r.off).toBeLessThan(0.001);
        expect(r.upY).toBeGreaterThan(0.999);
      }
      console.log(`  taken for use by the ${side} hand (the ${c.hand} hand chosen) at tick ${world.tick}`);
      for (const note of n.notes) console.log(`    ${note}`);
      const order = [...MEN, "Sal"] as const;
      const heard: string[][] = [];
      const soundsBefore = world.sound.events.length;
      for (const man of order) {
        expect(n.point(n.headOf(man), 30), `${man}'s head is in the picture`).toBe(true);
        n.step(40);
        n.point(n.headOf(man), 4);
        n.step(20);
        const t = n.inHand();
        const end = workingEnd(t)!;
        const to = off(n.headOf(man), end.at);
        const offDeg = deg(to, end.toward);
        expect(world.hands[side].holds).toBe(n.id);
        expect(offDeg, `the nozzle's line off ${man}'s head, degrees`).toBeLessThan(2);
        const usesBefore = n.uses().length;
        const open = n.pinch[side];
        n.key("tip", true);
        let closedOn = -1;
        for (let i = 0; i < 12; i++) {
          n.step(1);
          if (closedOn < 0 && n.pinch[side] === 1) closedOn = i;
        }
        n.key("tip", false);
        n.step(20);
        console.log(`  at ${man} (tick ${world.tick}): nozzle ${offDeg.toFixed(2)} deg off his head as drawn; T: pinch ${open.toFixed(2)} -> 1 on tick ${closedOn} -> ${n.pinch[side].toFixed(2)}; the shop heard ${n.uses().slice(usesBefore).join(" ") || "nothing"}`);
        expect(closedOn).toBeGreaterThanOrEqual(0);
        expect(world.hands[side].holds).toBe(n.id);
        heard.push(n.uses().slice(usesBefore));
      }
      const sounds = world.sound.events.slice(soundsBefore).filter((e) => e.action === "play" && String(e.id).startsWith("ext.")).map((e) => e.id);
      console.log(`  sounds asked to play: ${sounds.join(" ") || "none"}`);
      if (STREAM_ON_TREE) expect(heard).toEqual([[], ["use.extinguisher.blast.vince"], ["use.extinguisher.blast.donnie"], ["use.extinguisher.blast.sal"]]);
      const end = laid(n, 120);
      n.step(240);
      const t = n.thing();
      console.log(`  button up on Sal: laid ${end.fromShoulder.toFixed(3)} m from the shoulder (arm ${ARM_M} m), fastest ${end.fastest.toFixed(2)} m/s, up.y ${end.upY.toFixed(3)}; 240 ticks on: ${String(t.where)}${t.asleep ? " asleep" : " NOT asleep"}, holds left ${world.hands.left.holds ?? "nothing"}, right ${world.hands.right.holds ?? "nothing"}; wrist at most ${n.read.wristMost.toFixed(3)} m from the shoulder`);
      expect(end.holds).toBeNull();
      // BY THE FLOOR IT GOES BACK TO ITS PLACE BY THE FLOOR at the button's up (the mouse's return of what it took from there); from the felt it is laid within the arm
      const backOff = dist(t.p, n.served0.p);
      console.log(`  the end: ${String(t.where)} ${(backOff * 1000).toFixed(2)} mm from where it was served, up.y ${rot(t.q, [0, 1, 0])[1].toFixed(4)}, yaw ${((2 * Math.atan2(t.q[1], t.q[3]) * 180) / Math.PI).toFixed(1)} deg`);
      if (n.served0.where === "floor") {
        expect(String(t.where)).toBe("floor");
        expect(backOff).toBeLessThan(0.001);
        expect(rot(t.q, [0, 1, 0])[1]).toBeGreaterThan(0.999);
      } else expect(end.fromShoulder).toBeLessThan(ARM_M + 0.12);
      expect(world.hands.left.holds ?? null).toBeNull();
      expect(world.hands.right.holds ?? null).toBeNull();
      expect(t.asleep).toBe(true);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    });
  }
});
