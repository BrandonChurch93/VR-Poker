// SHIFT AND T ON EACH OF THREE SERVED BOOMBOXES, FIRST TAKE (the lead's B9701 and B9709, Dec 16, 2026: "do the
// proposed real Eject reach after red tests. Keep box 1 and T working, and check both hands where feasible;
// preserve failed presses if there really is no free path, no auto-open").
//
// MEASURED before the change (lead/b9652-table-controls 63e5385a with the pointer's mend 8c9525d1, night.later,
// seed 1987; on the built page by real pointer and keys, /tmp/clip/page/w2.out, and here): three boomboxes lie
// at (0.352, 0.149, 0.860), (-0.334, 0.149, 0.860) and (0.700, 0.149, 0.480). Taken once and sat back with:
// the first (right hand, -172 degrees round in the hand) Shift and T opens the door; the second (left hand,
// -6 degrees) and the third (right hand, 73 degrees) it does nothing: no fingertip comes onto a key. T plays
// and stops each. `eject` (src/hands/sources/mouse.ts) reckons its ways in the room and reads "toward you"
// from the hand's turn, not from how the boombox is turned.
// The bars of one press are those of tests/hands.mouse-boombox-eject.test.ts; which way the finger takes and
// how near the two hands come are printed as measures.
// (bought, lookAtIt, take, watch and their helpers are those of that file but for the three buys and the side of the look.)
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { jointsOf } from "../src/hands/skeleton";
import { builtHandPose, headLean } from "../src/hands/built";
import { SLEEVE, elbowFor, shoulderOf } from "../src/hands/sleeve";
import { BOOM_CLEAR, EJECT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { BOOM_DOOR, doorShareOf } from "../src/shop/boomdoor";
import { BOOM_KEYS, keyUnder } from "../src/shop/boomkeys";
import { readTheList } from "../src/sound/testing/listread";

const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
/** The arm, and the farthest the reach lets a wrist go from the shoulder (src/hands/reach.ts, BOUND), metres. */
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const BOUND_M = BOUND.reachM + BOUND.leanMostM;
/** The most ticks the three serves may take (a fixture's bound, not the shop's clock). */
const SERVE_MOST = 2400 * 3;

/** Three boomboxes bought ten ticks apart and at rest by the floor; `nth` (from 0) is the one these rows take. */
const bought = (nth = 0) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30 || n === 40 || n === 50) i.presses.push("shop.buy:boombox");
      n++;
      return i;
    },
  });
  const mine = (): Thing[] => world.shop.bought.map((row) => world.things.list.find((t) => t.data?.bought === row.uid)).filter((t): t is Thing => !!t);
  const box = () => mine()[nth];
  const read = { stepMost: 0, stepAt: -1, wristMost: 0, wristAt: -1, headMost: 0 };
  let last: Vec3 | null = null;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const t = box();
      if (!t) continue;
      const side = world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
      const inHand = side ? moreOf(world)[side].thing : null;
      const p: Vec3 = inHand ? [inHand.p[0], inHand.p[1], inHand.p[2]] : [t.p[0], t.p[1], t.p[2]];
      if (last && t.asleep !== undefined) {
        const d = dist(p, last);
        if (side && d > read.stepMost) {
          read.stepMost = d;
          read.stepAt = world.tick;
        }
      }
      last = p;
      const head = world.hands.head.p;
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      for (const hand of ["left", "right"] as const) {
        const S = shoulderOf(hand, config);
        const far = dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
        if (side === hand && far > read.wristMost) {
          read.wristMost = far;
          read.wristAt = world.tick;
        }
      }
    }
  };
  let x = -0.9;
  let y = 0.95;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const top = (): Vec3 => {
    const t = box()!;
    return [t.p[0], t.p[1] + 0.149, t.p[2]];
  };
  const inPicture = (at: Vec3): boolean => {
    const s = mouse.screenOf(at);
    return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  };
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  const sounds = (): string[] => world.sound.events.filter((e) => e.action === "play").map((e) => e.id);
  const ready = () => mine().length === 3 && mine().every((t) => t.asleep && t.where === "floor");
  while (world.tick < SERVE_MOST && !ready()) step(1);
  if (!ready()) throw new Error(`three boomboxes not at rest by the floor by tick ${SERVE_MOST}`);
  step(60);
  return { world, mouse, step, go, key, top, box, inPicture, uses, sounds, read, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }) };
};

/** The look: a drag on empty space from the picture's upper left to its lower right, to the look's own limits. */
const lookAtIt = (n: ReturnType<typeof bought>) => {
  const side = n.box()!.p[0] < 0 ? -1 : 1;
  n.go(-0.9 * side, 0.95, 5);
  n.down();
  n.step(2);
  n.go(0.9 * side, -0.95, 20);
  n.up();
  n.step(5);
};
/** The pointer on it, E, the press: the hand that took it. */
const take = (n: ReturnType<typeof bought>) => {
  const s = n.mouse.screenOf(n.top())!;
  n.go(s[0], s[1], 20);
  n.step(10);
  n.key("lean", true);
  n.step(60);
  const leaned = n.mouse.screenOf(n.top());
  if (leaned) n.go(leaned[0], leaned[1], 6);
  n.step(20);
  n.down();
  n.step(120);
  const id = n.box()!.id;
  return n.world.hands.right.holds === id ? ("right" as const) : n.world.hands.left.holds === id ? ("left" as const) : null;
};


type Night = ReturnType<typeof bought>;
const otherOf = (side: HandSide): HandSide => (side === "right" ? "left" : "right");
/** Shift and T, down now and up `upAfter` ticks later. */
const shiftT = (n: Night, down: boolean) => n.mouse.push(n.world.tick, { type: "key", code: code("tip"), down, shift: true });
const tapeSounds = (n: Night, from = 0): string[] => n.sounds().slice(from).filter((id) => id.startsWith("tape."));
/** The least way between the middles of the joints of the two hands as the world has them, metres. */
const handsApart = (n: Night): number => {
  const a = jointsOf("left", n.world.hands.left.wrist, n.world.hands.left.pinch, n.world.hands.left.curl);
  const b = jointsOf("right", n.world.hands.right.wrist, n.world.hands.right.pinch, n.world.hands.right.curl);
  let least = Infinity;
  for (let i = 0; i + 6 < a.length; i += 7) for (let k = 0; k + 6 < b.length; k += 7) least = Math.min(least, Math.hypot(a[i] - b[k], a[i + 1] - b[k + 1], a[i + 2] - b[k + 2]));
  return least;
};
/**
 * `ticks` ticks read one at a time: which keys a fingertip was on and for how long, how often a fingertip CAME
 * ONTO a key (what the shop hears), how far the boombox in the hand went while a fingertip was on a key and over
 * the whole of it, the pressing wrist's farthest from its leaned shoulder, the least way between the two hands.
 */
const watch = (n: Night, held: HandSide, ticks: number, each?: (i: number) => void) => {
  const by = otherOf(held);
  const at0 = moreOf(n.world)[held].thing;
  const start: Vec3 | null = at0 ? [at0.p[0], at0.p[1], at0.p[2]] : null;
  const read = { keys: new Set<string>(), onTicks: 0, comings: 0, firstOn: -1, lastOn: -1, movedOnM: 0, movedM: 0, endM: 0, farM: 0, apartM: Infinity, byMovedM: 0, backAt: -1, heldTurnDeg: 0, heldStepM: 0, heldFarM: 0 };
  const by0: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
  let heldWas = { p: [...n.world.hands[held].wrist.p] as Vec3, q: [...n.world.hands[held].wrist.q] };
  let was = false;
  let onAt: Vec3 | null = null;
  for (let i = 0; i < ticks; i++) {
    each?.(i);
    n.step(1);
    const mine = keyUnder(n.world, held);
    const his = keyUnder(n.world, by);
    if (mine) read.keys.add(`${held}:${mine.key}`);
    if (his) read.keys.add(`${by}:${his.key}`);
    const on = !!mine || !!his;
    const t = moreOf(n.world)[held].thing;
    if (on) {
      read.onTicks++;
      if (read.firstOn < 0) read.firstOn = i;
      read.lastOn = i;
      if (!was) {
        read.comings++;
        onAt = t ? [t.p[0], t.p[1], t.p[2]] : null;
      }
      if (t && onAt) read.movedOnM = Math.max(read.movedOnM, dist(t.p as Vec3, onAt));
    }
    was = on;
    if (t && start) read.movedM = Math.max(read.movedM, dist(t.p as Vec3, start));
    read.endM = t && start ? dist(t.p as Vec3, start) : Infinity;
    // (the carrying wrist: its most turn and its most way in a tick, and its farthest from its leaned shoulder)
    const w = n.world.hands[held].wrist;
    read.heldTurnDeg = Math.max(read.heldTurnDeg, (2 * Math.acos(Math.min(1, Math.abs(w.q[0] * heldWas.q[0] + w.q[1] * heldWas.q[1] + w.q[2] * heldWas.q[2] + w.q[3] * heldWas.q[3]))) * 180) / Math.PI);
    read.heldStepM = Math.max(read.heldStepM, dist(w.p, heldWas.p));
    heldWas = { p: [...w.p] as Vec3, q: [...w.q] };
    const head = n.world.hands.head.p;
    const S = shoulderOf(by, config);
    read.farM = Math.max(read.farM, dist(n.world.hands[by].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
    read.apartM = Math.min(read.apartM, handsApart(n));
    read.byMovedM = Math.max(read.byMovedM, dist(n.world.hands[by].wrist.p, by0));
    if (dist(n.world.hands[by].wrist.p, by0) >= 0.002) read.backAt = i + 1;
    const SH = shoulderOf(held, config);
    read.heldFarM = Math.max(read.heldFarM, dist(w.p, [SH[0] + head[0] - seatHead[0], SH[1] + head[1] - seatHead[1], SH[2] + head[2] - seatHead[2]]));
  }
  return read;
};
/** T down, held 20 ticks, up, 60 ticks more (as the row of tests/hands.mouse-boombox.test.ts presses it). */
const pressT = (n: Night) => {
  n.key("tip", true);
  n.step(20);
  n.key("tip", false);
  n.step(60);
};
/** The tick of a brought press the button is let go at in the row of the press called off (MEASURED: the boombox is at him, 101.6 mm from where it was, the finger on its way; it is on the key at tick 63). OWN NUMBER of that row. SEEN RED without `ejectHeld`: the hand went on, 474.7 mm from its rest against 289.9 at the let-go. */
const LET_GO_AT = 30;
/** The pressing takes this long at the most, ticks (MEASURED: the finger is off the key by tick 60 and the hand at its rest by 110). */
const PRESS_TICKS = 150;
/**
 * A boombox BROUGHT TO HIM for the press (the lead's B9783; `eject`): the watch is this much longer, ticks, the
 * hand going out past the boombox's end, the boombox coming to him and both going back. OWN NUMBER of these rows.
 */
const BROUGHT_TICKS = 240;
/**
 * The carrying wrist's most turn in a tick while the boombox is brought, degrees: the mean of EJECT.bringDegPerS and
 * 1.875 times that at the middle of the line's eased way (30 u^2 (1 - u)^2 at a half). OWN BAR of these rows.
 * (First written with 1.5, a smoothstep's middle, which the line's ease is not: MEASURED 7.44 against 6.05.)
 */
const BRING_DEG_A_TICK = (EJECT.bringDegPerS / config.clock.tickHz) * 1.875 + 0.05;

beforeAll(async () => {
  await readTheList();
});

/** E let go and the pointer brought to the middle of the picture's lower part: he sits back. */
const sitBack = (n: Night) => {
  n.key("lean", false);
  n.go(0, 1 - (520 / 720) * 2, 20);
  n.step(120);
};
/** How far round the upright the boombox in the hand is turned, degrees. */
const yawOf = (n: Night, side: HandSide): number => {
  const q = moreOf(n.world)[side].thing!.q;
  return Math.round((2 * Math.atan2(q[1], q[3]) * 180) / Math.PI);
};
/** Shift and T, the key down eight ticks (a quick tap of the page's keys), and the press watched to its end. */
const eject = (n: Night, held: HandSide, more = 0, each?: (i: number) => void) => {
  const by = otherOf(held);
  const rest: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
  const s0 = n.sounds().length;
  shiftT(n, true);
  const read = watch(n, held, PRESS_TICKS + 120 + more, (i) => {
    if (i === 8) shiftT(n, false);
    each?.(i);
  });
  return { read, by, rest, tape: tapeSounds(n, s0) };
};
/** What every row holds of one press: the other hand's fingertip on Eject once, heard once, the boombox still, the wrist within the bound and back at its rest. */
const holdsThePress = (n: Night, held: HandSide, r: ReturnType<typeof eject>, label: string, brought = false) => {
  expect([...r.read.keys], `${label}: the key the fingertip came onto`).toEqual([`${r.by}:eject`]);
  expect(r.read.comings, `${label}: comings onto the key`).toBe(1);
  expect(r.tape.filter((id) => id === "tape.buttons"), `${label}: the key heard`).toHaveLength(1);
  expect(r.read.movedOnM, `${label}: the boombox under the finger`).toBeLessThan(0.001);
  // (as it is carried, the boombox is still through the whole press; brought to him, it is back where it was at the end)
  if (brought) {
    expect(r.read.movedM, `${label}: the boombox was brought to him`).toBeGreaterThan(0.05);
    expect(r.read.heldTurnDeg, `${label}: the carrying wrist's most turn in a tick, degrees`).toBeLessThanOrEqual(BRING_DEG_A_TICK);
    expect(r.read.heldFarM, `${label}: the carrying wrist from its shoulder`).toBeLessThanOrEqual(BOUND_M);
  } else expect(r.read.movedM, `${label}: the boombox through the press`).toBeLessThan(0.001);
  expect(r.read.endM, `${label}: the boombox where it was, the press over`).toBeLessThan(0.001);
  expect(r.read.farM, `${label}: the pressing wrist from its shoulder`).toBeLessThanOrEqual(BOUND_M);
  expect(n.world.hands[held].holds, `${label}: the boombox still in the hand`).toBe(n.box()!.id);
  expect(dist(n.world.hands[r.by].wrist.p, r.rest), `${label}: the pressing hand back at its rest`).toBeLessThan(0.002);
  expect(n.world.hands[r.by].holds).toBeNull();
};


/** Tab: the mouse goes to the other hand. */
const tab = (n: Night) => {
  n.key("switch", true);
  n.step(2);
  n.key("switch", false);
  n.step(10);
};
/** The `nth` boombox taken by the hand on its side, or by the one across, and sat back with. */
const takenOnce = (nth: number, which: "own" | "across") => {
  const n = bought(nth);
  const own: HandSide = n.box()!.p[0] < 0 ? "left" : "right";
  const hand: HandSide = which === "own" ? own : otherOf(own);
  if (hand === "left") tab(n);
  lookAtIt(n);
  const side = take(n);
  expect(side, `boombox ${nth + 1}: the ${hand} hand took it`).toBe(hand);
  sitBack(n);
  expect(n.world.hands[hand].holds, `boombox ${nth + 1}: still in the hand, sat back`).toBe(n.box()!.id);
  return { n, side: hand };
};

/**
 * The rows. The second boombox in the LEFT hand, the hand on its side, was the OPEN DEFECT of the lead's B9724
 * ("keep that one on the red branch and name it as an open defect"): red on
 * scratch/shop_wire_builder-eject-served-on-8c9525d1 (28d19b9), where the grasp put the cuff over the keys' side
 * and every pose of the finger out of the boombox was 14.5 mm at the most from the carrying hand's joints
 * (EJECT.clearM 30 mm). SEEN RED again Dec 16, 2026, the grasp as it was and no bringing: the second in either
 * hand and the third, no key (3 failed, 3 passed). The grasp stays as it was (the lead's B9783: "do not turn the
 * wrist backwards for Eject"); where there is no way to the key as the boombox is carried it is BROUGHT TO HIM for
 * the press and taken back (`eject`). Which rows are brought is said here and held: the first boombox is pressed
 * as it is carried, still through the whole press.
 */
const BROUGHT = new Set(["1 own", "2 own", "1 across"]);
const ROWS: readonly (readonly [number, "own" | "across"])[] = [[0, "own"], [1, "own"], [2, "own"], [0, "across"], [1, "across"]];

describe("Shift and T on each of three served boomboxes, first take (B9701, B9709)", () => {
  // (the third lies past the reach of the hand across: tests/hands.mouse-boombox-top.test.ts prints that take)
  for (const [nth, which] of ROWS) {
    it(`boombox ${nth + 1} of 3, the hand ${which === "own" ? "on its side" : "across"}${nth === 1 && which === "own" ? " (the open defect of B9724)" : ""}: Shift and T opens the door, T seats the tape and plays, T stops, Shift and T opens it again`, () => {
      const { n, side } = takenOnce(nth, which);
      const yaw = yawOf(n, side);
      expect(n.world.shop?.tapeDoorOpen).toBe(false);
      const u0 = n.uses().length;
      const brought = BROUGHT.has(`${nth} ${which}`);
      const first = eject(n, side, brought ? BROUGHT_TICKS : 0);
      console.log(`MEASURED boombox ${nth + 1} of 3, the ${side} hand, ${yaw} degrees round in the hand: first Shift and T comings ${first.read.comings}, keys [${[...first.read.keys].join(" ")}], on from tick ${first.read.firstOn} to ${first.read.lastOn}, the pressing wrist ${(first.read.farM * 1000).toFixed(0)} mm from its shoulder at the most (bound ${(BOUND_M * 1000).toFixed(0)}), the hands' joints ${(first.read.apartM * 1000).toFixed(1)} mm apart at the least (EJECT.clearM ${(EJECT.clearM * 1000).toFixed(0)}), door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}`);
      console.log(`  ${brought ? "BROUGHT TO HIM" : "AS IT IS CARRIED"}: the boombox went ${(first.read.movedM * 1000).toFixed(1)} mm at the most and ended ${(first.read.endM * 1000).toFixed(2)} mm from where it was; the carrying wrist's most turn in a tick ${first.read.heldTurnDeg.toFixed(2)} degrees (bar ${BRING_DEG_A_TICK.toFixed(2)}), most way in a tick ${(first.read.heldStepM * 1000).toFixed(1)} mm, ${(first.read.heldFarM * 1000).toFixed(0)} mm from its shoulder at the most; the pressing hand back at its rest by tick ${first.read.backAt}`);
      holdsThePress(n, side, first, "the first Shift and T", brought);
      expect(n.uses().slice(u0), "no use but the key's own").toEqual([]);
      expect(n.world.shop?.boomboxPlaying).toBe(false);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(doorShareOf(n.world)).toBe(1);
      pressT(n);
      n.step(BOOM_DOOR.shutTicks + 30);
      expect(n.world.shop?.boomboxPlaying, "T seats the tape and plays").toBe(true);
      expect(n.world.shop?.tapeDoorOpen).toBe(false);
      pressT(n);
      expect(n.world.shop?.boomboxPlaying, "T stops").toBe(false);
      expect(n.world.shop?.tapeDoorOpen).toBe(false);
      const again = eject(n, side, brought ? BROUGHT_TICKS : 0);
      console.log(`MEASURED boombox ${nth + 1} of 3: second Shift and T comings ${again.read.comings}, the hands' joints ${(again.read.apartM * 1000).toFixed(1)} mm apart at the least, door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}`);
      holdsThePress(n, side, again, "the second Shift and T", brought);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(doorShareOf(n.world)).toBe(1);
    }, 120_000);
  }

  // THE CONTROL (B9724, B9783: "if unreachable keep a real missed press"): no way to the key as the boombox is
  // carried, and none with it brought to him. FIXTURE, MADE UP: the second boombox in the left hand, the hand on
  // its side (no way as it is carried), and the finger's ways onto a boombox turned to him (EJECT.frontDeg) taken
  // away for the press. Nothing moves: not the boombox, not the other hand.
  it("no way to the key as it is carried nor brought to him (boombox 2 of 3 in the left hand; MADE UP: the ways onto a boombox turned to him taken away): Shift and T opens nothing, nothing is heard, the other hand and the boombox stay where they are; T plays and stops", () => {
    const taken = takenOnce(1, "own");
    const { n, side } = taken;
    expect(side).toBe("left");
    const u0 = n.uses().length;
    const ways = EJECT.frontDeg.splice(0);
    let r: ReturnType<typeof eject>;
    try {
      r = eject(n, side);
    } finally {
      EJECT.frontDeg.push(...ways);
    }
    console.log(`MEASURED the control, boombox 2 of 3 in the left hand, ${yawOf(n, side)} degrees round: comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], the other wrist moved ${(r.read.byMovedM * 1000).toFixed(2)} mm, the boombox ${(r.read.movedM * 1000).toFixed(2)} mm, door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"} (share ${doorShareOf(n.world)})`);
    expect(r.read.comings, "no fingertip comes onto a key").toBe(0);
    expect(r.tape, "nothing of the tape is heard").toEqual([]);
    expect(n.uses().slice(u0), "nothing is used").toEqual([]);
    expect(n.world.shop?.tapeDoorOpen, "the door stays shut").toBe(false);
    expect(doorShareOf(n.world)).toBe(0);
    expect(r.read.byMovedM, "the other hand stays where it rests").toBeLessThan(0.001);
    expect(r.read.movedM, "the boombox stays where it is").toBeLessThan(0.001);
    expect(n.world.hands[side].holds, "still in the hand").toBe(n.box()!.id);
    pressT(n);
    n.step(BOOM_DOOR.shutTicks + 30);
    expect(n.world.shop?.boomboxPlaying, "T plays").toBe(true);
    pressT(n);
    expect(n.world.shop?.boomboxPlaying, "T stops").toBe(false);
  }, 120_000);

  // THE PRESS CALLED OFF (the lead's B9790: "guard against release, different IDs, a second tap, leaving or
  // resetting, and occupied hands; no stale surprise"). The second boombox in the left hand, brought to him.
  it("a second Shift and T while the boombox is being brought, and a third while the finger is over the key, start nothing: one press, heard once, both back where they were", () => {
    const { n, side } = takenOnce(1, "own");
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      if (i === 60 || i === 140) shiftT(n, true);
      if (i === 68 || i === 148) shiftT(n, false);
    });
    console.log(`MEASURED second and third Shift and T during a brought press: comings ${r.read.comings}, tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}, the boombox ended ${(r.read.endM * 1000).toFixed(2)} mm from where it was, the pressing hand back by tick ${r.read.backAt}`);
    holdsThePress(n, side, r, "Shift and T three times", true);
    expect(n.world.shop?.tapeDoorOpen).toBe(true);
  }, 120_000);

  it("the button let go with the boombox brought to him and the finger on its way to the key: the pressing hand goes no farther, no key, nothing heard, the door shut, it comes away to rest empty", () => {
    const { n, side } = takenOnce(1, "own");
    const id = n.box()!.id;
    const by = otherOf(side);
    const rest: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
    const box0: Vec3 = [...moreOf(n.world)[side].thing!.p] as Vec3;
    let outAtLetGo = 0;
    let boxAtLetGo = 0;
    let outAfter = 0;
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      const out = dist(n.world.hands[by].wrist.p, rest);
      if (i === LET_GO_AT) {
        outAtLetGo = out;
        boxAtLetGo = dist(moreOf(n.world)[side].thing!.p as Vec3, box0);
        n.up();
      } else if (i > LET_GO_AT) outAfter = Math.max(outAfter, out);
    });
    console.log(`MEASURED the button let go at tick ${LET_GO_AT} of a brought press: the boombox had gone ${(boxAtLetGo * 1000).toFixed(1)} mm toward him by then and the pressing hand ${(outAtLetGo * 1000).toFixed(1)} mm from its rest; after it the pressing hand was ${(outAfter * 1000).toFixed(1)} mm from that rest at the most (${(r.read.byMovedM * 1000).toFixed(1)} over the whole); comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the ${side} hand holds ${n.world.hands[side].holds === id ? "the boombox" : String(n.world.hands[side].holds)}, the boombox is ${n.box()!.where}`);
    expect(boxAtLetGo, "the boombox had left where it was carried").toBeGreaterThan(0.005);
    expect(outAtLetGo, "the pressing hand had left its rest").toBeGreaterThan(0.05);
    // (called off, the hand goes back by the places it has passed: never farther from where it was than it was at the let-go)
    expect(outAfter, "the pressing hand goes no farther toward the key").toBeLessThanOrEqual(outAtLetGo + 0.001);
    expect(r.read.comings, "no fingertip comes onto a key").toBe(0);
    expect(r.tape, "nothing of the tape is heard").toEqual([]);
    expect(n.world.shop?.tapeDoorOpen, "the door stays shut").toBe(false);
    // (its rest is another now: it had given way to the boombox in the other hand, which is gone)
    const at: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
    n.step(30);
    expect(dist(n.world.hands[by].wrist.p, at), "the pressing hand at rest").toBeLessThan(0.001);
    expect(r.read.farM, "the pressing wrist from its shoulder").toBeLessThanOrEqual(BOUND_M);
    expect(n.world.hands[by].holds).toBeNull();
    expect(n.world.hands[side].holds, "the carrying hand let it go").toBeNull();
  }, 120_000);

  // TAB, THE POINTER LOST, THE SOURCE PUT BACK, AND THE BUTTON LET GO UNDER THE FINGER (the lead's B9814: "Add Tab,
  // blur, reset and active press release checks"; "a press with exactly one result"). The second boombox in the
  // left hand, brought to him: the hand out by tick 15, the boombox at him by 30, the finger on the key 63 to 75.
  for (const [what, at] of [["Tab", 5], ["Tab", 30], ["the pointer lost (blur)", 5], ["the pointer lost (blur)", 30]] as const) {
    it(`${what} at tick ${at} of a brought press: the press is made once, the boombox is taken back and stays in the hand where it was, the pointer moved after`, () => {
      const { n, side } = takenOnce(1, "own");
      const id = n.box()!.id;
      const box0: Vec3 = [...moreOf(n.world)[side].thing!.p] as Vec3;
      const r = eject(n, side, BROUGHT_TICKS, (i) => {
        if (i !== at) return;
        if (what === "Tab") n.key("switch", true);
        else n.mouse.push(n.world.tick, { type: "cancel" });
      });
      if (what === "Tab") n.key("switch", false);
      const ended = r.read.endM;
      // (the pointer moved after it: a hand that still carried by the pointer would take the boombox along)
      n.go(0.4, 0.3, 20);
      n.step(40);
      const after = dist(moreOf(n.world)[side].thing!.p as Vec3, box0);
      console.log(`MEASURED ${what} at tick ${at} of a brought press: comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the boombox went ${(r.read.movedM * 1000).toFixed(1)} mm at the most, ended ${(ended * 1000).toFixed(2)} mm from where it was and stood ${(after * 1000).toFixed(2)} mm from there after the pointer moved; the ${side} hand holds ${n.world.hands[side].holds === id ? "the boombox" : String(n.world.hands[side].holds)}; the carrying wrist's most turn in a tick ${r.read.heldTurnDeg.toFixed(2)} degrees`);
      expect([...r.read.keys], "the key the fingertip came onto").toEqual([`${r.by}:eject`]);
      expect(r.read.comings, "comings onto the key").toBe(1);
      expect(r.tape.filter((s) => s === "tape.buttons"), "the key heard").toHaveLength(1);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(r.read.movedOnM, "the boombox under the finger").toBeLessThan(0.001);
      expect(r.read.heldTurnDeg, "the carrying wrist's most turn in a tick, degrees").toBeLessThanOrEqual(BRING_DEG_A_TICK);
      expect(ended, "the boombox where it was, the press over").toBeLessThan(0.001);
      expect(after, "and there still, the pointer moved").toBeLessThan(0.001);
      expect(n.world.hands[side].holds, "still in the hand").toBe(id);
      expect(n.world.hands[r.by].holds).toBeNull();
    }, 120_000);
  }

  // LEAVE (the lead's B9829: "Add Leave during press in your currently owned input tests"). The watch's keys as the
  // mouse has them: W raises the watch, H opens its help, L held on the help leaves the night. Pressed at tick 30 of a
  // brought press and L held through it and four seconds on (OWN NUMBER, past the help's own hold).
  it("W, H and a held L at tick 30 of a brought press: the press is made once, the boombox is taken back and stays in the hand, no watch comes up, nothing of the watch is pressed, the night goes on", () => {
    const { n, side } = takenOnce(1, "own");
    const id = n.box()!.id;
    const seen = { presses: [] as string[], watchUp: 0, hold: 0 };
    const look = () => {
      seen.presses.push(...n.world.hands.presses.filter((p) => p.startsWith("watch")));
      if (n.world.ui.watchUp) seen.watchUp++;
      if (n.world.ui.hold) seen.hold++;
    };
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      look();
      if (i === 30) n.key("watch", true);
      if (i === 31) n.key("watch", false);
      if (i === 32) n.key("help", true);
      if (i === 33) n.key("help", false);
      if (i === 34) n.key("leave", true);
    });
    const ended = r.read.endM;
    const box0: Vec3 = [...moreOf(n.world)[side].thing!.p] as Vec3;
    for (let i = 0; i < 240; i++) {
      n.step(1);
      look();
    }
    n.key("leave", false);
    n.step(30);
    look();
    const after = dist(moreOf(n.world)[side].thing!.p as Vec3, box0);
    console.log(`MEASURED W, H and a held L at tick 30 of a brought press: comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the boombox went ${(r.read.movedM * 1000).toFixed(1)} mm at the most, ended ${(ended * 1000).toFixed(2)} mm from where it was and went ${(after * 1000).toFixed(2)} mm in the four seconds after; the watch's presses [${seen.presses.join(" ")}], ticks with the watch up ${seen.watchUp}, ticks with a hold on the help ${seen.hold}, the night over ${n.world.game.view?.nightOver}; the ${side} hand holds ${n.world.hands[side].holds === id ? "the boombox" : n.world.hands[side].holds}`);
    holdsThePress(n, side, r, "W, H and a held L", true);
    expect(n.world.shop?.tapeDoorOpen).toBe(true);
    expect(after, "the boombox still, L held on").toBeLessThan(0.001);
    expect(seen.presses, "nothing of the watch pressed").toEqual([]);
    expect(seen.watchUp, "ticks with the watch up").toBe(0);
    expect(seen.hold, "ticks with a hold on the help").toBe(0);
    expect(n.world.game.view?.nightOver ?? false, "the night goes on").toBe(false);
    expect(n.world.hands[side].holds, "still in the hand").toBe(id);
  }, 120_000);

  it("the button let go with the finger on the key (tick 66 of a brought press): heard once, no second coming onto a key, the door open, both hands come away", () => {
    const { n, side } = takenOnce(1, "own");
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      if (i === 66) n.up();
    });
    console.log(`MEASURED the button let go at tick 66 of a brought press, the finger on the key from tick ${r.read.firstOn}: comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], on to tick ${r.read.lastOn}, tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the pressing wrist ${(r.read.farM * 1000).toFixed(0)} mm from its shoulder at the most; the ${side} hand holds ${String(n.world.hands[side].holds)}, the boombox is ${n.box()!.where}`);
    expect(r.read.firstOn, "the finger was on the key at the let-go").toBeLessThanOrEqual(66);
    expect([...r.read.keys], "the key the fingertip came onto").toEqual([`${r.by}:eject`]);
    expect(r.read.comings, "comings onto the key").toBe(1);
    expect(r.tape.filter((s) => s === "tape.buttons"), "the key heard").toHaveLength(1);
    expect(n.world.shop?.tapeDoorOpen).toBe(true);
    expect(r.read.farM, "the pressing wrist from its shoulder").toBeLessThanOrEqual(BOUND_M);
    const at: Vec3 = [...n.world.hands[r.by].wrist.p] as Vec3;
    n.step(30);
    expect(dist(n.world.hands[r.by].wrist.p, at), "the pressing hand at rest").toBeLessThan(0.001);
    expect(n.world.hands[r.by].holds).toBeNull();
    expect(n.world.hands[side].holds, "the carrying hand let it go").toBeNull();
  }, 120_000);

  it("the source put back to what it was before the press (save, then load at tick 30 of a brought press): no key, nothing heard, the door shut, nothing left of the press; Shift and T after it presses once", () => {
    const { n, side } = takenOnce(1, "own");
    const saved = n.mouse.save();
    const box0: Vec3 = [...moreOf(n.world)[side].thing!.p] as Vec3;
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      if (i === 30) n.mouse.load(saved);
    });
    const back = dist(moreOf(n.world)[side].thing!.p as Vec3, box0);
    console.log(`MEASURED the source put back at tick 30 of a brought press: comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the boombox ${(back * 1000).toFixed(2)} mm from where it was at the end, the pressing hand ${(dist(n.world.hands[r.by].wrist.p, r.rest) * 1000).toFixed(2)} mm from its rest`);
    expect(r.read.comings, "no fingertip comes onto a key").toBe(0);
    expect(r.tape, "nothing of the tape is heard").toEqual([]);
    expect(n.world.shop?.tapeDoorOpen, "the door stays shut").toBe(false);
    expect(back, "the boombox where it was").toBeLessThan(0.001);
    expect(dist(n.world.hands[r.by].wrist.p, r.rest), "the pressing hand at its rest").toBeLessThan(0.002);
    expect(n.world.hands[side].holds, "still in the hand").toBe(n.box()!.id);
    const again = eject(n, side, BROUGHT_TICKS);
    holdsThePress(n, side, again, "Shift and T after the source was put back", true);
    expect(n.world.shop?.tapeDoorOpen).toBe(true);
  }, 120_000);
});

// F ON A CARRIED BOOMBOX WAITS FOR THE RESTING HAND (the lead's B9790: "own that move-before-turn"; mouse.ts,
// BOOM_TURN). The first boombox in the right hand, sat back: MEASURED, its turn to him begins by tick 17 after F.
// The mesh rows are tests/hands.mouse-boombox-clear-served.test.ts; these hold what the wait does with the keys.
describe("F on a served boombox, the turn waiting for the resting hand (B9790): no F lost, no turn made late", () => {
  type Saved = { s: { turning?: unknown; right: { turn: number; mode: string } } };
  const boxAt = (n: Night, side: HandSide) => {
    const t = moreOf(n.world)[side].thing!;
    return { p: [...t.p] as Vec3, q: [...t.q] as number[] };
  };
  const degBetween = (a: { q: number[] }, b: { q: number[] }) => (2 * Math.acos(Math.min(1, Math.abs(a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3]))) * 180) / Math.PI;
  const f = (n: Night) => {
    n.key("turn", true);
    n.step(2);
    n.key("turn", false);
  };

  it("F and F again 3 ticks later, in the wait: two turns, and F twice more at leisure brings the boombox round to as it was carried", () => {
    const { n, side } = takenOnce(0, "own");
    const before = boxAt(n, side);
    f(n);
    n.step(1);
    const waiting = (n.mouse.save() as Saved).s.turning != null && (n.mouse.save() as Saved).s.right.turn === 0;
    f(n);
    n.step(200);
    const turn = (n.mouse.save() as Saved).s.right.turn;
    const quick = boxAt(n, side);
    // (two turns of the four are made: two more, at leisure, and it is round. SEEN RED with the waiting turn not
    // counted on from: the source's turn 1, and the boombox not round after two more)
    for (let i = 0; i < 2; i++) {
      f(n);
      n.step(150);
    }
    const round = boxAt(n, side);
    console.log(`MEASURED F at tick 0 and at tick 3: the turn waiting at tick 3 ${waiting}; the source's turn after them ${turn}, the boombox then ${degBetween(before, quick).toFixed(1)} degrees from as it was carried; after F twice more at leisure ${(dist(before.p, round.p) * 1000).toFixed(2)} mm and ${degBetween(before, round).toFixed(2)} degrees from it`);
    expect(waiting, "the first turn was waiting when the second F came").toBe(true);
    expect(turn, "the source's turn: to the men").toBe(2);
    expect(dist(before.p, round.p), "round again: the boombox where it was carried").toBeLessThan(0.001);
    expect(degBetween(before, round), "round again: turned as it was carried, degrees").toBeLessThan(0.5);
    expect(n.world.hands[side].holds).toBe(n.box()!.id);
  }, 120_000);

  // THE BUTTON LET GO, A SECOND GRIP, AND L, WITH F WAITING (the lead's B9887, Dec 17, 2026: "release, Tab, L and a
  // second grip must never turn a dropped or different item"). What the source keeps is read each tick: its turn
  // of the right hand (0 as carried) and whether a turn waits.
  const kept = (n: Night) => (n.mouse.save() as Saved).s;
  /** Over `ticks` ticks: the most the source's turn of the right hand was, and the ticks a turn was kept on. */
  const watched = (n: Night, ticks: number, each?: (i: number) => void) => {
    const r = { turnMost: 0, keptTicks: 0 };
    for (let i = 0; i < ticks; i++) {
      each?.(i);
      n.step(1);
      const k = kept(n);
      r.turnMost = Math.max(r.turnMost, k.right.turn);
      if (k.turning != null) r.keptTicks++;
    }
    return r;
  };
  /** Where a boombox let go comes to rest: its place and its turn. */
  const lies = (n: Night) => {
    const t = n.box()!;
    return { p: [...t.p] as Vec3, q: [...t.q] as number[] };
  };

  it("F, then the button let go 3 ticks later, in the wait: no turn made or kept, the boombox lies where one let go with no F lies", () => {
    const laid = (withF: boolean) => {
      const { n, side } = takenOnce(0, "own");
      if (withF) n.key("turn", true);
      n.step(2);
      if (withF) n.key("turn", false);
      n.step(1);
      const waiting = kept(n).turning != null;
      n.up();
      n.step(1);
      const w = watched(n, 240);
      return { n, side, waiting, w, at: lies(n), holds: n.world.hands[side].holds };
    };
    const plain = laid(false);
    const f = laid(true);
    console.log(`MEASURED F, the button let go at tick 3: the turn waiting at tick 3 ${f.waiting}; after it the source's turn ${f.w.turnMost} at the most, a turn kept on ${f.w.keptTicks} ticks; the boombox lies ${(dist(f.at.p, plain.at.p) * 1000).toFixed(2)} mm and ${degBetween(f.at, plain.at).toFixed(2)} degrees from where one let go with no F lies; the hand holds ${f.holds}`);
    expect(f.waiting, "the turn was waiting when the button came up").toBe(true);
    expect(plain.waiting).toBe(false);
    expect(f.w.turnMost, "the source's turn after the let-go").toBe(0);
    expect(f.w.keptTicks, "ticks a turn was kept on after the let-go").toBe(0);
    expect(f.holds, "let go").toBeNull();
    expect(dist(f.at.p, plain.at.p), "where it lies, from where one let go with no F lies").toBeLessThan(0.001);
    expect(degBetween(f.at, plain.at), "how it lies, degrees from that one").toBeLessThan(0.5);
  }, 120_000);

  it("F, the button let go at tick 3 and pressed again at tick 5 (a second grip at once): no turn made or kept, whatever the hand has", () => {
    const { n, side } = takenOnce(0, "own");
    f(n);
    n.step(1);
    const waiting = kept(n).turning != null;
    n.up();
    n.step(2);
    n.down();
    const w = watched(n, 240);
    console.log(`MEASURED F, the button up at tick 3 and down at tick 5: the turn waiting at tick 3 ${waiting}; after it the source's turn ${w.turnMost} at the most, a turn kept on ${w.keptTicks} ticks; the ${side} hand holds ${n.world.hands[side].holds === n.box()!.id ? "the boombox" : n.world.hands[side].holds}`);
    expect(waiting, "the turn was waiting when the button came up").toBe(true);
    expect(w.turnMost, "the source's turn after the second press").toBe(0);
    expect(w.keptTicks, "ticks a turn was kept on").toBe(0);
  }, 120_000);

  it("F, the button let go at tick 3, then the third boombox taken by the same hand: it is not turned, no turn kept", () => {
    const { n, side } = takenOnce(0, "own");
    const third = n.world.shop.bought.map((row) => n.world.things.list.find((t) => t.data?.bought === row.uid))[2]!;
    f(n);
    n.step(1);
    const waiting = kept(n).turning != null;
    n.up();
    const all = { turnMost: 0, keptTicks: 0 };
    const on = (ticks: number) => {
      const w = watched(n, ticks);
      all.turnMost = Math.max(all.turnMost, w.turnMost);
      all.keptTicks += w.keptTicks;
    };
    on(120);
    // the pointer on the third, E, the press (as `take`, for a thing named)
    const top = (): Vec3 => [third.p[0], third.p[1] + 0.149, third.p[2]];
    const s0 = n.mouse.screenOf(top())!;
    n.go(s0[0], s0[1], 20);
    on(10);
    n.key("lean", true);
    on(60);
    const leaned = n.mouse.screenOf(top());
    if (leaned) n.go(leaned[0], leaned[1], 6);
    on(20);
    n.down();
    on(120);
    const has = n.world.hands[side].holds;
    sitBack(n);
    on(60);
    const was = moreOf(n.world)[side].thing ? boxAt(n, side) : null;
    on(120);
    const turned = was && moreOf(n.world)[side].thing ? degBetween(was, boxAt(n, side)) : -1;
    console.log(`MEASURED F, the button up at tick 3, then the third boombox taken: the turn waiting at tick 3 ${waiting}; the ${side} hand has ${has === third.id ? "the third boombox" : has}; from the let-go on the source's turn ${all.turnMost} at the most, a turn kept on ${all.keptTicks} ticks; sat back, the third turned ${turned.toFixed(2)} degrees in 120 ticks`);
    expect(waiting, "the turn was waiting when the button came up").toBe(true);
    expect(has, "the third boombox in the hand").toBe(third.id);
    expect(all.turnMost, "the source's turn from the let-go on").toBe(0);
    expect(all.keptTicks, "ticks a turn was kept on").toBe(0);
    expect(turned, "the third, sat back: its turn in 120 ticks, degrees").toBeGreaterThanOrEqual(0);
    expect(turned, "the third, sat back: its turn in 120 ticks, degrees").toBeLessThan(0.5);
  }, 120_000);

  it("F, then W, H and a held L 3 ticks later, in the wait: the turn is made once, nothing of the watch is pressed, the night goes on", () => {
    const { n, side } = takenOnce(0, "own");
    const before = boxAt(n, side);
    f(n);
    n.step(1);
    const waiting = kept(n).turning != null;
    const presses: string[] = [];
    let watchUp = 0;
    const w = watched(n, 300, (i) => {
      presses.push(...n.world.hands.presses.filter((p) => p.startsWith("watch")));
      if (n.world.ui.watchUp) watchUp++;
      if (i === 0) n.key("watch", true);
      if (i === 1) n.key("watch", false);
      if (i === 2) n.key("help", true);
      if (i === 3) n.key("help", false);
      if (i === 4) n.key("leave", true);
    });
    n.key("leave", false);
    n.step(30);
    const turned = degBetween(before, boxAt(n, side));
    console.log(`MEASURED F, then W, H and a held L from tick 3: the turn waiting at tick 3 ${waiting}; the source's turn ${w.turnMost} at the most and ${kept(n).right.turn} at the end, the boombox ${turned.toFixed(1)} degrees from as it was carried; the watch's presses [${presses.join(" ")}], ticks with the watch up ${watchUp}, the night over ${n.world.game.view?.nightOver}`);
    expect(waiting, "the turn was waiting when the keys came").toBe(true);
    expect([w.turnMost, kept(n).right.turn], "the source's turn: one, to him").toEqual([1, 1]);
    expect(turned, "the boombox turned, degrees").toBeGreaterThan(5);
    expect(presses, "nothing of the watch pressed").toEqual([]);
    expect(watchUp, "ticks with the watch up").toBe(0);
    expect(n.world.game.view?.nightOver ?? false, "the night goes on").toBe(false);
    expect(n.world.hands[side].holds).toBe(n.box()!.id);
  }, 120_000);

  it("F, then Tab 3 ticks later, in the wait: the turn is not made, then or later; the boombox stays as it was carried, latched", () => {
    const { n, side } = takenOnce(0, "own");
    const before = boxAt(n, side);
    f(n);
    n.step(1);
    const waiting = (n.mouse.save() as Saved).s.turning != null;
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    let most = 0;
    for (let i = 0; i < 150; i++) {
      n.step(1);
      most = Math.max(most, degBetween(before, boxAt(n, side)));
    }
    const after = (n.mouse.save() as Saved).s;
    console.log(`MEASURED F, Tab at tick 3: the turn waiting at tick 3 ${waiting}; the boombox turned ${most.toFixed(2)} degrees at the most in 150 ticks and ended ${(dist(before.p, boxAt(n, side).p) * 1000).toFixed(2)} mm from where it was; the source's turn ${after.right.turn}, the carrying hand ${after.right.mode}, a turn kept ${after.turning != null}`);
    expect(waiting, "the turn was waiting when Tab came").toBe(true);
    expect(most, "the boombox's turn after Tab, degrees").toBeLessThan(0.5);
    expect(dist(before.p, boxAt(n, side).p), "the boombox where it was").toBeLessThan(0.001);
    expect(after.right.turn, "the source's turn: as it was carried").toBe(0);
    expect(after.turning ?? null, "no turn kept for later").toBeNull();
    expect(after.right.mode).toBe("latched");
    expect(n.world.hands[side].holds).toBe(n.box()!.id);
  }, 120_000);
});

// TURNED TO THE MEN (the lead's B9887, B9898, B9925, Dec 17, 2026: "F twice then Shift-T, all five physical
// hand/box pairs"; "carry the men-facing fix if the whole group and negatives hold"). F twice turns the carried
// boombox to the men. MEASURED before the mend (mouse.ts of 06ab0c38): Shift and T did nothing in four of the five
// pairs, every way of the finger having a joint in the boombox; the first boombox in the hand across was pressed
// as it was turned, the two hands' joints 2.3 mm apart at the least. Now all five are brought to him for the press
// and taken back to where they were turned, as one carried as it lay is. The bars are those of the rows above and
// MEN_APART_M; which pairs are brought is said here and held.
const MEN_BROUGHT = new Set(["1 own", "2 own", "3 own", "1 across", "2 across"]);
/**
 * The two hands' joints apart at the least through a press of one turned to the men, metres. OWN BAR: no nearer
 * than a press of one carried as it lay brings them (MEASURED 17.7 mm at the least, the second in the left hand).
 * SEEN RED: the first boombox in the hand across, pressed as it was turned, 2.3 mm. Joints' middles, not skin:
 * whether skin of one hand meets skin of the other is UNKNOWN, no row reads it.
 */
const MEN_APART_M = 0.017;
/** The `nth` boombox taken, sat back with and turned to the men: F twice, 150 ticks each. */
const toTheMen = (nth: number, which: "own" | "across") => {
  const r = takenOnce(nth, which);
  for (let k = 0; k < 2; k++) {
    r.n.key("turn", true);
    r.n.step(4);
    r.n.key("turn", false);
    r.n.step(146);
  }
  return r;
};
const turnOf = (n: Night, side: HandSide): number => (n.mouse.save() as { s: Record<HandSide, { turn: number }> }).s[side].turn;
const qOf = (n: Night, side: HandSide): number[] => [...moreOf(n.world)[side].thing!.q];
const degOf = (a: readonly number[], b: readonly number[]) => (2 * Math.acos(Math.min(1, Math.abs(a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!))) * 180) / Math.PI;
describe("Shift and T on a served boombox turned to the men by F twice: pressed once, brought to him where there is no way as it is turned, and left as it was turned (B9898)", () => {
  for (const [nth, which] of ROWS) {
    it(`boombox ${nth + 1} of 3, the hand ${which === "own" ? "on its side" : "across"}, turned to the men: Shift and T opens the door once, the boombox ends where and as it was turned, the source's turn the same`, () => {
      const { n, side } = toTheMen(nth, which);
      const brought = MEN_BROUGHT.has(`${nth + 1} ${which}`);
      const q0 = qOf(n, side);
      const turn0 = turnOf(n, side);
      const r = eject(n, side, BROUGHT_TICKS);
      const deg = degOf(q0, qOf(n, side));
      console.log(`MEASURED boombox ${nth + 1} of 3, the ${side} hand, turned to the men: Shift and T comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], on the key ticks ${r.read.firstOn} to ${r.read.lastOn}, tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the boombox went ${(r.read.movedM * 1000).toFixed(1)} mm at the most (${brought ? "brought" : "as it was turned"}), moved ${(r.read.movedOnM * 1000).toFixed(2)} mm under the finger, ended ${(r.read.endM * 1000).toFixed(2)} mm and ${deg.toFixed(2)} degrees from as it was turned; the carrying wrist's most turn in a tick ${r.read.heldTurnDeg.toFixed(2)} degrees (bar ${BRING_DEG_A_TICK.toFixed(2)}), ${r.read.heldFarM.toFixed(3)} m from its shoulder at the most; the pressing wrist ${r.read.farM.toFixed(3)} m (bound ${BOUND_M.toFixed(2)} m), the hands ${(r.read.apartM * 1000).toFixed(1)} mm apart at the least; the source's turn ${turn0} before and ${turnOf(n, side)} after`);
      expect(turn0, "the source's turn: to the men").toBe(2);
      holdsThePress(n, side, r, `boombox ${nth + 1}, turned to the men`, brought);
      expect(n.world.shop?.tapeDoorOpen, "the door").toBe(true);
      expect(deg, "the boombox turned as it was, the press over, degrees").toBeLessThan(0.5);
      expect(turnOf(n, side), "the source's turn after the press").toBe(2);
      expect(r.read.apartM, "the two hands' joints apart at the least, metres").toBeGreaterThanOrEqual(MEN_APART_M);
    }, 120_000);
  }

  it("turned to the men, a second Shift and T while it is being brought and a third while the finger is over the key start nothing: one press, heard once, both back where they were", () => {
    const { n, side } = toTheMen(1, "own");
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      if (i === 60 || i === 140) shiftT(n, true);
      if (i === 68 || i === 148) shiftT(n, false);
    });
    console.log(`MEASURED turned to the men, second and third Shift and T during the press: comings ${r.read.comings}, tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}, the boombox ended ${(r.read.endM * 1000).toFixed(2)} mm from where it was, the pressing hand back by tick ${r.read.backAt}`);
    holdsThePress(n, side, r, "turned to the men, Shift and T three times", true);
    expect(n.world.shop?.tapeDoorOpen).toBe(true);
    expect(turnOf(n, side), "the source's turn after the press").toBe(2);
  }, 120_000);

  it(`turned to the men, the button let go at tick ${LET_GO_AT} of the brought press: the pressing hand goes no farther, no key, nothing heard, the door shut, both hands empty`, () => {
    const { n, side } = toTheMen(1, "own");
    const by = otherOf(side);
    const rest: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
    const box0: Vec3 = [...moreOf(n.world)[side].thing!.p] as Vec3;
    let outAtLetGo = 0;
    let boxAtLetGo = 0;
    let outAfter = 0;
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      const out = dist(n.world.hands[by].wrist.p, rest);
      if (i === LET_GO_AT) {
        outAtLetGo = out;
        boxAtLetGo = dist(moreOf(n.world)[side].thing!.p as Vec3, box0);
        n.up();
      } else if (i > LET_GO_AT) outAfter = Math.max(outAfter, out);
    });
    console.log(`MEASURED turned to the men, the button let go at tick ${LET_GO_AT} of the brought press: the boombox had gone ${(boxAtLetGo * 1000).toFixed(1)} mm by then and the pressing hand ${(outAtLetGo * 1000).toFixed(1)} mm from its rest; after it the pressing hand was ${(outAfter * 1000).toFixed(1)} mm from that rest at the most; comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}`);
    expect(outAtLetGo, "the pressing hand had left its rest").toBeGreaterThan(0.05);
    expect(outAfter, "the pressing hand goes no farther toward the key").toBeLessThanOrEqual(outAtLetGo + 0.001);
    expect(r.read.comings, "no fingertip comes onto a key").toBe(0);
    expect(r.tape, "nothing of the tape is heard").toEqual([]);
    expect(n.world.shop?.tapeDoorOpen, "the door stays shut").toBe(false);
    expect(r.read.farM, "the pressing wrist from its shoulder").toBeLessThanOrEqual(BOUND_M);
    expect(n.world.hands[by].holds).toBeNull();
    expect(n.world.hands[side].holds, "the carrying hand let it go").toBeNull();
  }, 120_000);

  it("turned to the men, Tab at tick 30 of the brought press: the press is made once, the boombox is taken back and stays in the hand where it was, the pointer moved after", () => {
    const { n, side } = toTheMen(1, "own");
    const id = n.box()!.id;
    const box0: Vec3 = [...moreOf(n.world)[side].thing!.p] as Vec3;
    const q0 = qOf(n, side);
    const r = eject(n, side, BROUGHT_TICKS, (i) => {
      if (i === 30) n.key("switch", true);
    });
    n.key("switch", false);
    const ended = r.read.endM;
    n.go(0.4, 0.3, 20);
    n.step(40);
    const after = dist(moreOf(n.world)[side].thing!.p as Vec3, box0);
    const deg = degOf(q0, qOf(n, side));
    console.log(`MEASURED turned to the men, Tab at tick 30 of the brought press: comings ${r.read.comings}, keys [${[...r.read.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}; the boombox went ${(r.read.movedM * 1000).toFixed(1)} mm at the most, ended ${(ended * 1000).toFixed(2)} mm from where it was and stood ${(after * 1000).toFixed(2)} mm and ${deg.toFixed(2)} degrees from it with the pointer moved`);
    expect([...r.read.keys], "the key the fingertip came onto").toEqual([`${r.by}:eject`]);
    expect(r.read.comings, "comings onto the key").toBe(1);
    expect(r.tape.filter((s) => s === "tape.buttons"), "the key heard").toHaveLength(1);
    expect(n.world.shop?.tapeDoorOpen).toBe(true);
    expect(r.read.heldTurnDeg, "the carrying wrist's most turn in a tick, degrees").toBeLessThanOrEqual(BRING_DEG_A_TICK);
    expect(ended, "the boombox where it was, the press over").toBeLessThan(0.001);
    expect(after, "and there still, the pointer moved").toBeLessThan(0.001);
    expect(deg, "turned as it was, degrees").toBeLessThan(0.5);
    expect(n.world.hands[side].holds, "still in the hand").toBe(id);
    expect(n.world.hands[r.by].holds).toBeNull();
  }, 120_000);
});

// A BOOMBOX IN EACH HAND (the lead's B9790: "Guard against release, different IDs, a second tap, leaving or
// resetting, and occupied hands; no stale surprise"). The first of three latched in the right hand by Tab, the
// second taken by the left. Eject is the other hand's finger, and the other hand is not empty: Shift and T presses
// nothing, moves nothing, and nothing of it waits for the hand to come empty. PASSED AS WRITTEN, NOT SEEN RED: with
// the stop on the other hand's hold and mode taken out of `ejectBox` for one run (Dec 17, 2026) it passed still,
// another stop holds it too; which one is UNKNOWN. Plain T, the carrying hand's own, is not
// pressed here: the shop keeps one playing and one door for all three boomboxes (src/shop/system.ts, the lead's),
// and a play would stand over the Eject at the row's end.
describe("a served boombox in each hand (B9790, occupied hands): Shift and T presses nothing and nothing waits", () => {
  it("the first latched in the right hand, the second in the left: Shift and T is no key, no sound, nothing moved; the left's let go, nothing comes of it; the right's taken again, Shift and T presses once", () => {
    const n = bought(0);
    const w = n.world;
    lookAtIt(n);
    expect(take(n)).toBe("right");
    sitBack(n);
    const first = n.box()!.id;
    const second = w.shop.bought.map((row) => w.things.list.find((t) => t.data?.bought === row.uid)!)[1]!;
    tab(n);
    n.step(10);
    // (the look to the left, as lookAtIt makes it for one lying there; then the take, as `take` makes it)
    n.go(0.9, 0.95, 5);
    n.down();
    n.step(2);
    n.go(-0.9, -0.95, 20);
    n.up();
    n.step(5);
    const top = (): Vec3 => [second.p[0], second.p[1] + 0.149, second.p[2]];
    const s = n.mouse.screenOf(top())!;
    n.go(s[0], s[1], 20);
    n.step(10);
    n.key("lean", true);
    n.step(60);
    const leaned = n.mouse.screenOf(top());
    if (leaned) n.go(leaned[0], leaned[1], 6);
    n.step(20);
    n.down();
    n.step(120);
    sitBack(n);
    expect([w.hands.left.holds, w.hands.right.holds], "a boombox in each hand").toEqual([second.id, first]);
    const seen = (label: string, ticks: number, each?: (i: number) => void) => {
      const s0 = n.sounds().length;
      const u0 = n.uses().length;
      const at = (side: HandSide): Vec3 | null => {
        const t = moreOf(w)[side].thing;
        return t ? [t.p[0], t.p[1], t.p[2]] : null;
      };
      const t0 = { left: at("left"), right: at("right") };
      const w0 = { left: [...w.hands.left.wrist.p] as Vec3, right: [...w.hands.right.wrist.p] as Vec3 };
      const r = { comings: 0, keys: new Set<string>(), thingM: { left: 0, right: 0 }, wristM: { left: 0, right: 0 }, tape: [] as string[], uses: [] as string[] };
      let was = false;
      for (let i = 0; i < ticks; i++) {
        each?.(i);
        n.step(1);
        let on = false;
        for (const side of ["left", "right"] as const) {
          const k = keyUnder(w, side);
          if (k) r.keys.add(`${side}:${k.key}`);
          on ||= !!k;
          const t = at(side);
          if (t && t0[side]) r.thingM[side] = Math.max(r.thingM[side], dist(t, t0[side]!));
          r.wristM[side] = Math.max(r.wristM[side], dist(w.hands[side].wrist.p, w0[side]));
        }
        if (on && !was) r.comings++;
        was = on;
      }
      r.tape = tapeSounds(n, s0);
      r.uses = n.uses().slice(u0);
      console.log(`MEASURED a boombox in each hand, ${label}: comings ${r.comings}, keys [${[...r.keys].join(" ")}], tape sounds [${r.tape.join(" ")}], uses [${r.uses.join(" ")}], door ${w.shop?.tapeDoorOpen ? "open" : "shut"}; the left's went ${(r.thingM.left * 1000).toFixed(2)} mm, the right's ${(r.thingM.right * 1000).toFixed(2)} mm; the wrists left ${(r.wristM.left * 1000).toFixed(2)} mm, right ${(r.wristM.right * 1000).toFixed(2)} mm; holds left ${w.hands.left.holds}, right ${w.hands.right.holds}`);
      return r;
    };
    const press = (i: number) => {
      if (i === 0) shiftT(n, true);
      if (i === 20) shiftT(n, false);
    };
    const none = (r: ReturnType<typeof seen>, what: string) => {
      expect(r.comings, `${what}: a fingertip onto a key`).toBe(0);
      expect(r.tape, `${what}: heard`).toEqual([]);
      expect(r.uses, `${what}: used`).toEqual([]);
      expect(w.shop?.tapeDoorOpen ?? false, `${what}: the door`).toBe(false);
    };
    // (300 ticks: past the 240 a brought press takes, BROUGHT_TICKS)
    const both = seen("Shift and T", 300, press);
    none(both, "a boombox in each hand");
    for (const side of ["left", "right"] as const) {
      expect(both.thingM[side], `the ${side} hand's boombox moved, metres`).toBeLessThan(0.0005);
      expect(both.wristM[side], `the ${side} wrist moved, metres`).toBeLessThan(0.0005);
    }
    expect([w.hands.left.holds, w.hands.right.holds]).toEqual([second.id, first]);
    n.up();
    const after = seen("the left's let go, 300 ticks on", 300);
    none(after, "the left's let go");
    expect(after.thingM.right, "the right hand's boombox moved, the left's let go, metres").toBeLessThan(0.0005);
    expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, first]);
    tab(n);
    n.step(5);
    n.down();
    seen("Tab and the button, the right's taken again", 150);
    const once = seen("Shift and T, the left hand empty", 300, press);
    expect(once.comings).toBe(1);
    expect([...once.keys]).toEqual(["left:eject"]);
    expect(once.tape).toEqual(["tape.buttons"]);
    expect(once.uses).toEqual([]);
    expect(w.shop?.tapeDoorOpen).toBe(true);
    expect(w.hands.right.holds).toBe(first);
  }, 120_000);
});

// WHAT THE EYES HAVE OF THE PRESS (the lead's B9995, Dec 17, 2026: "Shift+T crosses the arms like an X across the
// cassette, so the player cannot see it work", "keep a reproducible test of existing obstruction"). The look is
// turned back to the boombox by the real controls, as in the lead's own take: Tab (the carrying hand stays), a
// drag on empty space, Tab, the button again. Read on the first tick the fingertip is on Eject, the hands as
// src/hands/built.ts draws them, the elbows where src/hands/sleeve.ts has them (elbowFor), the eyes at the head:
//   the cassette's side toward the eyes (the cosine between its way out and the line to them);
//   CROSSED: the pressing wrist past the carrying wrist, on the carrying hand's side of it, metres across;
//   COVERED: the line from the eyes to the middle of the tape door within EYES_CLEAR_M of the middle line of a
//   forearm (wrist to elbow). EYES_CLEAR_M is MY OWN BAR, not the lead's: the sleeve's half width at the wrist
//   as mouse.ts reads it (BOOM_CLEAR.sleeveM[0], 40 mm), its narrowest.
// The line to the Eject key itself is printed, not barred: the finger is on it.
// SEEN RED as it stands (c80b40c5), every row barred: 7 failed, 3 passed. The three right-hand carries, as they
// lay and turned to the men, are crossed and covered (the pressing wrist 35, 159 and 97 mm past the carrying one;
// a forearm's middle line 37, 16 and 6 mm from the line to the tape door); the left-hand carries are neither; and
// the first boombox in the hand across, as it lay, is pressed as it is carried with the cassette's side AWAY from
// the eyes (cosine -0.84). Those seven are held here AS THEY ARE, AN OPEN OBSTRUCTION (EYES_OBSTRUCTED,
// EYES_AWAY), so a mend shows in this row; nothing here says the picture is right.
const EYES_CLEAR_M = BOOM_CLEAR.sleeveM[0];
const EYES_OBSTRUCTED = new Set<string>(["1 own 0", "1 own 2", "3 own 0", "3 own 2", "2 across 0", "2 across 2"]);
const EYES_AWAY = new Set<string>(["1 across 0"]);
const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The least way between two straight pieces, metres. */
const piecesApart = (p1: Vec3, q1: Vec3, p2: Vec3, q2: Vec3): number => {
  const d1 = sub3(q1, p1);
  const d2 = sub3(q2, p2);
  const r = sub3(p1, p2);
  const a = dot3(d1, d1);
  const e = dot3(d2, d2);
  const f = dot3(d2, r);
  const c = dot3(d1, r);
  const b = dot3(d1, d2);
  const den = a * e - b * b;
  let s = den > 1e-12 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
  let t = (b * s + f) / e;
  if (t < 0) {
    t = 0;
    s = Math.max(0, Math.min(1, -c / a));
  } else if (t > 1) {
    t = 1;
    s = Math.max(0, Math.min(1, (b - c) / a));
  }
  return Math.hypot(p1[0] + d1[0] * s - p2[0] - d2[0] * t, p1[1] + d1[1] * s - p2[1] - d2[1] * t, p1[2] + d1[2] * s - p2[2] - d2[2] * t);
};
const turned = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
describe("what the eyes have of the Eject press on a served boombox, the look turned back to it (B9995): the arms crossed over the cassette, AN OPEN OBSTRUCTION", () => {
  for (const [nth, which] of ROWS) {
    for (const fs of [0, 2] as const) {
      const name = `${nth + 1} ${which} ${fs}`;
      const open = EYES_OBSTRUCTED.has(name);
      const away = EYES_AWAY.has(name);
      it(`boombox ${nth + 1} of 3, the hand ${which === "own" ? "on its side" : "across"}, ${fs === 0 ? "as it lay" : "F twice (to the men)"}: ${open ? "OPEN, the pressing wrist past the carrying one and a forearm over the tape door" : away ? "OPEN, the cassette's side away from the eyes" : "the pressing hand on its own side and the tape door clear of both forearms"}`, () => {
        const { n, side } = takenOnce(nth, which);
        const w = n.world;
        const by = otherOf(side);
        const sgn = n.box()!.p[0] < 0 ? -1 : 1;
        tab(n);
        n.step(2);
        n.up();
        n.step(3);
        n.go(0.91 * sgn, -0.9, 1);
        n.step(2);
        n.down();
        n.step(2);
        n.go(0.01 * sgn, 0.44, 38);
        n.step(2);
        n.up();
        n.step(6);
        tab(n);
        n.step(4);
        n.go(0, -0.4444, 1);
        n.step(2);
        n.down();
        n.step(20);
        expect(w.hands[side].holds, "still in the hand, the look turned back").toBe(n.box()!.id);
        for (let k = 0; k < fs; k++) {
          n.key("turn", true);
          n.step(4);
          n.key("turn", false);
          n.step(146);
        }
        const look = (n.mouse.save() as { s: { yaw: number; pitch: number } }).s;
        let read: { facing: number; crossedM: number; doorM: [number, number]; keyM: [number, number]; armsM: number; inPicture: boolean } | null = null;
        for (let i = 0; i < 300; i++) {
          if (i === 0) shiftT(n, true);
          if (i === 8) shiftT(n, false);
          n.step(1);
          if (read || !keyUnder(w, by)) continue;
          const t = moreOf(w)[side].thing!;
          const eye = w.hands.head.p as Vec3;
          const at = (v: Vec3): Vec3 => {
            const r = turned(t.q as number[], v);
            return [t.p[0] + r[0], t.p[1] + r[1], t.p[2] + r[2]];
          };
          const key = at([BOOM_KEYS.x.eject, BOOM_KEYS.topY + BOOM_KEYS.upM, BOOM_KEYS.z]);
          const door = at([0, BOOM_DOOR.hingeY + BOOM_DOOR.highM / 2, BOOM_DOOR.hingeZ + 0.0065]);
          const toEye = sub3(eye, t.p as Vec3);
          const lean = headLean(w);
          const arm = (hs: HandSide) => {
            const g = builtHandPose(w, hs);
            return { wrist: g.wrist.p as Vec3, elbow: elbowFor(hs, (lean ? { ...g.wrist, lean, withHead: true } : g.wrist) as never).elbow };
          };
          const P = arm(by);
          const C = arm(side);
          read = {
            facing: dot3(turned(t.q as number[], [0, 0, 1]), toEye) / Math.hypot(toEye[0], toEye[1], toEye[2]),
            crossedM: by === "left" ? P.wrist[0] - C.wrist[0] : C.wrist[0] - P.wrist[0],
            doorM: [piecesApart(eye, door, P.wrist, P.elbow), piecesApart(eye, door, C.wrist, C.elbow)],
            keyM: [piecesApart(eye, key, P.wrist, P.elbow), piecesApart(eye, key, C.wrist, C.elbow)],
            armsM: piecesApart(P.wrist, P.elbow, C.wrist, C.elbow),
            inPicture: n.inPicture(key) && n.inPicture(door),
          };
        }
        expect(read, "a fingertip came onto Eject").not.toBeNull();
        const r = read!;
        const mm = (v: number) => (v * 1000).toFixed(0);
        console.log(`MEASURED boombox ${nth + 1} of 3, the ${side} hand carries, F ${fs} time(s), look yaw ${((look.yaw * 180) / Math.PI).toFixed(1)} pitch ${((look.pitch * 180) / Math.PI).toFixed(1)} degrees, at the press: the cassette's side to the eyes cos ${r.facing.toFixed(2)}; the key and the door in the picture ${r.inPicture}; the pressing wrist past the carrying one by ${mm(r.crossedM)} mm (under 0: on its own side); the eyes' line to the tape door's middle from the pressing forearm ${mm(r.doorM[0])} mm, from the carrying forearm ${mm(r.doorM[1])} mm; to the Eject key ${mm(r.keyM[0])} and ${mm(r.keyM[1])} mm; the two forearms' middle lines ${mm(r.armsM)} mm apart`);
        expect(r.inPicture, "the key and the door in the picture").toBe(true);
        if (open) {
          expect(r.crossedM, "OPEN: the pressing wrist past the carrying wrist, metres").toBeGreaterThan(0);
          expect(Math.min(...r.doorM), "OPEN: a forearm over the line to the tape door, metres").toBeLessThan(EYES_CLEAR_M);
        } else if (away) {
          expect(r.facing, "OPEN: the cassette's side away from the eyes").toBeLessThan(0);
        } else {
          expect(r.facing, "the cassette's side toward the eyes").toBeGreaterThan(0);
          expect(r.crossedM, "the pressing wrist past the carrying wrist, metres").toBeLessThanOrEqual(0);
          expect(Math.min(...r.doorM), "the eyes' line to the tape door from the nearer forearm, metres").toBeGreaterThanOrEqual(EYES_CLEAR_M);
        }
      }, 120_000);
    }
  }
});
