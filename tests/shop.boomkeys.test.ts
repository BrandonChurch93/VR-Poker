// THE BOOMBOX'S KEYS (kit/13-SHOP.md, section 5: "Press play, stop, eject | It plays Donnie's tape"). The rule of
// each key was built (src/shop/items.ts); a hand could only work the boombox it HELD, by closing the index finger
// (play and stop in turn, no eject). Here: three keys on the top bar, pressed by a fingertip (src/shop/boomkeys.ts),
// drawn (src/shop/boomkeys3d.ts).
//
// THE ROWS. (1) where a fingertip is on a key and where it is on none. (2) the keys stand on the model as the shop
// draws it: a line cast down on each key's middle meets the bar's top at BOOM_KEYS.topY and not the handle. (3) the
// drawer: one shape a boombox, a key down under a fingertip, play down while the tape plays. (4) a whole night
// through every system (startNight, night.later): the boombox bought and served, a scripted wrist led so that the
// index fingertip comes down on play, then on stop, then on play and on eject; the shop's own word
// (world.shop.boomboxPlaying) and its events answer each.
// NOT ON NOTHING: row (4) holds that the tape is not playing before the first press, that the fingertip was off
// every key on the tick before each press, and that no hand holds the boombox.
// Asserted by ticks; no wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Thing, Vec3, World } from "../src/core/world";
import { BOUND } from "../src/hands/reach";
import { HAND } from "../src/hands/skeleton";
import { shoulderOf } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { BOOM_KEYS, BOOM_KEY_NAMES, keyAt, keyUnder, keysPressed, newKeysOn, type BoomKey } from "../src/shop/boomkeys";
import { BOOM_KEYS_MOST, BOOM_KEYS_NAME, buildBoomKeys } from "../src/shop/boomkeys3d";
import { buildShopKindMesh } from "../src/shop/props3d";
import { indexTipOf } from "../src/shop/touch";

const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
/** The shortest turn that lays the unit line `a` along the unit line `b`. */
const between = (a: Vec3, b: Vec3): Quat => {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  if (d < -0.999999) return [1, 0, 0, 0];
  const c: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const q: Quat = [c[0], c[1], c[2], 1 + d];
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
/** The middle of a key's top in the boombox's own space, the key up. */
const topOf = (key: BoomKey): Vec3 => [BOOM_KEYS.x[key], BOOM_KEYS.topY + BOOM_KEYS.upM, BOOM_KEYS.z];
/** A fingertip's middle resting on a key's top. */
const tipOn = (key: BoomKey): Vec3 => add(topOf(key), [0, HAND.tipRadius, 0]);

describe("the boombox's keys: where a fingertip is on one (src/shop/boomkeys.ts)", () => {
  it("(1) a fingertip resting on a key's top is on that key; between two keys, behind them, before them and a finger's width over them it is on none", () => {
    for (const key of BOOM_KEY_NAMES) {
      expect(keyAt(tipOn(key)), key).toBe(key);
      expect(keyAt(add(tipOn(key), [BOOM_KEYS.wideM / 2 - 0.001, 0, BOOM_KEYS.deepM / 2 - 0.001])), `${key}, its corner`).toBe(key);
      expect(keyAt(add(tipOn(key), [0, BOOM_KEYS.touchM + 0.001, 0])), `${key}, just over it`).toBeNull();
      expect(keyAt(add(tipOn(key), [0, 0.02, 0])), `${key}, a finger's width over it`).toBeNull();
      expect(keyAt(add(tipOn(key), [0, 0, BOOM_KEYS.deepM / 2 + 0.002])), `${key}, before it`).toBeNull();
      expect(keyAt(add(tipOn(key), [0, 0, -BOOM_KEYS.deepM / 2 - 0.002])), `${key}, behind it`).toBeNull();
    }
    const gap = (BOOM_KEYS.x.stop - BOOM_KEYS.x.play - BOOM_KEYS.wideM) / 2;
    expect(gap, "the keys stand apart").toBeGreaterThan(0.002);
    expect(keyAt(add(tipOn("play"), [BOOM_KEYS.wideM / 2 + gap, 0, 0])), "between play and stop").toBeNull();
    expect(keyAt(add(tipOn("stop"), [BOOM_KEYS.wideM / 2 + gap, 0, 0])), "between stop and eject").toBeNull();
  });

  it("(2) the keys stand on the boombox as the shop draws it: a line cast down on each key's middle meets the top bar within 2 mm of BOOM_KEYS.topY, on both tiers' models, and the keys are inside the thing's box across", () => {
    const want = KINDS.boombox.size;
    for (const rough of [false, true]) {
      const model = buildShopKindMesh("boombox", "boombox", { shape: "box", size: want, colour: KINDS.boombox.colour }, rough);
      model.updateMatrixWorld(true);
      // The fit of src/shop/draw3d.ts: the longest side of the table's kind, the foot on the box's foot.
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const centre = box.getCenter(new THREE.Vector3());
      const axis = want[0] >= want[1] && want[0] >= want[2] ? 0 : want[1] >= want[2] ? 1 : 2;
      const k = want[axis] / size.getComponent(axis);
      const middle: Vec3 = [centre.x * k, box.min.y * k + want[1] / 2, centre.z * k];
      const caster = new THREE.Raycaster();
      const told: string[] = [];
      for (const key of BOOM_KEY_NAMES) {
        const at = topOf(key);
        // The thing's own space to the model's: the model stands scaled by k with its middle on the thing's.
        const from = new THREE.Vector3((at[0] + middle[0]) / k, (0.5 + middle[1]) / k, (at[2] + middle[2]) / k);
        caster.set(from, new THREE.Vector3(0, -1, 0));
        const hits = caster.intersectObject(model, true);
        expect(hits.length, `${key}: the line meets the model (rough ${rough})`).toBeGreaterThan(0);
        const y = hits[0].point.y * k - middle[1];
        told.push(`${key} ${(y * 1000).toFixed(1)} mm`);
        expect(Math.abs(y - BOOM_KEYS.topY), `${key}: the first thing under the key's middle is the bar's top (rough ${rough}): ${(y * 1000).toFixed(1)} mm against ${BOOM_KEYS.topY * 1000}`).toBeLessThanOrEqual(0.002);
        expect(Math.abs(at[0]) + BOOM_KEYS.wideM / 2, `${key} is inside the box across`).toBeLessThan(want[0] / 2);
      }
      console.log(`MEASURED ${rough ? "rough" : "film"} model, scale ${k.toFixed(4)}: the top under each key's middle, over the thing's middle: ${told.join(", ")}; the bar's top by the row ${BOOM_KEYS.topY * 1000} mm`);
    }
  });
});

const boombox = (p: Vec3 = [0.35, 0.149, 0.86], q: Quat = [0, 0, 0, 1]): Thing => ({ id: "bought.9", kind: "boombox", p, q, where: "floor" }) as unknown as Thing;
const worldOf = (things: Thing[], playing: boolean, hands: unknown = undefined): World => ({ tick: 0, things: { list: things }, shop: { boomboxPlaying: playing }, hands }) as unknown as World;

describe("the boombox's keys, drawn (src/shop/boomkeys3d.ts)", () => {
  it("(3) one shape of 42 triangles a boombox, where the thing is; every key up with no finger and no tape; play down while the tape plays; no keys drawn with no boombox, and no shape made on a frame", () => {
    const parent = new THREE.Group();
    const keys = buildBoomKeys(parent);
    keys.draw(worldOf([], false));
    expect(keys.last().shown).toEqual([]);
    // The shapes are made when the drawer is put up and none on a frame (tests/shop.vr-and-perf.test.ts counts what
    // a frame makes); with no boombox in the room none of them is drawn.
    expect(parent.children.length, "the shapes made when the drawer is put up").toBe(BOOM_KEYS_MOST);
    expect(parent.children.filter((c) => c.visible).length, "no keys are drawn before a boombox is in the room").toBe(0);
    const t = boombox();
    keys.draw(worldOf([t], false));
    expect(keys.last().shown).toEqual([{ thing: "bought.9", down: [] }]);
    expect(parent.children.filter((c) => c.visible).length, "one boombox, one shape drawn").toBe(1);
    const mesh = parent.children.find((c) => c.visible) as THREE.Mesh;
    expect(mesh.name).toBe(BOOM_KEYS_NAME);
    expect(mesh.visible).toBe(true);
    expect(mesh.position.toArray()).toEqual(t.p);
    const g = mesh.geometry;
    expect((g.index ? g.index.count : g.getAttribute("position").count) / 3, "triangles").toBe(42);
    const topY = (): number => {
      g.computeBoundingBox();
      return g.boundingBox!.max.y;
    };
    expect(topY(), "the keys' tops, all up").toBeGreaterThanOrEqual(BOOM_KEYS.topY + BOOM_KEYS.upM);
    expect(topY()).toBeLessThan(BOOM_KEYS.topY + BOOM_KEYS.upM + 0.001);
    keys.draw(worldOf([t], true));
    expect(keys.last().shown).toEqual([{ thing: "bought.9", down: ["play"] }]);
    // The play key's own corners are lower by upM - downM; the other two keys stand as they stood.
    const p = g.getAttribute("position");
    let playTop = -Infinity;
    let otherTop = -Infinity;
    for (let i = 0; i < p.count; i++) {
      if (Math.abs(p.getX(i) - BOOM_KEYS.x.play) <= BOOM_KEYS.wideM / 2 + 1e-6) playTop = Math.max(playTop, p.getY(i));
      else otherTop = Math.max(otherTop, p.getY(i));
    }
    expect(playTop, "the play key's top, down").toBeLessThan(BOOM_KEYS.topY + BOOM_KEYS.downM + 0.001);
    expect(otherTop, "the other keys' tops, up").toBeGreaterThanOrEqual(BOOM_KEYS.topY + BOOM_KEYS.upM);
    keys.draw(worldOf([], true));
    expect(mesh.visible, "the boombox gone, its keys are not drawn").toBe(false);
    expect(keys.last().made, "no shape was made on a frame").toBe(BOOM_KEYS_MOST);
    expect(parent.children.length).toBe(BOOM_KEYS_MOST);
    keys.dispose();
    expect(parent.children.length).toBe(0);
  });
});

describe("a fingertip presses the keys of the boombox Sal served, a whole night (kit/13-SHOP.md, section 5)", () => {
  it("(4) the right index fingertip comes down on play: the tape plays (use.boombox.play); on stop: it stops (use.boombox.stop); on play again and then on eject: it stops; a fingertip that stays on a key presses once", () => {
    const side: HandSide = "right";
    const night = startNight({ preset: "night.later" });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    /** The wrist asked for from step `from` on: led from where it was, straight, over `over` steps. */
    let lead: { from: number; over: number; p: Vec3; q: Quat; p0: Vec3; q0: Quat } | null = null;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:boombox");
        if (lead && n >= lead.from) {
          const u = Math.min(1, (n - lead.from + 1) / lead.over);
          const sign = lead.q0[0] * lead.q[0] + lead.q0[1] * lead.q[1] + lead.q0[2] * lead.q[2] + lead.q0[3] * lead.q[3] < 0 ? -1 : 1;
          const q = lead.q0.map((a, i) => a + (sign * lead!.q[i] - a) * u) as Quat;
          const l = Math.hypot(q[0], q[1], q[2], q[3]);
          inputs.hands[side].wrist = { p: lead.p0.map((a, i) => a + (lead!.p[i] - a) * u) as Vec3, q: q.map((a) => a / l) as Quat };
        }
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const known = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !known.has(x.id) && x.kind === "boombox");
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the boombox was served in 2,400 ticks").not.toBeNull();
    night.engine.step(60);
    const thing = (): Thing => world.things.list.find((t) => t.id === id) as Thing;
    expect(world.shop.boomboxPlaying, "no tape plays before the first press").toBe(false);
    const eventsOf = (): string[] => night.set.shop.dispatchedEvents().map((e) => e.event).filter((e) => e.startsWith("use.boombox."));
    expect(eventsOf(), "no event of the boombox before the first press").toEqual([]);
    /** Leads the wrist so that the index fingertip stands `over` metres over a key's top, the finger pointing down. */
    const leadTo = (key: BoomKey, over: number, steps: number): void => {
      const hand = world.hands[side];
      const off = indexTipOf(side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, hand.pinch, hand.curl);
      const q = between([off[0] / len(off), off[1] / len(off), off[2] / len(off)], [0, -1, 0]);
      const t = thing();
      const tip = add(t.p as Vec3, turn(t.q as Quat, add(tipOn(key), [0, over, 0])));
      lead = { from: n, over: steps, p: sub(tip, turn(q, off)), q, p0: [...hand.wrist.p] as Vec3, q0: [...hand.wrist.q] as Quat };
      night.engine.step(steps + 4);
    };
    const told: string[] = [];
    let farthest = 0;
    const press = (key: BoomKey): { playing: boolean; events: string[] } => {
      // Over the key, a hand's breadth up: on no key. Then down onto it, and up again.
      leadTo(key, 0.08, 90);
      expect(keyUnder(world, side), `before the press of ${key} the fingertip is on no key`).toBeNull();
      const was = eventsOf().length;
      const tickWas = world.tick;
      leadTo(key, 0, 40);
      const under = keyUnder(world, side);
      expect(under, `the fingertip is on ${key} (the boombox at ${thing().p.map((x) => x.toFixed(3)).join(" ")})`).toEqual({ thing: id, key });
      expect(world.hands[side].holds ?? null, "the hand holds nothing").toBeNull();
      // It stays on the key: no second press.
      night.engine.step(30);
      const events = eventsOf().slice(was);
      // A MEASURE, not a row: how far the wrist is from the right shoulder's place over the seat while the key is down.
      farthest = Math.max(farthest, len(sub(world.hands[side].wrist.p as Vec3, shoulderOf(side))));
      told.push(`${key}: pressed within ${world.tick - tickWas - 30} ticks of the lead down, playing ${world.shop.boomboxPlaying}, events [${events.join(", ")}]`);
      const got = { playing: world.shop.boomboxPlaying === true, events };
      leadTo(key, 0.08, 40);
      return got;
    };
    const play = press("play");
    const stop = press("stop");
    const again = press("play");
    const eject = press("eject");
    console.log(`MEASURED the wrist on a key is ${farthest.toFixed(3)} m at the most from the right shoulder's place over the seat (${shoulderOf(side).map((x) => x.toFixed(2)).join(" ")}); the arm's two bones are ${BOUND.armM} m: the player bends ${(farthest - BOUND.armM).toFixed(3)} m or more toward the floor to press. In a headset: UNKNOWN.`);
    console.log(`MEASURED the boombox served at ${thing().p.map((x) => x.toFixed(3)).join(" ")} (where ${String((thing() as unknown as { where?: string }).where)}); ${told.join("; ")}`);
    expect(play, "play").toEqual({ playing: true, events: ["use.boombox.play"] });
    expect(stop, "stop").toEqual({ playing: false, events: ["use.boombox.stop"] });
    expect(again, "play again").toEqual({ playing: true, events: ["use.boombox.play"] });
    expect(eject.playing, "eject stops the tape").toBe(false);
    const heard = night.set.shop.heardByHands().map((h) => JSON.stringify(h)).filter((s) => s.includes("boombox"));
    expect(heard.length, `the shop heard four uses of the boombox from the hands: ${heard.join(" ")}`).toBe(4);
    // The pure reading: a fingertip that stays on a key presses once, and play pressed while the tape plays is no use.
    const on = newKeysOn();
    expect(keysPressed(world, on), "the fingertip is off every key now").toEqual([]);
  }, 120000);
});
