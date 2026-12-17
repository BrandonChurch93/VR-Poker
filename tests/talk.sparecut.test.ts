// B9815, B9864 (the lead, Dec 16 and 17, 2026): SAL'S SPARE HAND DOES NOT JUMP WHERE AN ACTION CUTS A CARRY.
// Tests only: nothing here is read by the build.
//
// On a serve both of his hands come up ready over the rail (src/scenes/sal/built/serve.ts, `sideOut`), and on
// the slide the one that does not carry goes home over 16 ticks. An action that cuts the slide inside those
// ticks (a "take a fold", a "read a hand": his serving arm is kept by its own rule) left the spare arm with
// no plan at all: it was that action's in one tick.
//
// The night is sal_scene_second's P3, played as the game plays it: the list read, preset night.later, seed
// 6, the made-up player playing, a glass bought on tick 30 and a lighter on tick 2130. His right hand carries
// the lighter; "take a fold" cuts the carry on its 8th tick. A lone built man, rough, drawn on every tick
// from the tick the shop has the lighter's serve. Nothing names a tick of his: the serve, its slide, the
// thing's side and the cut are read from the world.
//
//  1. the night has the case: an action other than his "serve" is his within the slide's first 16 ticks.
//  2. on every tick of the slide, and for 32 ticks after it, the wrist of the hand that does not carry goes
//     no further than the table's bar in one tick (src/scenes/table/handsteps.ts STEPS, 60 mm).
//
// PRINTED, NOT HELD: that wrist's way on each tick of the 12 before and the 24 after the cut, and the change
// of that way from the tick before (the lead's B9852: both sides of the spare hand's window).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { serveSide, serveWayOf } from "../src/scenes/table/bought";
import { STEPS } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const mm = (m: number): string => (m * 1000).toFixed(1);
/** A cap, not a pin: the lighter's serve is over by then or the night is. */
const NIGHT_CAP = 6_000;
/** The spare arm's ease (./serve.ts SERVE_ARM_EASE_TICKS) and how long after the slide the wrist is still read. */
const EASE_TICKS = 16, TAIL_TICKS = 32;
const BUYS: readonly (readonly [number, string])[] = [[30, "glass"], [2130, "lighter"]];

interface Row { tick: number; action: string; sliding: number | null; step: number }
interface Read { rows: Row[]; side: "L" | "R" | null; slideFrom: number; cutAt: number; cutBy: string }

let read: Promise<Read> | null = null;
const played = (): Promise<Read> => (read ??= (async () => {
  await readTheList();
  const man: BuiltSal = await joinFromDisk("rough");
  seatSal(man, config);
  man.stepped = false;
  const night = startNight({ preset: "night.later", seed: 6, autoplay: true });
  const w = night.engine.world;
  night.setSource({
    name: "scripted",
    at(tick) {
      const input = stillInputs(tick, config);
      for (const [t, thing] of BUYS) if (t + night.startTick === tick) input.presses.push(`shop.buy:${thing}`);
      return input;
    },
  });
  const at = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const rows: Record<"L" | "R", Row[]> = { L: [], R: [] };
  let uid: string | null = null, side: "L" | "R" | null = null, slideFrom = -1, cutAt = -1, cutBy = "", tail = TAIL_TICKS, drawn = false;
  while (w.tick < NIGHT_CAP && tail > 0) {
    night.engine.step(1);
    const serve = w.shop.serve;
    if (uid === null && serve?.item === "lighter") uid = serve.uid;
    if (uid === null) continue;
    const mine = serve?.uid === uid ? serve : null;
    const sliding = mine?.phase === "sliding";
    if (sliding && slideFrom < 0) slideFrom = w.tick;
    if (sliding && side === null) {
      const thing = w.things.list.find((t) => t.data?.bought === uid);
      const way = thing ? serveWayOf(w.things.list, thing) : null;
      if (way && !way.byFloor) side = serveSide(way.rest[0]) === 1 ? "R" : "L";
    }
    const action = w.men.Sal!.action;
    if (slideFrom >= 0 && cutAt < 0 && action !== "serve" && w.tick - slideFrom < EASE_TICKS) [cutAt, cutBy] = [w.tick, action];
    if (slideFrom >= 0 && !sliding) tail--;
    man.drawAt(w as never, w.tick);
    man.root.updateMatrixWorld(true);
    for (const s of ["L", "R"] as const) {
      man.root.getObjectByName(`hand_${s}`)!.getWorldPosition(at[s]);
      if (drawn) rows[s].push({ tick: w.tick, action, sliding: sliding ? w.tick - slideFrom : null, step: at[s].distanceTo(was[s]) });
      was[s].copy(at[s]);
    }
    drawn = true;
  }
  man.dispose();
  return { rows: side ? rows[side] : [], side, slideFrom, cutAt, cutBy };
})());

describe("B9815, sal_scene_second's P3 (rough): his spare hand where an action cuts a carry's first ticks", () => {
  it("row 1: the night has the case", async () => {
    const { side, slideFrom, cutAt, cutBy, rows } = await played();
    expect(slideFrom, "the lighter's slide read").toBeGreaterThan(0);
    expect(side, "the lighter is carried, and on a side").not.toBeNull();
    expect(cutAt, `an action other than his "serve" within the slide's first ${EASE_TICKS} ticks`).toBeGreaterThan(0);
    console.log(`B9815 P3: the lighter slides from tick ${slideFrom}, his spare hand is hand_${side}, "${cutBy}" cuts on tick ${cutAt} (the slide's tick ${cutAt - slideFrom}).`);
    const near = rows.filter((r) => r.tick >= cutAt - 12 && r.tick <= cutAt + 24);
    console.log(`B9815 P3, PRINTED, NOT HELD: hand_${side}, tick: way in the tick (change from the tick before), mm: ${near.map((r, i) => `${r.tick}${r.tick === cutAt ? " CUT" : ""}: ${mm(r.step)} (${i ? `${r.step >= near[i - 1]!.step ? "+" : ""}${mm(r.step - near[i - 1]!.step)}` : "-"})`).join("; ")}`);
  });

  it("row 2: the wrist of the hand that does not carry goes no further than the table's bar in one tick", async () => {
    const { rows, side, slideFrom } = await played();
    const read = rows.filter((r) => r.tick >= slideFrom);
    expect(read.length, "ticks read").toBeGreaterThan(TAIL_TICKS);
    const over = read.filter((r) => r.step > STEPS.stepMostM);
    const most = read.reduce((a, r) => (r.step > a.step ? r : a));
    console.log(`B9815 P3: hand_${side}, ${read.length} ticks from the slide's first: longest ${mm(most.step)} mm on tick ${most.tick} ("${most.action}"); over ${mm(STEPS.stepMostM)} mm: ${over.map((r) => `${r.tick} (${mm(r.step)}, "${r.action}")`).join(", ") || "none"}`);
    expect(over.map((r) => `tick ${r.tick}: ${mm(r.step)} mm in "${r.action}"`), `hand_${side}: ticks over the bar`).toEqual([]);
  });
});
