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
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const SEED = 2;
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
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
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
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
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

// PROBE (the lead's B5145 (2)): the whole shove of Vince's ante per drawn step, the wrist and the wad, and the same hand on a sip of his; Donnie's ante beside. Not a rule; removed after the read.
import { writeFileSync } from "node:fs";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { REACH } from "../src/scenes/men/reach";
const ANTE = Number(process.env.SHOVE_SINCE ?? 3540);
it("the whole shove per drawn step", async () => {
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
    for (const w of WHO) roots[w].traverse((o) => { if ((o as THREE.Bone).isBone && /^(hand|forearm|upper_arm)_[RL]$/.test(o.name) && !bones[w]![o.name]) bones[w]![o.name] = o; });
    const m = new THREE.Matrix4();
    type T = { tick: number; action: string; kind: string; since: number; R: number[]; L: number[]; sh: number[]; el: number[]; holdR: number[]; stacks: Record<string, number[]>; moves: string[] };
    const all: Record<string, T[]> = { Vince: [], Donnie: [] };
    let sipSeen = -1; let sipEnd = -1;
    for (let i = 0; i < 400000; i++) {
      n.engine.step(1);
      scene.draw(world, SEED);
      const tick = world.tick;
      const sv = world.men.Vince;
      if (sipSeen < 0 && sv.action === "sip" && tick > ANTE + 200) sipSeen = sv.actionSince;
      if (sipSeen >= 0 && sipEnd < 0 && (sv.action !== "sip" || sv.actionSince !== sipSeen)) sipEnd = tick;
      if (tick < ANTE - 400) continue;
      const near = (tick <= ANTE + 400) || sipSeen >= 0;
      if (!near) continue;
      let top: THREE.Object3D = roots.Vince; while (top.parent) top = top.parent;
      top.updateMatrixWorld(true);
      const drawn = new Map<string, number[]>();
      if (tick <= ANTE + 400) for (const o of scene.root.children) {
        const mesh = o as THREE.InstancedMesh;
        if (!mesh.isInstancedMesh || !Array.isArray(o.userData.rows) || !mesh.visible) continue;
        const ids = mesh.userData.rows as string[];
        for (let r = 0; r < mesh.count; r++) { const id = ids[r]; if (!id || !id.startsWith("stack.")) continue; mesh.getMatrixAt(r, m); m.premultiply(mesh.matrixWorld); const e = m.elements; if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue; drawn.set(id, [e[12]!, e[13]!, e[14]!]); }
      }
      const p = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3()).toArray();
      for (const w of WHO) {
        const s = world.men[w];
        const stacks: Record<string, number[]> = {}; const moves: string[] = [];
        if (tick <= ANTE + 400) for (const t of world.things.list) {
          if (t.kind !== "stack" || t.data.mvSeat !== w) continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on) continue;
          moves.push(`${t.id} touch ${on.steps.touch} let go ${on.steps.letGo}`);
          const d = drawn.get(t.id); if (d) stacks[t.id] = d;
        }
        all[w]!.push({ tick, action: `${s.action}.${s.variant}`, kind: s.action, since: s.actionSince, R: p(bones[w]!.hand_R!), L: p(bones[w]!.hand_L!), sh: p(bones[w]!.upper_arm_R!), el: p(bones[w]!.forearm_R!), holdR: p(holds[w]), stacks, moves });
      }
      if (sipEnd >= 0 && tick > sipEnd + 8) break;
      if (tick > 60000) break;
    }
    const far = (a: readonly number[], b: readonly number[]) => 1000 * Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    const m1 = (p: readonly number[]) => `[${(p[0]! * 1000).toFixed(1)},${(p[1]! * 1000).toFixed(1)},${(p[2]! * 1000).toFixed(1)}]`;
    out.push(`night.first seed ${SEED}, rough, ${read.timed} (${read.said}); clock of config/showcase.json: tickHz ${config.clock.tickHz} (a tick ${(1000 / config.clock.tickHz).toFixed(2)} ms), puppetStepHz ${config.clock.puppetStepHz} (a drawn step ${(1000 / config.clock.puppetStepHz).toFixed(2)} ms = ${config.clock.tickHz / config.clock.puppetStepHz} ticks); REACH.shoveM ${REACH.shoveM}, stretchMost ${REACH.stretchMost}, stillM ${REACH.stillM}, easeSteps ${REACH.easeSteps}`);
    const table = (who: string, title: string, since: number, until: number, withWad: boolean) => {
      const rows = all[who]!; const at = (tick: number) => rows.find((t) => t.tick === tick);
      const ids = [...new Set(rows.filter((t) => t.tick >= since && t.tick <= until).flatMap((t) => t.moves))];
      out.push(`\n== ${who}, ${title}: drawn steps from tick ${since} (4 ticks a step) to ${until} ==`);
      if (withWad) out.push(` his stacks on a move in these ticks (the giver's): ${ids.join("; ") || "none"}`);
      const wads = withWad ? [...new Set(rows.filter((t) => t.tick >= since && t.tick <= until).flatMap((t) => Object.keys(t.stacks)))] : [];
      // The wad printed: the first of them that goes furthest in the ticks read.
      let wad = ""; let most = -1;
      for (const id of wads) { const a = rows.find((t) => t.tick >= since && t.stacks[id]); const b = [...rows].reverse().find((t) => t.tick <= until && t.stacks[id]); const d = a && b ? far(a.stacks[id]!, b.stacks[id]!) : 0; if (d > most) { most = d; wad = id; } }
      out.push(` step | ticks | wrist hand_R: place on the step's tick mm, way from the step before mm (the largest way in ONE of its 4 ticks) | arm: shoulder to wrist as a share of upper arm + forearm | wrist hand_L way mm | hold R way mm${withWad ? ` | ${wad} as drawn: place, way over the same 4 ticks mm (each tick's step)` : ""} | action`);
      let n0 = 0;
      for (let t = since; t <= until; t += 4, n0++) {
        const a = at(t), b = at(t - 4);
        if (!a || !b) continue;
        const one = [t - 3, t - 2, t - 1, t].map((x) => { const u = at(x), v = at(x - 1); return u && v ? far(u.R, v.R) : NaN; });
        const len = far(a.sh, a.el) + far(a.el, a.R);
        let w = "";
        if (withWad && wad) {
          const ws = [t - 3, t - 2, t - 1, t].map((x) => { const u = at(x), v = at(x - 1); return u?.stacks[wad] && v?.stacks[wad] ? far(u.stacks[wad]!, v.stacks[wad]!).toFixed(2) : "-"; });
          w = ` | ${a.stacks[wad] ? m1(a.stacks[wad]!) : "not drawn"} ${a.stacks[wad] && b.stacks[wad] ? far(a.stacks[wad]!, b.stacks[wad]!).toFixed(2) : "-"} (${ws.join(", ")})`;
        }
        out.push(` ${n0} | ${t - 3} to ${t} | ${m1(a.R)} ${far(a.R, b.R).toFixed(2)} (${Math.max(...one).toFixed(2)}) | ${(far(a.sh, a.R) / len).toFixed(4)} of ${len.toFixed(1)} mm | ${far(a.L, b.L).toFixed(2)} | ${far(a.holdR, b.holdR).toFixed(2)}${w} | ${a.action}`);
      }
    };
    for (const who of WHO) {
      const rows = all[who]!;
      const acts: string[] = []; let was = "";
      for (const t of rows) { const k = `${t.action} since ${t.since}`; if (k !== was) { acts.push(k); was = k; } }
      out.push(`\n${who}'s actions in the ticks read (${rows[0]!.tick} to ${rows[rows.length - 1]!.tick}, none read between ${ANTE + 400} and his sip): ${acts.join("; ")}`);
      const ante = who === "Vince" ? ANTE : (rows.find((t) => t.kind === "ante" && t.since >= rows[0]!.tick)?.since ?? -1);
      if (ante < 0) { out.push(`${who}: no ante in the ticks read`); continue; }
      const end = rows.find((t) => t.tick > ante && t.since !== ante)?.tick ?? ante + 160;
      table(who, `THE ANTE (his action since ${ante}; the next action is seen from tick ${end})`, ante, end + 8, true);
    }
    if (sipSeen >= 0) table("Vince", `A SIP OF HIS (his action since ${sipSeen}, the next from ${sipEnd})`, sipSeen, sipEnd + 8, false);
    else out.push("no sip of Vince's seen in the ticks read");
  } finally {
    scene.dispose();
  }
  writeFileSync(`${process.env.SHOVE_OUT ?? "/tmp/gen/wr/ride/shovewhole"}.txt`, out.join("\n") + "\n");
}, 600_000);
