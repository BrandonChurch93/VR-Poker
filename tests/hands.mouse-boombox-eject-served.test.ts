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
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { BOOM_TAKE, EJECT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { BOOM_DOOR, doorShareOf } from "../src/shop/boomdoor";
import { keyUnder } from "../src/shop/boomkeys";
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
  const read = { keys: new Set<string>(), onTicks: 0, comings: 0, firstOn: -1, lastOn: -1, movedOnM: 0, movedM: 0, farM: 0, apartM: Infinity, byMovedM: 0 };
  const by0: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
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
    const head = n.world.hands.head.p;
    const S = shoulderOf(by, config);
    read.farM = Math.max(read.farM, dist(n.world.hands[by].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
    read.apartM = Math.min(read.apartM, handsApart(n));
    read.byMovedM = Math.max(read.byMovedM, dist(n.world.hands[by].wrist.p, by0));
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
/** The pressing takes this long at the most, ticks (MEASURED: the finger is off the key by tick 60 and the hand at its rest by 110). */
const PRESS_TICKS = 150;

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
const eject = (n: Night, held: HandSide) => {
  const by = otherOf(held);
  const rest: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
  const s0 = n.sounds().length;
  shiftT(n, true);
  const read = watch(n, held, PRESS_TICKS + 120, (i) => {
    if (i === 8) shiftT(n, false);
  });
  return { read, by, rest, tape: tapeSounds(n, s0) };
};
/** What every row holds of one press: the other hand's fingertip on Eject once, heard once, the boombox still, the wrist within the bound and back at its rest. */
const holdsThePress = (n: Night, held: HandSide, r: ReturnType<typeof eject>, label: string) => {
  expect([...r.read.keys], `${label}: the key the fingertip came onto`).toEqual([`${r.by}:eject`]);
  expect(r.read.comings, `${label}: comings onto the key`).toBe(1);
  expect(r.tape.filter((id) => id === "tape.buttons"), `${label}: the key heard`).toHaveLength(1);
  expect(r.read.movedOnM, `${label}: the boombox under the finger`).toBeLessThan(0.001);
  expect(r.read.movedM, `${label}: the boombox through the press`).toBeLessThan(0.001);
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
 * (EJECT.clearM 30 mm). With the handle taken from the side away from the keys (BOOM_TAKE, `grab`) it is a row as
 * the others are; what a press does at a grip that leaves no way is held by the row at the foot.
 */
const ROWS: readonly (readonly [number, "own" | "across"])[] = [[0, "own"], [1, "own"], [2, "own"], [0, "across"], [1, "across"]];

describe("Shift and T on each of three served boomboxes, first take (B9701, B9709)", () => {
  // (the third lies past the reach of the hand across: tests/hands.mouse-boombox-top.test.ts prints that take)
  for (const [nth, which] of ROWS) {
    it(`boombox ${nth + 1} of 3, the hand ${which === "own" ? "on its side" : "across"}${nth === 1 && which === "own" ? " (the open defect of B9724)" : ""}: Shift and T opens the door, T seats the tape and plays, T stops, Shift and T opens it again`, () => {
      const { n, side } = takenOnce(nth, which);
      const yaw = yawOf(n, side);
      expect(n.world.shop?.tapeDoorOpen).toBe(false);
      const u0 = n.uses().length;
      const first = eject(n, side);
      console.log(`MEASURED boombox ${nth + 1} of 3, the ${side} hand, ${yaw} degrees round in the hand: first Shift and T comings ${first.read.comings}, keys [${[...first.read.keys].join(" ")}], on from tick ${first.read.firstOn} to ${first.read.lastOn}, the pressing wrist ${(first.read.farM * 1000).toFixed(0)} mm from its shoulder at the most (bound ${(BOUND_M * 1000).toFixed(0)}), the hands' joints ${(first.read.apartM * 1000).toFixed(1)} mm apart at the least (EJECT.clearM ${(EJECT.clearM * 1000).toFixed(0)}), door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}`);
      holdsThePress(n, side, first, "the first Shift and T");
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
      const again = eject(n, side);
      console.log(`MEASURED boombox ${nth + 1} of 3: second Shift and T comings ${again.read.comings}, the hands' joints ${(again.read.apartM * 1000).toFixed(1)} mm apart at the least, door ${n.world.shop?.tapeDoorOpen ? "open" : "shut"}`);
      holdsThePress(n, side, again, "the second Shift and T");
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(doorShareOf(n.world)).toBe(1);
    }, 120_000);
  }

  // THE CONTROL (B9724): a grip that leaves the finger no free way. FIXTURE, MADE UP: the second boombox taken by
  // the left hand, the hand on its side, with the turn of the take switched off for that take (BOOM_TAKE.on), so
  // the grasp is the one that was: -6 degrees round in the hand, the cuff over the keys' side.
  it("a grip that leaves no free way to the key (boombox 2 of 3 in the left hand, taken as it was before BOOM_TAKE): Shift and T opens nothing, nothing is heard, the other hand stays where it rests; T plays and stops", () => {
    BOOM_TAKE.on = false;
    let taken: ReturnType<typeof takenOnce>;
    try {
      taken = takenOnce(1, "own");
    } finally {
      BOOM_TAKE.on = true;
    }
    const { n, side } = taken;
    expect(side).toBe("left");
    const u0 = n.uses().length;
    const r = eject(n, side);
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
});
