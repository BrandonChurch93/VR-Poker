// B9828, B9874 (the lead, Dec 16 and 17, 2026): SAL'S LEFT HAND DOES NOT JUMP WHERE A "DEAL" CUTS A SERVE.
// Tests only: nothing here is read by the build.
//
// An action that cuts his "serve" leaves the serving arm to go out of its reach over the serve's own ease
// (src/scenes/sal/built/man.ts, `serveArmOut`). The deck rides his left hold on a deal, and from the deal's
// second step that rule had his left arm whole: the arm was the deal's in one tick.
//
// The night is the lead's draw night without the draw, as tests/talk.glassserve.test.ts plays it: preset
// night.later, live, seed 1, by hands, seven things bought on ticks 30 to 36, the ante and the turn paid. A
// lone built man, rough, drawn on every tick from the first tick the shop has a serve. Nothing names a tick
// of his: the cuts are read from his own row in the world (his action "deal", `cutOf` a "serve").
//
// A SECOND MAN, THE DEAL ALONE: the same tier drawn on the same world on every tick with no serve in the shop,
// so his arm is the deal's own (the deck's ride as it is with nothing cut).
//
//  1. the night has the case: a "deal" that cut a "serve" before the night's cap.
//  2. from the cut to 64 ticks after it (the serve's ease, the deal's pick of the deck, the first of the ride:
//     the exit into the deal as it is without a serve), while that deal is his action, his left wrist goes no
//     further than the table's bar in one tick (src/scenes/table/handsteps.ts STEPS, 60 mm), and his right
//     wrist no further than the bar or than the deal alone takes it on that tick (it takes the cards off the
//     deck by the deal's own file: tests/men.dealride prints those steps and does not ask them).
//  3. THE DECK'S HAND IS THE DEAL'S OWN ONCE THE SERVE'S EASE IS OVER: from 16 ticks after the cut (./serve.ts
//     SERVE_ARM_EASE_TICKS) to the end of the read his left hold (sal_hold_L) and his left wrist stand where
//     the deal alone has them, to HELD_M. The pick and the ride are the deal's, untouched: nothing here waits,
//     starts again or moves a tick of the deal (the world is written by the engine alone).
//
// PRINTED, NOT HELD: his left wrist's way and his left hold's way on each tick of the 32 before and the 64 after
// each such cut, and how far his wrist stands from the deal alone's. The ticks BEFORE the cut are the serve's own (its taking up again after
// a "shuffle" is over the bar on this night: another seam, not this file's to hold).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { STEPS } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const mm = (m: number): string => (m * 1000).toFixed(1);
/** A cap, not a pin: the night's first deals over a serve are before it or the row 1 says so. */
const NIGHT_CAP = 1_600;
/** How long after a cut the hands are read, the serve's arm ease (./serve.ts SERVE_ARM_EASE_TICKS), and the ticks printed before a cut. */
const READ_TICKS = 64, EASE_TICKS = 16, BEFORE_TICKS = 32;
/** Float room for "the same place" (m). */
const HELD_M = 0.0005;
const BUYS: readonly (readonly [number, string])[] = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray"].map((thing, i) => [30 + i, thing] as const);

interface Row { tick: number; action: string; since: number; step: number; stepR: number; aloneStepR: number; holdStep: number; wristOff: number; holdOff: number }
interface Read { rows: Row[]; cuts: number[] }

let read: Promise<Read> | null = null;
const played = (): Promise<Read> => (read ??= (async () => {
  await readTheList();
  const man: BuiltSal = await joinFromDisk("rough");
  seatSal(man, config);
  man.stepped = false;
  const alone: BuiltSal = await joinFromDisk("rough");
  seatSal(alone, config);
  alone.stepped = false;
  const night = startNight({ preset: "night.later", mode: "live", seed: 1, byHands: true });
  const w = night.engine.world;
  const down = (-35 * Math.PI) / 360;
  const state = { issued: -1 };
  night.setSource({
    name: "scripted",
    at(tick) {
      const input = stillInputs(tick, config);
      input.head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [Math.sin(down), 0, 0, Math.cos(down)] } as typeof input.head;
      for (const [t, thing] of BUYS) if (t === tick) input.presses.push(`shop.buy:${thing}`);
      const { pending, view, stepNumber } = w.game;
      if (pending?.actor === "You" && view && state.issued !== stepNumber && (pending.what === "ante" || pending.what === "turn")) {
        const stacks = pending.what === "ante" ? config.game.anteStacks : view.toCallDollars / config.game.stackValue;
        const action: PlayerInput = stacks ? { do: "push_stacks", stacks } : { do: "knock" };
        input.presses.push("move:" + JSON.stringify(action));
        state.issued = stepNumber;
      }
      return input;
    },
  });
  const at = new THREE.Vector3(), was = new THREE.Vector3(), atR = new THREE.Vector3(), wasR = new THREE.Vector3(), aR = new THREE.Vector3(), aWasR = new THREE.Vector3(), hWas = new THREE.Vector3(), v = new THREE.Vector3(), u = new THREE.Vector3();
  const rows: Row[] = [];
  const cuts: number[] = [];
  let served = false, drawn = false;
  while (w.tick < NIGHT_CAP) {
    night.engine.step(1);
    if (!served && w.shop.serve) served = true;
    if (!served) continue;
    const sal = w.men.Sal!;
    if (sal.action === "deal" && sal.cutOf?.action === "serve" && sal.actionSince === w.tick) cuts.push(w.tick);
    man.drawAt(w as never, w.tick);
    man.root.updateMatrixWorld(true);
    alone.drawAt({ ...w, shop: { ...w.shop, serve: null } } as never, w.tick);
    alone.root.updateMatrixWorld(true);
    man.root.getObjectByName("hand_L")!.getWorldPosition(at);
    man.root.getObjectByName("hand_R")!.getWorldPosition(atR);
    const wristOff = at.distanceTo(alone.root.getObjectByName("hand_L")!.getWorldPosition(v));
    const holdOff = man.root.getObjectByName("sal_hold_L")!.getWorldPosition(u).distanceTo(alone.root.getObjectByName("sal_hold_L")!.getWorldPosition(v));
    alone.root.getObjectByName("hand_R")!.getWorldPosition(aR);
    if (drawn) rows.push({ tick: w.tick, action: sal.action, since: sal.actionSince, step: at.distanceTo(was), stepR: atR.distanceTo(wasR), aloneStepR: aR.distanceTo(aWasR), holdStep: u.distanceTo(hWas), wristOff, holdOff });
    hWas.copy(u);
    was.copy(at);
    wasR.copy(atR);
    aWasR.copy(aR);
    drawn = true;
  }
  man.dispose();
  alone.dispose();
  return { rows, cuts };
})());

describe("B9828 (rough): his left hand where a \"deal\" cuts a serve", () => {
  it("row 1: the night has the case", async () => {
    const { rows, cuts } = await played();
    expect(cuts.length, `a "deal" that cut a "serve" before tick ${NIGHT_CAP}`).toBeGreaterThan(0);
    for (const cut of cuts) {
      const near = rows.filter((r) => r.tick >= cut - BEFORE_TICKS && r.tick <= cut + READ_TICKS);
      console.log(`B9828 deal over a serve, PRINTED, NOT HELD: "deal" cuts on tick ${cut}; hand_L, tick: his wrist's way in the tick (his hold's way) / his wrist from the deal alone's, mm: ${near.map((r) => `${r.tick}${r.tick === cut ? " CUT" : ""}: ${mm(r.step)} (${mm(r.holdStep)}) / ${mm(r.wristOff)}`).join(", ")}`);
    }
  });

  it("row 2: from the cut into the deal his left wrist goes no further than the table's bar in one tick, his right no further than the bar or the deal alone", async () => {
    const { rows, cuts } = await played();
    const read = rows.filter((r) => cuts.some((cut) => r.since === cut && r.tick >= cut && r.tick <= cut + READ_TICKS));
    expect(read.length, "ticks read").toBeGreaterThan(EASE_TICKS * 2);
    const over = read.filter((r) => r.step > STEPS.stepMostM || r.stepR > Math.max(STEPS.stepMostM, r.aloneStepR + HELD_M));
    const own = read.filter((r) => r.stepR > STEPS.stepMostM && r.stepR <= r.aloneStepR + HELD_M);
    const most = read.reduce((a, r) => (r.step > a.step ? r : a));
    const mostR = read.reduce((a, r) => (r.stepR > a.stepR ? r : a));
    console.log(`B9828 deal over a serve: ${read.length} ticks in ${cuts.length} cuts (ticks ${cuts.join(", ")}): hand_L longest ${mm(most.step)} mm on tick ${most.tick}, hand_R longest ${mm(mostR.stepR)} mm on tick ${mostR.tick}; over ${mm(STEPS.stepMostM)} mm: ${over.map((r) => `${r.tick} (L ${mm(r.step)}, R ${mm(r.stepR)})`).join(", ") || "none"}. NOT ASKED: the deal alone takes his right wrist over the bar on ${own.map((r) => `${r.tick} (${mm(r.stepR)}, alone ${mm(r.aloneStepR)})`).join(", ") || "no tick"}`);
    expect(over.map((r) => `tick ${r.tick}: hand_L ${mm(r.step)} mm, hand_R ${mm(r.stepR)} mm (the deal alone ${mm(r.aloneStepR)} mm)`), "ticks over the bar").toEqual([]);
  });

  it("row 3: once the serve's ease is over the deck's hand is the deal's own", async () => {
    const { rows, cuts } = await played();
    const read = rows.filter((r) => cuts.some((cut) => r.since === cut && r.tick >= cut + EASE_TICKS && r.tick <= cut + READ_TICKS));
    expect(read.length, "ticks read").toBeGreaterThan(EASE_TICKS);
    const off = read.filter((r) => r.holdOff > HELD_M || r.wristOff > HELD_M);
    const most = read.reduce((a, r) => (r.holdOff > a.holdOff ? r : a));
    console.log(`B9828 deal over a serve: ${read.length} ticks from ${EASE_TICKS} after a cut: his left hold furthest from the deal alone's ${mm(most.holdOff)} mm on tick ${most.tick} (wrist ${mm(most.wristOff)} mm)`);
    expect(off.map((r) => `tick ${r.tick}: hold ${mm(r.holdOff)} mm, wrist ${mm(r.wristOff)} mm from the deal alone's`), "ticks his left hand is not the deal's own").toEqual([]);
  });
});
