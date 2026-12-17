// THE BOOMBOX'S EJECT KEY BY THE MOUSE (the lead's B9186, Dec 16, 2026: "make the working boombox's real Eject
// control reachable with mouse hands too ... Kit/13-SHOP.md:69 play/stop/eject all upon a real free-finger button
// press and mouse input. Keep the existing T play/stop and in-world buttons ... try Shift+T when holding the
// boombox ... No duplicate events or permanent jamming after eject").
//
// MEASURED before the change (lead/gameplay ad36203b, night.later, seed 1987): the mouse had no way onto the Eject
// key. With the boombox in the hand, Shift and T was T (play, then stop); the tape's door never opened; no
// fingertip of the mouse's hands came onto any key, standing or carried.
//
// Now Shift and T with the boombox in the hand brings the OTHER hand's index fingertip down on the boombox's own
// Eject key (src/hands/sources/mouse.ts, `eject`), and the shop hears that key as it hears a fingertip of the
// headset's hands (src/shop/boomkeys.ts, keysPressed): no shop file is changed and nothing is told to the shop
// beside the hands. Every bar is by ticks; metres and millimetres are printed as measures.
// (bought, lookAtIt and take are those of tests/hands.mouse-boombox.test.ts, word for word.)
import { beforeAll, describe, expect, it } from "vitest";
import { waitForBoombox } from "./helpers/wait-for-boombox";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist, dot, norm, rot, sub } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { jointsOf } from "../src/hands/skeleton";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { EJECT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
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

const bought = () => {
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
      if (n === 30) i.presses.push("shop.buy:boombox");
      n++;
      return i;
    },
  });
  const box = () => world.things.list.find((t) => t.kind === "boombox");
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
  waitForBoombox(world, step);
  return { world, mouse, step, go, key, top, box, inPicture, uses, sounds, read, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }) };
};

/** The look: a drag on empty space from the picture's upper left to its lower right, to the look's own limits. */
const lookAtIt = (n: ReturnType<typeof bought>) => {
  n.go(-0.9, 0.95, 5);
  n.down();
  n.step(2);
  n.go(0.9, -0.95, 20);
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
  const read = { keys: new Set<string>(), onTicks: 0, comings: 0, firstOn: -1, lastOn: -1, movedOnM: 0, movedM: 0, farM: 0, apartM: Infinity };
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

describe("the boombox's Eject key by the mouse: Shift and T with the boombox in the hand (B9186)", () => {
  // B9328. From a normal table view, the player must be able to see the cassette,
  // not just a click on a hidden door. The free fingertip still has to make contact.
  for (const which of ["right", "left"] as const) {
    it(`F brings the cassette into view from the ${which} hand, then the other finger can eject it`, () => {
      const n = bought();
      const { world } = n;
      const tab = () => {
        n.key("switch", true);
        n.step(2);
        n.key("switch", false);
        n.step(8);
      };
      if (which === "left") tab();
      lookAtIt(n);
      expect(take(n)).toBe(which);
      tab();
      n.up();
      n.step(5);
      n.key("lean", false);
      n.step(105);
      n.go(0.91, -0.90, 5);
      n.down();
      n.step(2);
      n.go(0.02, -0.10, 24);
      n.up();
      n.step(35);
      tab();
      const at = n.mouse.screenOf([0.066, 0.741, 0.35])!;
      n.go(at[0], at[1], 15);
      n.down();
      n.step(80);
      expect(world.hands[which].holds).toBe(n.box()!.id);
      n.key("turn", true);
      n.step(2);
      n.key("turn", false);
      n.step(100);
      const held = moreOf(world)[which].thing!;
      const front = rot(held.q, [0, 0, 1]);
      const facesPlayer = dot(front, norm(sub(world.hands.head.p, held.p)));
      const up = rot(held.q, [0, 1, 0])[1];
      const inView = n.inPicture(held.p);
      const keys = n.sounds().length;
      shiftT(n, true);
      const r = watch(n, which, PRESS_TICKS, i => { if (i === 8) shiftT(n, false); });
      console.log("B9328", which, { at: held.p, facesPlayer, up, inView, keys: [...r.keys], farM: r.farM, apartM: r.apartM, heldM: n.read.wristMost });
      expect(inView).toBe(true);
      expect(facesPlayer).toBeGreaterThan(0.8);
      expect(up).toBeGreaterThan(0.8);
      expect([...r.keys]).toEqual([`${otherOf(which)}:eject`]);
      expect(r.comings).toBe(1);
      expect(r.movedOnM).toBeLessThan(0.001);
      expect(r.farM).toBeLessThanOrEqual(BOUND_M);
      expect(n.read.wristMost).toBeLessThanOrEqual(BOUND_M);
      expect(r.apartM).toBeGreaterThanOrEqual(EJECT.clearM - 0.0005);
      expect(tapeSounds(n, keys).filter(id => id === "tape.buttons")).toHaveLength(1);
      expect(doorShareOf(world)).toBe(1);
      expect(world.hands[which].holds).toBe(n.box()!.id);
      pressT(n);
      expect(doorShareOf(world)).toBe(0);
      expect(world.shop?.boomboxPlaying).toBe(true);
    }, 90_000);
  }
  for (const which of ["right", "left"] as const) {
    for (const leaned of [true, false]) {
      it(`the ${which} hand carries it, ${leaned ? "leaned to it (E down)" : "sat back (E up)"}: the other hand's fingertip comes onto Eject once, the door opens, the boombox does not move under the finger`, () => {
        const n = bought();
        const { world } = n;
        if (which === "left") {
          n.key("switch", true);
          n.step(2);
          n.key("switch", false);
          n.step(10);
        }
        lookAtIt(n);
        const side = take(n);
        expect(side, `the ${which} hand took it`).toBe(which);
        if (!leaned) {
          n.key("lean", false);
          n.step(150);
        }
        const by = otherOf(which);
        // the tape plays first where he leans (the eject then stops it); where he sits back it does not play
        if (leaned) pressT(n);
        expect(world.shop?.boomboxPlaying).toBe(leaned);
        expect(world.shop?.tapeDoorOpen).toBe(false);
        const rest: Vec3 = [world.hands[by].wrist.p[0], world.hands[by].wrist.p[1], world.hands[by].wrist.p[2]];
        const s0 = n.sounds().length;
        const u0 = n.uses().length;
        shiftT(n, true);
        let openedAt = -1;
        let fullAt = -1;
        const read = watch(n, which, PRESS_TICKS, (i) => {
          if (i === 8) shiftT(n, false);
          if (openedAt < 0 && world.shop?.tapeDoorOpen) openedAt = i;
          if (fullAt < 0 && doorShareOf(world) >= 1) fullAt = i;
        });
        console.log(
          `${which} hand carries, ${leaned ? "leaned" : "sat back"}: fingertip on ${[...read.keys].join(",") || "no key"} for ${read.onTicks} ticks (ticks ${read.firstOn} to ${read.lastOn} after the key), came on ${read.comings} time(s); ` +
            `tape sounds ${tapeSounds(n, s0).join(",") || "none"}; uses ${n.uses().slice(u0).join(",") || "none"}; door open from tick ${openedAt}, fully at ${fullAt}; ` +
            `boombox moved ${(read.movedOnM * 1000).toFixed(1)} mm with the finger on, ${(read.movedM * 1000).toFixed(1)} mm over the whole press; ` +
            `pressing wrist at most ${read.farM.toFixed(3)} m from its leaned shoulder (arm ${ARM_M} m, bound ${BOUND_M.toFixed(2)} m); joints of the two hands at least ${(read.apartM * 1000).toFixed(0)} mm apart; ` +
            `pressing wrist ${(dist(world.hands[by].wrist.p, rest) * 1000).toFixed(1)} mm from its rest after`,
        );
        // one real press of one key by the hand that does not carry it
        expect([...read.keys]).toEqual([`${by}:eject`]);
        expect(read.comings).toBe(1);
        // what the shop made of it: the keys' click once, the tape stopped if it played, no play, no reseating
        expect(tapeSounds(n, s0).filter((id) => id === "tape.buttons")).toHaveLength(1);
        expect(tapeSounds(n, s0)).not.toContain("tape.load");
        expect(n.uses().slice(u0)).toEqual(leaned ? ["use.boombox.stop"] : []);
        expect(world.shop?.boomboxPlaying).toBe(false);
        // the door: open from the press, all the way BOOM_DOOR.openTicks later
        expect(world.shop?.tapeDoorOpen).toBe(true);
        expect(openedAt).toBeGreaterThanOrEqual(read.firstOn);
        expect(openedAt).toBeLessThanOrEqual(read.firstOn + 2);
        expect(fullAt - openedAt).toBeGreaterThanOrEqual(BOOM_DOOR.openTicks - 2);
        expect(fullAt - openedAt).toBeLessThanOrEqual(BOOM_DOOR.openTicks + 2);
        expect(doorShareOf(world)).toBe(1);
        // the boombox is held still under the finger, and is still in the hand
        expect(read.movedOnM).toBeLessThan(0.001);
        expect(read.movedM).toBeLessThan(0.001);
        expect(world.hands[which].holds).toBe(n.box()!.id);
        // the pressing hand: inside the reach's bound, clear of the carrying hand, back at its rest
        expect(read.farM).toBeLessThanOrEqual(BOUND_M);
        expect(read.apartM).toBeGreaterThanOrEqual(EJECT.clearM - 0.0005);
        expect(dist(world.hands[by].wrist.p, rest)).toBeLessThan(0.002);
        expect(world.hands[by].holds).toBeNull();
      }, 300_000);
    }
  }

  it("no jam: a second Shift and T finds the door open and leaves it open; T seats the tape, shuts the door and plays; T stops; Shift and T ejects again", () => {
    const n = bought();
    const { world } = n;
    lookAtIt(n);
    const side = take(n)!;
    expect(side).not.toBeNull();
    const press = () => {
      shiftT(n, true);
      return watch(n, side, PRESS_TICKS, (i) => {
        if (i === 8) shiftT(n, false);
      });
    };
    let s0 = n.sounds().length;
    expect(press().comings).toBe(1);
    expect(world.shop?.tapeDoorOpen).toBe(true);
    expect(tapeSounds(n, s0)).toEqual(["tape.buttons"]);
    // again: the key is heard again (its click), the door stays, nothing is used
    s0 = n.sounds().length;
    const u0 = n.uses().length;
    expect(press().comings).toBe(1);
    expect(tapeSounds(n, s0)).toEqual(["tape.buttons"]);
    expect(n.uses().slice(u0)).toEqual([]);
    expect(world.shop?.tapeDoorOpen).toBe(true);
    expect(doorShareOf(world)).toBe(1);
    // T: the tape is seated, the door shuts over BOOM_DOOR.shutTicks, it plays
    s0 = n.sounds().length;
    n.key("tip", true);
    let shutAt = -1;
    let closedAt = -1;
    const t = watch(n, side, 80, (i) => {
      if (i === 20) n.key("tip", false);
      if (shutAt < 0 && world.shop?.tapeDoorOpen === false) shutAt = i;
      if (shutAt >= 0 && closedAt < 0 && doorShareOf(world) <= 0) closedAt = i;
    });
    console.log(`T after the eject: tape sounds ${tapeSounds(n, s0).join(",")}; door shutting from tick ${shutAt}, shut at ${closedAt} (${closedAt - shutAt} ticks; BOOM_DOOR.shutTicks ${BOOM_DOOR.shutTicks}); fingertip on a key ${t.onTicks} ticks`);
    expect(tapeSounds(n, s0)).toEqual(["tape.buttons", "tape.load", "tape.hiss", config.music.tape.id]);
    expect(n.uses().slice(u0)).toEqual(["use.boombox.play"]);
    expect(world.shop?.boomboxPlaying).toBe(true);
    expect(world.shop?.tapeDoorOpen).toBe(false);
    expect(closedAt - shutAt).toBeGreaterThanOrEqual(BOOM_DOOR.shutTicks - 2);
    expect(closedAt - shutAt).toBeLessThanOrEqual(BOOM_DOOR.shutTicks + 2);
    expect(t.onTicks, "T is the carrying hand's finger, not a fingertip on a key").toBe(0);
    // T: stops, the door stays shut
    pressT(n);
    expect(world.shop?.boomboxPlaying).toBe(false);
    expect(world.shop?.tapeDoorOpen).toBe(false);
    expect(n.uses().slice(u0)).toEqual(["use.boombox.play", "use.boombox.stop"]);
    // T plays again, and Shift and T ejects the playing tape
    pressT(n);
    expect(world.shop?.boomboxPlaying).toBe(true);
    s0 = n.sounds().length;
    expect(press().comings).toBe(1);
    expect(tapeSounds(n, s0).filter((id) => id === "tape.buttons")).toHaveLength(1);
    expect(n.uses().slice(u0)).toEqual(["use.boombox.play", "use.boombox.stop", "use.boombox.play", "use.boombox.stop"]);
    expect(world.shop?.boomboxPlaying).toBe(false);
    expect(world.shop?.tapeDoorOpen).toBe(true);
    // and it is put back where it stood, the door open, by the button's up
    n.up();
    n.step(150);
    expect(world.hands[side].holds).toBeNull();
    expect(n.box()!.asleep).toBe(true);
    expect(world.shop?.tapeDoorOpen).toBe(true);
  }, 300_000);

  it("no second event: Shift and T twice in a row, the pointer moving under the press, and the button let go under the press give one coming-on at the most, and T works after", () => {
    // twice in a row, six ticks apart, and the pointer moving all the while
    {
      const n = bought();
      lookAtIt(n);
      const side = take(n)!;
      const s0 = n.sounds().length;
      shiftT(n, true);
      const read = watch(n, side, PRESS_TICKS, (i) => {
        if (i === 3) shiftT(n, false);
        if (i === 6) shiftT(n, true);
        if (i === 9) shiftT(n, false);
        if (i >= 10 && i < 70) n.mouse.push(n.world.tick, { type: "move", x: 0.9 - 0.1 * Math.sin(i / 5), y: -0.95 + 0.1 * Math.abs(Math.sin(i / 7)) });
      });
      console.log(`twice in a row with the pointer moving: came on ${read.comings} time(s), keys ${[...read.keys].join(",")}; tape sounds ${tapeSounds(n, s0).join(",")}; boombox moved ${(read.movedOnM * 1000).toFixed(1)} mm with the finger on`);
      expect(read.comings).toBe(1);
      expect([...read.keys]).toEqual([`${otherOf(side)}:eject`]);
      expect(tapeSounds(n, s0)).toEqual(["tape.buttons"]);
      expect(read.movedOnM).toBeLessThan(0.001);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
    }
    // the button let go at each of these ticks after the key
    for (const upAt of [10, 25, 32, 38, 45]) {
      const n = bought();
      lookAtIt(n);
      // (its rest is read before the boombox is taken: since B9229 the empty hand rests out of the carried boombox's
      // way, MEASURED 99.9 mm from here, and comes back here when the boombox is let go)
      const before = { left: n.world.hands.left.wrist.p, right: n.world.hands.right.wrist.p };
      const rests: Record<HandSide, Vec3> = { left: [before.left[0], before.left[1], before.left[2]], right: [before.right[0], before.right[1], before.right[2]] };
      const side = take(n)!;
      const by = otherOf(side);
      const rest = rests[by];
      const s0 = n.sounds().length;
      shiftT(n, true);
      const read = watch(n, side, 300, (i) => {
        if (i === 8) shiftT(n, false);
        if (i === upAt) n.up();
      });
      const ejected = n.world.shop?.tapeDoorOpen === true;
      console.log(`button let go ${upAt} ticks after the key: came on ${read.comings} time(s); tape sounds ${tapeSounds(n, s0).join(",") || "none"}; door open ${ejected}; the boombox asleep ${n.box()!.asleep}; pressing wrist ${(dist(n.world.hands[by].wrist.p, rest) * 1000).toFixed(1)} mm from its rest`);
      expect(read.comings).toBeLessThanOrEqual(1);
      expect(tapeSounds(n, s0)).toEqual(read.comings === 1 ? ["tape.buttons"] : []);
      expect(ejected).toBe(read.comings === 1);
      expect(n.world.hands.left.holds).toBeNull();
      expect(n.world.hands.right.holds).toBeNull();
      expect(n.box()!.asleep).toBe(true);
      expect(dist(n.world.hands[by].wrist.p, rest)).toBeLessThan(0.002);
      // taken again, T plays (seating the tape if it was out)
      const again = take(n);
      expect(again).not.toBeNull();
      const s1 = n.sounds().length;
      pressT(n);
      expect(n.world.shop?.boomboxPlaying).toBe(true);
      expect(n.world.shop?.tapeDoorOpen).toBe(false);
      expect(tapeSounds(n, s1).includes("tape.load")).toBe(ejected);
    }
  }, 300_000);

  it("where it cannot be a real press there is none: the other hand full; and with no boombox in the hand (empty, then his glass) Shift and T is T", () => {
    // the left hand has his keys, the right the boombox
    {
      const n = bought();
      const { world } = n;
      n.key("switch", true);
      n.step(2);
      n.key("switch", false);
      n.step(10);
      const keys = world.things.list.find((t) => t.kind === "keys")!;
      const at = n.mouse.screenOf(keys.p as Vec3)!;
      n.go(at[0], at[1], 20);
      n.step(10);
      n.down();
      n.step(80);
      expect(world.hands.left.holds).toBe(keys.id);
      n.key("switch", true);
      n.step(2);
      n.key("switch", false);
      n.step(10);
      n.up();
      n.step(30);
      lookAtIt(n);
      expect(take(n)).toBe("right");
      expect(world.hands.left.holds).toBe(keys.id);
      const s0 = n.sounds().length;
      const u0 = n.uses().length;
      const left: Vec3 = [world.hands.left.wrist.p[0], world.hands.left.wrist.p[1], world.hands.left.wrist.p[2]];
      let leftMoved = 0;
      shiftT(n, true);
      const read = watch(n, "right", PRESS_TICKS, (i) => {
        if (i === 8) shiftT(n, false);
        leftMoved = Math.max(leftMoved, dist(world.hands.left.wrist.p, left));
      });
      console.log(`the left hand full: fingertip on a key ${read.onTicks} ticks; the left wrist moved ${(leftMoved * 1000).toFixed(1)} mm; tape sounds ${tapeSounds(n, s0).join(",") || "none"}; uses ${n.uses().slice(u0).join(",") || "none"}`);
      expect(read.onTicks).toBe(0);
      expect(leftMoved).toBeLessThan(0.001);
      expect(tapeSounds(n, s0)).toEqual([]);
      expect(n.uses().slice(u0)).toEqual([]);
      expect(world.shop?.tapeDoorOpen).toBe(false);
      expect(world.shop?.boomboxPlaying, "and it is no play").toBe(false);
      // T is still T
      pressT(n);
      expect(world.shop?.boomboxPlaying).toBe(true);
    }
    // no boombox in the hand: the same night by T and by Shift and T, hand for hand
    {
      const run = (shift: boolean) => {
        const n = bought();
        const { world } = n;
        const bottle = world.things.list.find((t) => t.id === "glass.You")!;
        const press = () => {
          n.mouse.push(world.tick, { type: "key", code: code("tip"), down: true, shift });
          n.step(40);
          n.mouse.push(world.tick, { type: "key", code: code("tip"), down: false, shift });
          n.step(40);
        };
        // empty hands, the boombox standing by the floor
        press();
        const at = n.mouse.screenOf(bottle.p as Vec3)!;
        n.go(at[0], at[1], 20);
        n.step(10);
        n.down();
        n.step(80);
        const took = world.hands.right.holds;
        press();
        return { took, bottle: bottle.id, door: world.shop?.tapeDoorOpen, sounds: n.sounds().join(","), hands: JSON.stringify([world.hands.left.wrist, world.hands.right.wrist, world.hands.left.curl, world.hands.right.curl]), things: JSON.stringify(world.things.list.map((t) => [t.id, t.p, t.q])) };
      };
      const plain = run(false);
      const shifted = run(true);
      console.log(`no boombox in the hand: the right hand took ${plain.took}; by T and by Shift and T the hands, the things and the sounds are ${plain.hands === shifted.hands && plain.things === shifted.things && plain.sounds === shifted.sounds ? "the same" : "NOT the same"}`);
      expect(plain.took).toBe(plain.bottle);
      expect(shifted).toEqual(plain);
      expect(shifted.door).toBe(false);
    }
  }, 300_000);
});
