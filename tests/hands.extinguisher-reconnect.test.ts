// Drive controllers or WebXR joints, not the world. Only a full session
// break takes the fan from the other hand. Its five cards must still return.
import type { GameEvent } from "../src/game/events";
import { extinguisherSkin } from "./helpers/extinguisher-skin";
import { jointsOf, shownCurls } from "../src/hands/skeleton";
import { jointSession, type HandLoss } from "./helpers/joint-session";

import { scriptFor } from "../src/hands/player-script";
import { createRandom } from "../src/core/random";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { emulatedController } from "../tools/emulator/controllers-map";
import { FAN_ID } from "../src/scenes/table/queries";
import { handOf } from "../src/scenes/table/cards";
import { roomBlastShare } from "../src/scenes/room/effects";
import { usePieces } from "../src/shop/uses";
import * as THREE from "three";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandSide, type Pose, type Quat, type Thing, type Vec3 } from "../src/core/world";

import { add, dist, norm, qConj, qMul, qSlerp, rot, scale, sub } from "../src/hands/math";
import { graspPose, restPose } from "../src/hands/poses";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST, controllerHands, type ControllerState } from "../src/hands/sources/controllers";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { workingEnd } from "../src/shop/things";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN = ["Sal", "Vince", "Donnie"] as const;
const SEAT: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];

const gripFor = (wrist: Pose): Pose => ({ p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q });
const fromTo = (a: Vec3, b: Vec3): Quat => {
  const u = norm(a);
  const v = norm(b);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(u[0], u[1], u[2]),
    new THREE.Vector3(v[0], v[1], v[2]),
  );
  return [q.x, q.y, q.z, q.w];
};

const played = async (item: string, side: HandSide, trade: boolean, loss?: HandLoss) => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const world = night.engine.world;

  const head: Pose = { p: [SEAT[0], SEAT[1], SEAT[2]], q: [0, 0, 0, 1] };
  const want: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const ctrl: Record<HandSide, ControllerState> = {
    left: { grip: gripFor(want.left), trigger: 0, squeeze: 0 },
    right: { grip: gripFor(want.right), trigger: 0, squeeze: 0 },
  };
  const hands = scriptedHands(config, tablePort, createRandom(world.seed), [], { fingersOnly: true });
  const fan: HandSide = side === "left" ? "right" : "left";
  let manual = false,
    buying = false;
  const source = controllerHands(() => ({ head, left: ctrl.left, right: ctrl.right }), stillInputs(0, config));
  const xr = loss ? await jointSession(side, loss, () => night.engine.lastInputs ?? null) : null;

  /** The pinch the controller's trigger gave the game on the last tick (the shop reads the source's own: src/shop/hears.ts). */
  let given = 0;
  night.setSource({
    name: xr ? "tracked" : source.name,
    at(tick, w) {
      const h = hands.at(tick, w);
      if (!xr) ctrl[fan] = emulatedController(h.hands[fan]);
      if (!manual) {
        if (!xr) ctrl[side] = emulatedController(h.hands[side]);
        want[side] = h.hands[side].wrist;
        head.p = h.head.p;
        head.q = h.head.q;
      }
      const readJoints = (session: NonNullable<typeof xr>) => {
        const joints = { left: h.hands.left.joints!, right: h.hands.right.joints! };
        if (manual) {
          const curl = ctrl[side].squeeze ? 0.95 : 0.1;
          joints[side] = jointsOf(side, want[side], ctrl[side].trigger, [0.05, 0.1, curl, curl, curl]);
        }
        return session.read(tick, w, head, joints, manual && ctrl[side].grip === null);
      };
      const i = xr ? readJoints(xr) : source.at(tick, w);
      const presses = [...i.presses];
      if (buying) {
        presses.push(`shop.buy:${item}`);
        buying = false;
      }

      given = i.hands[side].pinch;
      return { ...i, presses };
    },
  });
  let id: string | null = null;
  const accepted: Extract<GameEvent, { kind: "move" }>[] = [];
  const usesNow = () =>
    night.set.shop
      .dispatchedEvents()
      .map((d) => d.event)
      .filter((e) => e.startsWith("use.extinguisher"));
  const mine = () => handOf(world.things, "You");
  const pend = () => world.game.pending?.actor + ":" + world.game.pending?.what;
  let guard = false,
    stopped = 0,
    since = 0,
    keepEmpty = false,
    cleared = 0;
  const swaps: number[] = [];
  let expected = 1,
    fresh = 0;
  const rearm = () => {
    expect(cleared).toBe(stopped + 3 * config.clock.tickHz);
    fresh = world.tick + 1;
    expected++;
  };
  const trackStop = (loss = true) => {
    since = world.shop.blast!.since;
    stopped = world.tick + 1;
    keepEmpty = loss;
    cleared = 0;
    fresh = 0;
  };
  const permit = () => {
    keepEmpty = false;
  };
  const tick1 = () => {
    night.engine.step(1);
    for (const e of world.game.happenings)
      if (e.kind === "move" && e.seat === "You") {
        accepted.push(e);
      }
    for (const e of world.game.happenings) if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
    if (fresh) {
      expect(world.shop.blast).toEqual({ since: fresh, until: null });
      expect(usePieces(world, world.tick, () => {}).blast).toBe(true);
      expect(usesNow()).toEqual(Array(expected).fill("use.extinguisher.blast.vince"));
    } else if (stopped) {
      const t = world.tick,
        b = world.shop.blast;
      expect(usesNow()).toEqual(Array(expected).fill("use.extinguisher.blast.vince"));
      expect(!!b).toBe(t < stopped + 3 * config.clock.tickHz);
      if (b) {
        expect(cleared).toBe(0);
        expect(b).toEqual({ since, until: stopped });
      } else if (!cleared) {
        cleared = t;
      }
      const shown = usePieces(world, t, () => {});
      expect(shown.blast).toBe(false);
      const fade = Math.max(0, 1 - (t - stopped) / (3 * config.clock.tickHz));
      expect(roomBlastShare(world, t)).toBeCloseTo(fade, 8);
      expect(shown.cloud).toBeCloseTo(Math.min(1, (stopped - since) / (1.2 * config.clock.tickHz)) * fade * fade, 8);
      if (t >= stopped + 3 * config.clock.tickHz) expect(shown.cloud).toBe(0);
      if (keepEmpty) {
        expect(world.hands[side].holds).toBeNull();
        expect(world.things.list.find((t) => t.id === id)!.heldBy).toBeNull();
      }
      expect(world.things.list.filter((t) => t.kind === item).map((t) => t.id)).toEqual([id]);
    }
    if (guard) {
      expect(mine().map((c) => c.id)).toEqual(original);
      if (xr?.ended()) {
        expect(world.hands[fan].holds).toBeNull();
        expect(mine().every(c => !c.heldBy)).toBe(true);
      } else {
        expect(world.hands[fan].holds).toBe(FAN_ID);
        expect(mine().filter((t) => t.heldBy === fan)).toHaveLength(5);
      }
    }
  };
  const wait = (ok: () => boolean, tag: string) => {
    for (let i = 0; i < 3300 && !ok(); i++) tick1();
    expect(ok(), tag).toBe(true);
  };
  const play = (...steps: ScriptStep[]) => {
    hands.add(steps);
    tick1();
    wait(() => hands.idle(), steps[0].do);
  };
  wait(() => pend() === "You:ante", "ante");
  play(...scriptFor(config, tablePort, world, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => pend() === "You:turn", "first turn");
  play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
  play({ do: "knock", hand: side }, { do: "rest", hand: side });
  wait(() => pend() === "You:draw", "draw");
  if (!trade) {
    play({ do: "knock", hand: side }, { do: "rest", hand: side });
    wait(() => pend() === "You:turn", "next turn");
  }
  const original = mine().map((c) => c.id);
  expect(original).toHaveLength(5);
  guard = true;
  expect(world.game.view!.seats.You.stacks).toBe(19);
  buying = true;
  wait(() => !!world.things.list.find((t) => t.kind === item && t.data.bought && t.asleep), "served");
  expect(world.game.view!.seats.You.stacks).toBe(15);
  id = world.things.list.find((t) => t.kind === item && t.data.bought)!.id;
  manual = true;
  const script = () => {
    manual = false;
    guard = false;
  };
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const feltY = tablePort.layout(world).feltY;
  /** The can as the hand holds it on this tick. */
  const inHand = (): Pose => moreOf(world)[side].thing ?? thing();
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) tick1();
  };
  /** The controller goes to a wrist's pose, and the head to a place, over `ticks`. */
  const go = (to: Pose, ticks: number, headTo: Vec3 = head.p) => {
    const from = want[side];
    const h0: Vec3 = [head.p[0], head.p[1], head.p[2]];
    for (let i = 1; i <= ticks; i++) {
      const u = i / ticks;
      const s = u * u * (3 - 2 * u);
      want[side] = {
        p: [
          from.p[0] + (to.p[0] - from.p[0]) * s,
          from.p[1] + (to.p[1] - from.p[1]) * s,
          from.p[2] + (to.p[2] - from.p[2]) * s,
        ],
        q: qSlerp(from.q, to.q, s),
      };
      head.p = [h0[0] + (headTo[0] - h0[0]) * s, h0[1] + (headTo[1] - h0[1]) * s, h0[2] + (headTo[2] - h0[2]) * s];
      ctrl[side] = { ...ctrl[side], grip: gripFor(want[side]) };
      step(1);
    }
  };
  const set = (what: Partial<ControllerState>) => {
    ctrl[side] = { ...ctrl[side], ...what };
  };
  const headOf = (man: (typeof MEN)[number]): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  /** The nozzle and its way in the room, as the hand holds the can on this tick. */
  const nozzle = () => {
    const t = inHand();
    return workingEnd({ ...thing(), p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] })!;
  };
  /** The wrist's turn, its place kept, at which the nozzle's line is on a place: the least turn from where it is. */
  const turnedOn = (to: Vec3): Pose => {
    const now = world.hands[side].wrist;
    const end = nozzle();
    const atL = rot(qConj(now.q), sub(end.at, now.p));
    const towardL = rot(qConj(now.q), end.toward);
    let q = want[side].q;
    for (let i = 0; i < 4; i++) q = qMul(fromTo(rot(q, towardL), sub(to, add(want[side].p, rot(q, atL)))), q);
    return { p: want[side].p, q };
  };
  const uses = (): string[] =>
    night.set.shop
      .dispatchedEvents()
      .map((d) => d.event)
      .filter((e) => e.startsWith("use."));
  return {
    xr,
    rearm,
    swaps,
    trackStop,
    permit,
    accepted,
    fan,
    script,
    play,
    wait,
    mine,
    pend,
    world,
    side,
    id,
    thing,
    inHand,
    feltY,
    step,
    go,
    set,
    headOf,
    turnedOn,
    uses,
    want,
    given: () => given,
  };
};

beforeAll(async () => {
  await readTheList();
});

afterEach(() => vi.unstubAllGlobals());

for (const mode of ["call", "trade", "trade-repress", "joint", "source", "session"] as const)
  for (const hand of ["right", "left"] as const)
    it(`stops a ${hand}-hand spray on loss, ignores a closed return and resumes poker: ${mode}`, async () => {
      const trade = mode !== "call",
        repeat = mode === "trade-repress" || mode === "source";
      const item = "extinguisher";
      const lossKind = mode === "joint" || mode === "source" || mode === "session" ? mode : undefined;
      const n = await played(item, hand, trade, lossKind);
      const pinch = (shut: boolean) => {
        if (!n.xr) expect(n.given()).toBe(shut ? 1 : 0);
        else if (shut) expect(n.given()).toBeGreaterThanOrEqual(0.7);
        else expect(n.given()).toBeLessThanOrEqual(0.4);
      };
      const { world, side, fan, play, wait, pend, mine } = n;
      const ids = mine().map((c) => c.id),
        total = world.game.view!.totalDollars;
      const shape = tablePort.shape(world, n.id)!;
      const S = shoulderOf(side, config);
      const skin = extinguisherSkin(false);
      const probe = (stage: string) => {
        const h = world.hands[hand];
        expect(h.holds).toBe(n.id);
        const p = skin(hand, shownCurls(h.pinch, h.curl), moreOf(world)[hand].thingInHand!);
        const dot = p.pads[0].n.dot(p.pads[2].n);
        expect(p.deepest, stage).toBeLessThanOrEqual(0.0001);
        expect(dot, stage).toBeLessThan(-0.5);
        return p.pads[1].lever;
      };
      const take = (closed = false) => {
        const current = tablePort.shape(world, n.id)!;
        const pose = graspPose(side, config, current),
          past = dist(pose.p, S) - (ARM_M - 0.06);
        const lean: Vec3 = past > 0 ? scale(norm([pose.p[0] - S[0], 0, pose.p[2] - S[2]]), past) : [0, 0, 0];
        expect(Math.hypot(...lean)).toBeLessThan(0.45);
        if (closed) {
          n.want[side] = pose;
          n.set({ grip: gripFor(pose), trigger: 1, squeeze: 1 });
          n.step(75);

          expect(world.hands[side].tracked).toBe(true);
          pinch(true);
          expect(world.hands[side].holds).toBeNull();
          if (trade) {
            n.set({ squeeze: 0 });
            n.step(18);
            pinch(true);
            n.set({ squeeze: 1 });
            n.step(18);
            pinch(true);
            n.set({ trigger: 0 });
            n.step(18);
            pinch(false);
          }
          n.set({ trigger: 0, squeeze: 0 });
          n.step(18);
          n.permit();
        } else {
          n.go(
            { p: [n.want[side].p[0], pose.p[1] + 0.16, n.want[side].p[2]], q: pose.q },
            30,
            add(SEAT, scale(lean, 0.5)),
          );
          n.go({ p: add(pose.p, [0, 0.16, 0]), q: pose.q }, 30, add(SEAT, lean));
          n.go(pose, 24);
        }
        n.set({ squeeze: 1, trigger: trade && closed ? 1 : 0 });
        n.step(30);
        expect(world.hands[side].holds).toBe(n.id);
        const carried: Vec3 = [S[0] - 0.02, n.feltY + shape.halfHeight + 0.09, S[2] - 0.36];
        n.go({ p: add(n.want[side].p, sub(carried, n.inHand().p)), q: n.want[side].q }, 50, SEAT);
        n.step(10);
        if (trade && closed) {
          pinch(true);
          expect(probe("trigger through retake")).toBeLessThan(0.001);
          n.set({ trigger: 0 });
          n.step(12);
        }
        expect(probe(closed ? "regrip" : "first grip")).toBeGreaterThan(0.004);
      };
      take();
      const turn = () => {
        n.go(n.turnedOn(n.headOf("Vince")), 30);
        n.step(10);
        n.go(n.turnedOn(n.headOf("Vince")), 8);
        n.step(10);
      };
      turn();
      n.set({ trigger: 1 });
      n.step(12);
      expect(world.shop.blast).toBeNull();
      n.set({ trigger: 0 });
      n.step(12);
      turn();
      n.set({ trigger: 1 });
      n.step(12);
      expect(world.shop.blast?.until).toBeNull();
      expect(n.uses()).toEqual(["use.extinguisher.blast.vince"]);
      expect(probe("blast")).toBeLessThan(0.001);
      expect(usePieces(world, world.tick, () => {}).blast).toBe(true);
      const loss = world.tick;
      n.trackStop();
      if (mode === "session") {
        await n.xr!.reconnect();
        expect(world.tick).toBe(loss);
      } else n.set({ grip: null });
      n.step(1);
      expect(world.hands[side].tracked).toBe(false);
      expect(world.hands[side].holds).toBeNull();
      expect(world.shop.blast?.until).toBe(loss + 1);
      n.step(44);
      expect(n.thing().where).toBe("table");
      wait(() => n.thing().asleep, "asleep");
      take(true);
      expect(n.uses()).toHaveLength(1);
      if (repeat) {
        turn();
        expect(n.uses()).toHaveLength(1);
        expect(world.shop.blast).toBeNull();
        n.rearm();
        n.set({ trigger: 1 });
        n.step(35);
        expect(probe("repress")).toBeLessThan(0.001);
        n.trackStop(false);
        n.set({ trigger: 0 });
        n.step(12);
        expect(probe("released again")).toBeGreaterThan(0.004);
        n.step(175);
      }
      n.set({ squeeze: 0, trigger: 0 });
      n.step(90);
      expect(world.hands[side].holds).toBeNull();
      expect(n.uses()).toHaveLength(repeat ? 2 : 1);
      expect(world.shop.blast).toBeNull();
      n.go(restPose(side, config), 45);
      n.step(8);
      n.script();
      if (mode === "session") {
        play({ do: "drop", hand: fan }, { do: "rest", hand: fan });
        wait(() => mine().every(c => !c.heldBy && c.asleep && !c.data.path), "returned row");
        play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
        expect(mine().filter(c => c.heldBy === fan)).toHaveLength(5);
        expect(mine().map(c => c.id)).toEqual(ids);
      }
      if (trade) {
        expect(pend()).toBe("You:draw");
        expect(n.swaps).toEqual([]);
        const slot = 1,
          discard = mine()[slot];
        play({ do: "pull", hand: side, card: slot });
        expect(world.hands[side].holds).toBe(discard.id);
        play({ do: "put", hand: side, at: [-0.07, 0.085] }, { do: "rest", hand: side });
        wait(
          () =>
            n.swaps.length === 1 &&
            world.game.view?.stage === "after_draw" &&
            mine().length === 5 &&
            mine().every((c) => !c.data.path),
          "replacement",
        );
        expect(discard.data.spot).toBe("discards");
        expect(n.swaps).toEqual([1]);
        expect(mine()[slot].id).toBe("card.33");
        ids[slot] = "card.33";
        expect(mine().map((c) => c.id)).toEqual(ids);
        wait(() => pend() === "You:turn", "next turn");
      }
      if (trade || fan === "left") {
        play({ do: "put", hand: fan, at: [fan === "left" ? -0.08 : 0.08, 0.418] }, { do: "rest", hand: fan });
        wait(() => mine().every((c) => !c.heldBy && c.asleep && !c.data.path), "row");
        play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
      }
      expect(mine().map((c) => c.id)).toEqual(ids);
      const before = n.accepted.length,
        cost = world.game.view!.toCallStacks;
      expect(pend()).toBe("You:turn");
      expect(cost).toBe(2);
      expect(before).toBe(1);
      play(...scriptFor(config, tablePort, world, { do: "push_stacks", stacks: cost }, true)!);
      wait(() => n.accepted.length > before && pend() !== "You:turn", "next bet");
      expect(n.accepted.length).toBe(before + 1);
      expect(n.accepted.at(-1)).toMatchObject({ move: "call", stacks: 2, dollars: 20, stacksSlidBack: 0 });
      expect(pend()).toBe("Vince:turn");
      expect(world.game.view!.seats.You.stacks).toBe(13);
      expect(total).toBe(800);
      expect(mine().map((c) => c.id)).toEqual(ids);
      expect(mine().every((c) => c.heldBy === "right")).toBe(true);
      expect(n.swaps).toEqual(trade ? [1] : [0]);
      expect(world.game.view!.totalDollars).toBe(total);
      expect(n.uses()).toHaveLength(repeat ? 2 : 1);
    }, 120000);
