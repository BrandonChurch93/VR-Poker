// NO LOOSE THING OF THE TABLE GOES FURTHER THAN 60 MM IN A TICK AS IT IS DRAWN, PATHS INCLUDED (the lead's
// rulings B528, B785 (4) and B850 (2), Dec 5, 2026). One whole night (`night.first`, seed 2, the made-up player
// playing the player's moves; the sound's list read first as the page reads it, `readTheList`) is stepped tick
// by tick on the rough tier, the headset's; at every tick the three built men and the table are drawn, and the
// place every thing of `world.things` is drawn at (its row of its kind's one instanced mesh, or its own
// object) is read against the place it was drawn at on the tick before. A thing not drawn on either tick (it
// is away, or hidden in a hand) has no step on that tick.
// Whose a step over 60 mm is:
//   - the player's: the thing is in a hand of the player's on either tick (the made-up player's hands here);
//   - a man's hold's own: a hold of a man (left or right) itself went over 60 mm in the tick and the thing is
//     drawn within WITH_HOLD_M of it (his hand goes that far with the thing in it: the men's builders');
//   - the table's: every other. Counted by kind and by what the man who moves it (its stamp's seat, or its
//     seat) is doing. These are what is held: none of a card, a stack or any other thing but a man's glass, and
//     of a man's glass GLASS_OVER_MOST or fewer (a holding line: see there).
// What was there before (MEASURED by the joiner's probe on seeds 2, 5 and 9, which reads the world's place and
// not the drawn one): a stack that lands on a pile was lifted to its top in one tick (466 steps, to 234 mm:
// mended in pathAt, the pile is climbed on the way); a card laid down from a man's hand and put on a path on
// the same tick (a fold, a discard, a gather) was at its path's start at once (577 steps, to 373 mm: mended
// in cards.ts, what is left of its way from the hand rides on its path: wayLeftOf).
// No browser and nothing rendered: the scene's own objects are read, as tests/table.fansteps.test.ts reads them.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.${TIER}.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const SEED = 2;
const TIER = (process.env.LETGO_TIER ?? "rough") as "rough" | "film";
/** B528: no thing goes further than this in a tick, metres. */
const STEP_MOST_M = 0.06;
/** The lead's bar for the largest step of all (B785, 4): under this, metres. */
const LARGEST_UNDER_M = 0.1;
/** A thing this near a man's hold that itself went over STEP_MOST_M in the tick went with his hand, metres. */
const WITH_HOLD_M = 0.3;

/** The table's steps over 60 mm in the night of every thing but a man's glass. */
const TABLE_OVER_MOST = 0;
/**
 * A HOLDING LINE, NOT THE BAR (what is asked is 0, as the lead's B832 (3) has it for the fan): the steps over
 * 60 mm of a man's glass that the table draws in his hand at a sip (draw.ts, carryGlass). MEASURED Dec 5, 2026
 * on this night, 16: 8 of Donnie's while he sips; 8 of Sal's, of which 6 on the tick his sip is cut by another
 * action with the glass still up (it is drawn back at its place on the felt at once: the largest, 407.4 mm at
 * tick 27536, as he calls for the cards). When a glass may be in the hand is the gate's (`mayCarryGlass` of
 * the holds' builder, ruling B818: it waits for the join's tip); this goes to 0 in the gate's commit or is
 * said again there with what is left.
 */
const GLASS_OVER_MOST = 16;
/** The three built men and the table of the rough tier, built into one root as the page builds them. */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: TIER, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk(TIER) })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: TIER });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  return {
    // The table's own group: its instanced meshes and the objects of the things that have one are its children.
    root: (every! as THREE.InstancedMesh).parent as THREE.Object3D,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: TIER, diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};


// PROBE (the lead's B5180 (2)): the let go by tick: the wad's place and turn and the hand's place on every tick from the last hold to the wad at rest. Not a rule; removed after the read.
import { writeFileSync } from "node:fs";
import { stepsOnMove } from "../src/scenes/table/onmove";
const ANTE = 3540;
it("the let go by tick", async () => {
  const read = await readTheList();
  const scene = await sceneOf();
  const out: string[] = [];
  try {
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const WHO = ["Vince", "Donnie"] as const;
    const roots = { Vince: (builtVinceState().man as unknown as { root: THREE.Object3D }).root, Donnie: (builtDonnieState().man as unknown as { root: THREE.Object3D }).root };
    const holds = { Vince: (builtVinceState().man as unknown as { body: { holds: { R: THREE.Object3D } } }).body.holds.R, Donnie: (builtDonnieState().man as unknown as { body: { holds: { R: THREE.Object3D } } }).body.holds.R };
    const bones: Record<string, Record<string, THREE.Object3D>> = { Vince: {}, Donnie: {} };
    for (const w of WHO) roots[w].traverse((o) => { if ((o as THREE.Bone).isBone && /^hand_[RL]$/.test(o.name) && !bones[w]![o.name]) bones[w]![o.name] = o; });
    const m = new THREE.Matrix4();
    type W = { p: number[]; q: number[]; tp: number[]; tq: number[]; held: string; where: string; asleep: boolean };
    type T = { tick: number; action: string; R: number[]; Rq: number[]; holdR: number[]; wads: Record<string, W>; moves: Record<string, { touch: number; letGo: number; alone: boolean }> };
    const all: Record<string, T[]> = { Vince: [], Donnie: [] };
    const P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
    for (let i = 0; i < 400000; i++) {
      n.engine.step(1);
      scene.draw(world, SEED);
      const tick = world.tick;
      if (tick < ANTE - 60) continue;
      if (tick > ANTE + 140) break;
      let top: THREE.Object3D = roots.Vince; while (top.parent) top = top.parent;
      top.updateMatrixWorld(true);
      const drawn = new Map<string, { p: number[]; q: number[] }>();
      for (const o of scene.root.children) {
        const mesh = o as THREE.InstancedMesh;
        if (!mesh.isInstancedMesh || !Array.isArray(o.userData.rows) || !mesh.visible) continue;
        const ids = mesh.userData.rows as string[];
        for (let r = 0; r < mesh.count; r++) {
          const id = ids[r]; if (!id || !id.startsWith("stack.")) continue;
          mesh.getMatrixAt(r, m); m.premultiply(mesh.matrixWorld);
          const e = m.elements; if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
          m.decompose(P, Q, S);
          drawn.set(id, { p: P.toArray(), q: Q.toArray() });
        }
      }
      for (const w of WHO) {
        const s = world.men[w];
        const wads: Record<string, W> = {}; const moves: T["moves"] = {};
        for (const t of world.things.list) {
          if (t.kind !== "stack" || t.data.mvSeat !== w) continue;
          const on = stepsOnMove(world.things.list, t);
          if (on) moves[t.id] = { touch: on.steps.touch, letGo: on.steps.letGo, alone: Boolean(on.alone) };
          const d = drawn.get(t.id);
          if (d) wads[t.id] = { p: d.p, q: d.q, tp: [...t.p], tq: [...t.q], held: String(t.heldBy), where: JSON.stringify(t.where), asleep: t.asleep };
        }
        const hb = bones[w]!.hand_R!;
        all[w]!.push({ tick, action: `${s.action}.${s.variant} since ${s.actionSince}`, R: hb.getWorldPosition(new THREE.Vector3()).toArray(), Rq: hb.getWorldQuaternion(new THREE.Quaternion()).toArray(), holdR: holds[w].getWorldPosition(new THREE.Vector3()).toArray(), wads, moves });
      }
    }
    const far = (a: readonly number[], b: readonly number[]) => 1000 * Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    const flat = (a: readonly number[], b: readonly number[]) => 1000 * Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
    const m1 = (p: readonly number[]) => `[${(p[0]! * 1000).toFixed(1)},${(p[1]! * 1000).toFixed(1)},${(p[2]! * 1000).toFixed(1)}]`;
    const quat = (q: readonly number[]) => new THREE.Quaternion(q[0], q[1], q[2], q[3]);
    const deg = (r: number) => (r * 180) / Math.PI;
    /** Yaw about the upright, then pitch, then roll (YXZ), degrees. */
    const ypr = (q: readonly number[]) => { const e = new THREE.Euler().setFromQuaternion(quat(q), "YXZ"); return `${deg(e.y).toFixed(1)}, ${deg(e.x).toFixed(1)}, ${deg(e.z).toFixed(1)}`; };
    const turn = (a: readonly number[], b: readonly number[]) => deg(quat(a).angleTo(quat(b)));
    out.push(`night.first seed ${SEED}, tier ${TIER}, ${read.timed} (${read.said}); a tick ${(1000 / config.clock.tickHz).toFixed(2)} ms; the men are drawn on whole steps of 4 ticks.`);
    out.push(`Every place is the DRAWN one, world mm: the wrist is the bone hand_R; the hold is the body's holds.R; the wad is its row of the table's instanced mesh. The wad's turn: yaw about the upright, pitch, roll (YXZ), degrees, and the angle from the tick before.`);
    for (const who of WHO) {
      const rows = all[who]!;
      const ids = [...new Set(rows.flatMap((t) => Object.keys(t.moves)))];
      for (const id of ids) {
        const mv = rows.find((t) => t.moves[id])!.moves[id]!;
        const withWad = rows.filter((t) => t.wads[id]);
        if (!withWad.length) continue;
        // At rest: the first tick from which its drawn place and turn do not change to the last tick read.
        let rest = withWad[withWad.length - 1]!.tick;
        for (let k = withWad.length - 1; k > 0; k--) { const a = withWad[k]!.wads[id]!, b = withWad[k - 1]!.wads[id]!; if (far(a.p, b.p) > 1e-4 || turn(a.q, b.q) > 1e-3) break; rest = withWad[k - 1]!.tick; }
        out.push(`\n== ${who}, ${id}: the giver's touch ${mv.touch}, let go ${mv.letGo}${mv.alone ? " (goes alone)" : ""}; drawn at rest from tick ${rest}; ticks ${mv.letGo - 8} to ${rest + 3} ==`);
        out.push(` tick | his action | wrist: place, step mm | hold R: place, step mm | wad: place, step mm (flat, up) | wad's turn yaw, pitch, roll deg; turn from the tick before deg | wad's middle from the hold: flat mm, up mm | the thing in the world: held by, where, asleep; its own place less the drawn one mm`);
        const at = (tick: number) => rows.find((t) => t.tick === tick);
        for (let t = mv.letGo - 8; t <= rest + 3; t++) {
          const a = at(t), b = at(t - 1);
          if (!a || !b) continue;
          const wa = a.wads[id], wb = b.wads[id];
          const mark = t === mv.letGo ? "  <- LET GO" : t === mv.touch ? "  <- TOUCH" : t === rest ? "  <- AT REST" : "";
          out.push(` ${t} | ${a.action} | ${m1(a.R)} ${far(a.R, b.R).toFixed(2)} | ${m1(a.holdR)} ${far(a.holdR, b.holdR).toFixed(2)} | ${wa ? `${m1(wa.p)} ${wb ? `${far(wa.p, wb.p).toFixed(2)} (${flat(wa.p, wb.p).toFixed(2)}, ${((wa.p[1]! - wb.p[1]!) * 1000).toFixed(2)})` : "-"}` : "not drawn"} | ${wa ? `${ypr(wa.q)}; ${wb ? turn(wa.q, wb.q).toFixed(2) : "-"}` : "-"} | ${wa ? `${flat(wa.p, a.holdR).toFixed(1)}, ${((wa.p[1]! - a.holdR[1]!) * 1000).toFixed(1)}` : "-"} | ${wa ? `${wa.held}, ${wa.where}, ${wa.asleep}; ${far(wa.tp, wa.p).toFixed(2)}` : "-"}${mark}`);
        }
      }
    }
    writeFileSync(process.env.LETGO_OUT ?? "/tmp/gen/wr/letgo/out.txt", out.join("\n") + "\n");
  } finally {
    scene.dispose();
  }
}, 240_000);
