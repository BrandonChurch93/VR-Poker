// B9746, B9777 (the lead, Dec 16, 2026): ON A SERVE NO BONE OF SAL'S HANDS GOES THROUGH HIS OWN GLASS.
// Tests only: nothing here is read by the build.
//
// Three nights played by the player's own presses, every tick drawn (a lone built man, rough: the bones are the
// same in both tiers): the shop list night and night.first with five buys (tests/talk.servefloor.test.ts), and
// the lead's draw night without the draw (preset night.later, seven things bought on ticks 30 to 36, the ante
// and the turn paid on asking). From the tick the shop has a serve to the tick his action is no longer the
// serve's, the wrist bone and the fifteen finger bones of each hand, and three points along each forearm, are
// swept in 8 parts from where they were the tick before against the solid of glass.Sal (radius 39 mm, height
// 85 mm, where the world has it, only while it stands on the table in no hand), as
// tests/scene.sal.takeoff-exit.test.ts row 3 and tests/scene.sal.takeoff-glass.test.ts measure a take-off.
//
//  1. no bone inside the solid.
//  2. every bone 20 mm clear of it (the take-off's bar).
//
// PRINTED WITH EACH RUN OF TICKS, read and not named:
//  - the stretch: the payment, the reach under the table, the carry (the slide to the thing's come-down) or the
//    shove (a thing by the floor), the release (the slide after the come-down), the way home (no serve in the
//    shop, his action still the serve's);
//  - the hand: the one the thing's way is on, or the free one;
//  - whose the hand is on the run's nearest tick: beside the man a second one is drawn on the same world with
//    no serve in the shop. Where one of the arm's three bones is turned differently from the second man's, the
//    rig has the arm; where the arm is turned the same but the wrist stands more than 1 mm away, the arm is
//    his action's own and the serve's lean carries it; otherwise the pose is his action's own. A turned arm
//    is not only the reach's: the clear of the felt and rail turns the free arm too. (On the way home the shop
//    has no serve for either, so it is not told there.) Beside it, how near the second man's same hand is to
//    the glass on that tick: what his action alone would give.
//  - PRINTED, NOT HELD: each wrist's longest way in one tick and every tick it goes over the table's bar
//    (src/scenes/table/handsteps.ts STEPS, 60 mm), from the first serve to 32 ticks after the last. Other
//    rows hold that bar; here it is read so that a change for the glass shows what it did to the wrists.
// Nothing names a tick of his: serves, their stretches and the thing's way are read from the world.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight, type NightOptions } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type World } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { serveSide, serveWayOf } from "../src/scenes/table/bought";
import { STEPS } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const mm = (m: number): string => (m * 1000).toFixed(1);
/** A cap, not a pin: the night's serves are over by then or the night is. */
const NIGHT_CAP = 13_000;
/** Printing only: the wrists' steps are read on to this many ticks after the last serve is his action no more. */
const TAIL_TICKS = 32;
/** Printing only: `GLASS_SERVE_ROWS=from-to` prints every tick of that span, both hands. */
const ROWS = (process.env.GLASS_SERVE_ROWS ?? "1-0").split("-").map(Number);
/** The solid of glass.Sal (m), and the bar of row 2 (the take-off's CLEAR_M). */
const GLASS_R = 0.039, GLASS_H = 0.085, CLEAR_M = 0.02;
/** A hand is the rig's on a tick its wrist stands further than this from where his action alone has it (m). */
const RIG_FROM_M = 0.001;
/** An arm is turned by the serve's layers on a tick one of its three bones is turned further than this from his action's (rad), in the bone's own frame. */
const ARM_FROM_RAD = 0.002;
const ARM = ["upper_arm", "forearm", "hand"] as const;
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const SIDES = ["L", "R"] as const;
type Side = (typeof SIDES)[number];
const BONES: Record<Side, string[]> = {
  L: ["hand_L", ...FINGERS.flatMap((g) => [1, 2, 3].map((j) => `${g}_${j}_L`))],
  R: ["hand_R", ...FINGERS.flatMap((g) => [1, 2, 3].map((j) => `${g}_${j}_R`))],
};
/** Points along the forearm, as shares of the way from the elbow to the wrist. */
const FOREARM_AT = [0.25, 0.5, 0.75];
const NAMES: Record<Side, string[]> = {
  L: [...BONES.L, ...FOREARM_AT.map((s) => `forearm_L at ${s} of its length`)],
  R: [...BONES.R, ...FOREARM_AT.map((s) => `forearm_R at ${s} of its length`)],
};

type Buys = readonly (readonly [number, string])[];
const SEVEN: Buys = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray"].map((thing, i) => [30 + i, thing] as const);
interface NightDef { name: string; opts: NightOptions; buys: Buys; plays: boolean }
const ALL_NIGHTS: readonly NightDef[] = [
  { name: "the shop list night", opts: { mode: "live", seed: 1, byHands: true }, buys: [[200, "boombox"], [201, "camera"], [202, "extinguisher"], [203, "clippers"], [204, "tonic"], [1598, "lighter"]], plays: false },
  { name: "night.first, five buys", opts: { preset: "night.first", mode: "live", seed: 1, byHands: true, autoplay: false }, buys: [[200, "ball"], [201, "darts"], [202, "dice"], [203, "clippers"], [204, "quarters"]], plays: false },
  { name: "night.later, seven buys, the ante and the turn paid", opts: { preset: "night.later", mode: "live", seed: 1, byHands: true }, buys: SEVEN, plays: true },
];
/** Printing only: `GLASS_SERVE_NIGHT=words` runs the nights whose name has those words. */
const ONLY_NIGHT = process.env.GLASS_SERVE_NIGHT;
const NIGHTS: readonly NightDef[] = ONLY_NIGHT ? ALL_NIGHTS.filter((n) => n.name.includes(ONLY_NIGHT)) : ALL_NIGHTS;

const nightOf = (opts: NightOptions, buys: Buys, plays: boolean) => {
  const night = startNight(opts);
  const w: World = night.engine.world;
  const down = (-35 * Math.PI) / 360;
  const state = { issued: -1 };
  night.setSource({
    name: "scripted",
    at(tick) {
      const input = stillInputs(tick, config);
      if (plays) input.head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [Math.sin(down), 0, 0, Math.cos(down)] } as typeof input.head;
      for (const [t, thing] of buys) if (t === tick) input.presses.push(`shop.buy:${thing}`);
      const { pending, view, stepNumber } = w.game;
      if (plays && pending?.actor === "You" && view && state.issued !== stepNumber && (pending.what === "ante" || pending.what === "turn")) {
        const stacks = pending.what === "ante" ? config.game.anteStacks : view.toCallDollars / config.game.stackValue;
        const action: PlayerInput = stacks ? { do: "push_stacks", stacks } : { do: "knock" };
        input.presses.push("move:" + JSON.stringify(action));
        state.issued = stepNumber;
      }
      return input;
    },
  });
  return { w, step: (): void => void night.engine.step(1) };
};

const fromDisc = (p: THREE.Vector3, c: readonly number[], r: number, h: number): number => {
  const dr = Math.hypot(p.x - c[0]!, p.z - c[2]!) - r;
  const dy = Math.abs(p.y - c[1]!) - h / 2;
  return dr <= 0 && dy <= 0 ? Math.max(dr, dy) : Math.hypot(Math.max(dr, 0), Math.max(dy, 0));
};

/** The serve in hand: its name, the side its thing's way is on (0 by the floor, null not yet chosen), its come-down. */
interface Serving { uid: string; item: string; side: 1 | -1 | 0 | null; downTick: number }
/** One run of ticks of one stretch of one serve on which one hand has a bone under the bar. */
interface Run {
  serve: string;
  stretch: string;
  hand: string;
  from: number;
  to: number;
  least: number;
  bone: string;
  at: number;
  whose: string;
  inside: number;
}
interface Read { runs: Run[]; serves: string[]; ticks: number; measured: number; stepsTold: string; nearest: Record<Side, string> }

const reads = new Map<string, Promise<Read>>();
const played = (name: string): Promise<Read> => {
  let p = reads.get(name);
  if (!p) {
    p = (async () => {
      const def = NIGHTS.find((n) => n.name === name)!;
      await readTheList();
      const man: BuiltSal = await joinFromDisk("rough");
      seatSal(man, config);
      man.stepped = false;
      // HIS ACTION ALONE: a second man on the same seat, drawn on the same world with no serve in the shop.
      const alone: BuiltSal = await joinFromDisk("rough");
      seatSal(alone, config);
      alone.stepped = false;
      const n = nightOf(def.opts, def.buys, def.plays);
      const v = new THREE.Vector3();
      const pointsOf = (m: BuiltSal, s: Side): THREE.Vector3[] => {
        const b = BONES[s].map((x) => m.root.getObjectByName(x)!.getWorldPosition(new THREE.Vector3()));
        const elbow = m.root.getObjectByName(`forearm_${s}`)!.getWorldPosition(new THREE.Vector3());
        return [...b, ...FOREARM_AT.map((share) => elbow.clone().lerp(b[0]!, share))];
      };
      const runs: Run[] = [];
      const open: Partial<Record<Side, Run>> = {};
      const serves: string[] = [];
      const nearest: Record<Side, { m: number; told: string }> = { L: { m: Infinity, told: "" }, R: { m: Infinity, told: "" } };
      let was: Record<Side, THREE.Vector3[]> | null = null;
      // The serve in hand: its name, the side its thing's way is on (0 by the floor), its come-down.
      let now = null as Serving | null;
      // PRINTED, NOT HELD: each wrist's way from the tick before, on every tick from the first serve on.
      const steps: Record<Side, { most: number; at: number; over: string[] }> = { L: { most: 0, at: -1, over: [] }, R: { most: 0, at: -1, over: [] } };
      let left = def.buys.length, measured = 0, tail = TAIL_TICKS;
      while (n.w.tick < NIGHT_CAP && (left > 0 || now || tail > 0)) {
        if (left === 0 && !now) tail--;
        n.step();
        const w = n.w;
        const drawn = man.drawAt(w as never, w.tick);
        man.root.updateMatrixWorld(true);
        alone.drawAt({ ...w, shop: { ...w.shop, serve: null } } as never, w.tick);
        alone.root.updateMatrixWorld(true);
        const pts: Record<Side, THREE.Vector3[]> = { L: pointsOf(man, "L"), R: pointsOf(man, "R") };
        const serve = w.shop.serve;
        const before: Serving | null = now;
        if (serve && serve.uid !== before?.uid) {
          now = { uid: serve.uid, item: serve.item, side: null, downTick: Infinity };
          serves.push(`${serve.item} (${serve.uid}) from tick ${w.tick}`);
          left--;
        }
        if (!serve && now && w.men.Sal!.action !== "serve") now = null;
        if (serve && now && now.side === null && serve.phase === "sliding") {
          const thing = w.things.list.find((t) => t.data?.bought === serve.uid);
          const way = thing ? serveWayOf(w.things.list, thing) : null;
          if (way) {
            now.side = way.byFloor ? 0 : serveSide(way.rest[0]);
            now.downTick = way.byFloor ? Infinity : way.downTick;
          }
        }
        const glass = w.things.list.find((x) => x.id === "glass.Sal");
        if (now && was && glass && glass.where === "table" && glass.heldBy === null) {
          measured++;
          const stretch = !serve ? "the way home" : serve.phase === "taking_payment" ? "the payment" : serve.phase === "reaching_under" ? "the reach under the table" : now.side === 0 ? "the shove by the floor" : w.tick <= now.downTick ? "the carry" : "the release";
          for (const s of SIDES) {
            const hand = now.side === null ? `hand_${s}` : now.side === 0 ? `hand_${s} (the thing by the floor)` : (now.side === 1) === (s === "L") ? `hand_${s}, the thing's` : `hand_${s}, the free one`;
            const off = pts[s][0]!.distanceTo(alone.root.getObjectByName(`hand_${s}`)!.getWorldPosition(v));
            const turned = Math.max(...ARM.map((b) => man.root.getObjectByName(`${b}_${s}`)!.quaternion.angleTo(alone.root.getObjectByName(`${b}_${s}`)!.quaternion)));
            const alonePts = pointsOf(alone, s);
            const aloneNear = Math.min(...alonePts.map((p) => fromDisc(p, glass.p, GLASS_R, GLASS_H)));
            const whose =
              (!serve
                ? "not told"
                : turned > ARM_FROM_RAD
                  ? `an arm the serve's layers have turned (wrist ${mm(off)} mm from his action's)`
                  : off > RIG_FROM_M
                    ? `his action's own arm, carried ${mm(off)} mm by the serve's lean`
                    : "his action's own pose") + `; drawn with no serve in the shop this hand is ${mm(aloneNear)} mm from the glass`;
            let least = Infinity, which = "", whichAt = pts[s][0]!;
            for (let i = 0; i < pts[s].length; i++) {
              for (let k = 1; k <= 8; k++) {
                const d = fromDisc(v.lerpVectors(was[s][i]!, pts[s][i]!, k / 8), glass.p, GLASS_R, GLASS_H);
                if (d < least) {
                  least = d;
                  which = NAMES[s][i]!;
                  whichAt = pts[s][i]!;
                }
              }
            }
            if (w.tick >= ROWS[0]! && w.tick <= ROWS[1]!) {
              const at = pts[s][0]!;
              console.log(`B9777 row ${name} tick ${w.tick} ${serve ? `${serve.phase}@${w.tick - serve.since}` : "no serve in the shop"} ${w.men.Sal!.action} (since ${w.men.Sal!.actionSince}${w.men.Sal!.cutOf ? `, cut ${w.men.Sal!.cutOf.action} of ${w.men.Sal!.cutOf.since}` : ""}${w.men.Sal!.before ? `, before ${w.men.Sal!.before.action} of ${w.men.Sal!.before.since}` : ""}) hand_${s}: nearest ${mm(least)} mm (${which} at [${whichAt.x.toFixed(4)}, ${whichAt.y.toFixed(4)}, ${whichAt.z.toFixed(4)}]); wrist [${at.x.toFixed(4)}, ${at.y.toFixed(4)}, ${at.z.toFixed(4)}], ${mm(at.distanceTo(was[s][0]!))} mm from the tick before, ${mm(off)} mm from his action's, arm turned ${turned.toFixed(3)} rad from it; his action alone ${mm(aloneNear)} mm from the glass; the draw's layers: ${drawn.order.join(" ")}`);
            }
            if (least < nearest[s].m) nearest[s] = { m: least, told: `${mm(least)} mm (${which}, tick ${w.tick}, ${now.item}, ${stretch}, ${whose})` };
            let run = open[s];
            if (least >= CLEAR_M) {
              delete open[s];
              continue;
            }
            if (!run || run.serve !== `${now.item} (${now.uid})` || run.stretch !== stretch || run.to !== w.tick - 1) {
              run = { serve: `${now.item} (${now.uid})`, stretch, hand, from: w.tick, to: w.tick, least: Infinity, bone: "", at: -1, whose, inside: 0 };
              open[s] = run;
              runs.push(run);
            }
            run.to = w.tick;
            run.hand = hand;
            if (least < 0) run.inside++;
            if (least < run.least) {
              run.least = least;
              run.bone = which;
              run.at = w.tick;
              run.whose = whose;
            }
          }
        }
        if (was && serves.length > 0) {
          for (const s of SIDES) {
            const d = pts[s][0]!.distanceTo(was[s][0]!);
            if (d > steps[s].most) [steps[s].most, steps[s].at] = [d, w.tick];
            if (d > STEPS.stepMostM) steps[s].over.push(`${w.tick} (${mm(d)})`);
          }
        }
        was = pts;
      }
      const ticks = n.w.tick;
      man.dispose();
      alone.dispose();
      const stepsTold = SIDES.map((s) => `hand_${s} longest ${mm(steps[s].most)} mm (tick ${steps[s].at}), ${steps[s].over.length} over ${mm(STEPS.stepMostM)} mm${steps[s].over.length ? `: ticks ${steps[s].over.join(", ")}` : ""}`).join("; ");
      return { runs, serves, ticks, measured, stepsTold, nearest: { L: nearest.L.told, R: nearest.R.told } };
    })();
    reads.set(name, p);
  }
  return p;
};

const told = (r: Run): string =>
  `${r.serve}, ${r.stretch}, ${r.hand}, ticks ${r.from} to ${r.to}: nearest ${mm(r.least)} mm (${r.bone}, tick ${r.at}, ${r.whose}), inside on ${r.inside} of ${r.to - r.from + 1} ticks`;

describe.each(NIGHTS.map((n) => n.name))("B9777, %s (rough): on a serve no bone of Sal's hands goes through his own glass", (name) => {
  it("the night has its serves; every run of ticks under the bar is printed", async () => {
    const def = NIGHTS.find((n) => n.name === name)!;
    const { runs, serves, ticks, measured, stepsTold, nearest } = await played(name);
    expect(serves.length, "serves read").toBe(def.buys.length);
    expect(measured, "ticks of a serve measured with the glass on the table in no hand").toBeGreaterThan(0);
    console.log(`B9777 ${name}, to tick ${ticks}: ${serves.join("; ")}; ${measured} ticks measured. Nearest of the night: hand_L ${nearest.L}; hand_R ${nearest.R}.`);
    for (const r of runs) console.log(`B9777 ${name}: ${told(r)}`);
    console.log(`B9777 ${name}, PRINTED, NOT HELD: a wrist's way in one tick, from the first serve to ${TAIL_TICKS} ticks after the last: ${stepsTold}`);
  });

  it("row 1: no bone inside the solid of glass.Sal", async () => {
    const { runs } = await played(name);
    expect(runs.filter((r) => r.inside > 0).map(told), `${name}: runs of ticks with a bone inside glass.Sal`).toEqual([]);
  });

  it("row 2: every bone 20 mm clear of the solid of glass.Sal", async () => {
    const { runs } = await played(name);
    expect(runs.map(told), `${name}: runs of ticks with a bone under 20 mm from glass.Sal`).toEqual([]);
  });
});
