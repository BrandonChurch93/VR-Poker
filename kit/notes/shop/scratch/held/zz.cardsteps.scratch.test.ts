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

// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5624 (4)): the night of tests/table.loosesteps.test.ts
// (night.first, seed 2, rough, every thing as drawn) played to tick END alone; every step over 60 mm of a thing
// by the table is printed with its tick, and a file is written: for every tick a sum of the world's things'
// places and a sum of the drawn places, and for every card a line on each tick its drawn place changed.
import { appendFileSync, writeFileSync } from "node:fs";
const END = Number(process.env.STEPS_END ?? 31300);
const LABEL = String(process.env.STEPS_LABEL ?? "tree");
const OUT = `/dev/shm/gp/steps.${LABEL}.txt`;
describe("SCRATCH: the two cards' steps", () => {
  it("reads the night to the tick", { timeout: 900000 }, async () => {
    await readTheList();
    const scene = await sceneOf();
    writeFileSync(OUT, "");
    let buf: string[] = [];
    const flush = () => { if (buf.length) appendFileSync(OUT, buf.join("\n") + "\n"); buf = []; };
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const m = new THREE.Matrix4();
      const v = new THREE.Vector3();
      const many: THREE.InstancedMesh[] = [];
      const alone = new Map<string, THREE.Object3D>();
      let before = new Map<string, [number, number, number]>();
      let heldBefore = new Set<string>();
      const overs: string[] = [];
      for (let i = 0; i < 400000 && !world.game.over && world.tick < END; i++) {
        n.engine.step(1);
        scene.draw(world, SEED);
        many.length = 0;
        for (const o of scene.root.children) {
          if ((o as THREE.InstancedMesh).isInstancedMesh && Array.isArray(o.userData.rows)) many.push(o as THREE.InstancedMesh);
          else if (o.name && !alone.has(o.name)) alone.set(o.name, o);
        }
        const now = new Map<string, [number, number, number]>();
        for (const mesh of many) {
          if (!mesh.visible) continue;
          const rows = mesh.userData.rows as string[];
          for (let r = 0; r < mesh.count; r++) {
            const id = rows[r];
            if (!id) continue;
            mesh.getMatrixAt(r, m);
            m.premultiply(mesh.matrixWorld);
            const e = m.elements;
            if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
            now.set(id, [e[12]!, e[13]!, e[14]!]);
          }
        }
        const heldNow = new Set<string>();
        let sumW = 0, sumD = 0;
        for (const t of world.things.list) {
          if (t.heldBy !== null) heldNow.add(t.id);
          sumW += Math.round(t.p[0] * 1e5) + 3 * Math.round(t.p[1] * 1e5) + 7 * Math.round(t.p[2] * 1e5);
          if (now.has(t.id) || t.where === "away") continue;
          const o = alone.get(t.id);
          if (!o || !o.visible) continue;
          o.getWorldPosition(v);
          now.set(t.id, [v.x, v.y, v.z]);
        }
        for (const [id, at] of now) {
          sumD += Math.round(at[0] * 1e5) + 3 * Math.round(at[1] * 1e5) + 7 * Math.round(at[2] * 1e5);
          if (!id.startsWith("card.")) continue;
          const was = before.get(id);
          if (!was || was[0] !== at[0] || was[1] !== at[1] || was[2] !== at[2]) buf.push(`C ${world.tick} ${id} ${(at[0] * 1000).toFixed(2)} ${(at[1] * 1000).toFixed(2)} ${(at[2] * 1000).toFixed(2)}`);
        }
        buf.push(`T ${world.tick} ${world.things.list.length} ${sumW} ${now.size} ${sumD} ${world.men.Sal.action}|${world.men.Vince.action}|${world.men.Donnie.action}`);
        if (buf.length > 4000) flush();
        for (const t of world.things.list) {
          const at = now.get(t.id), was = before.get(t.id);
          if (!at || !was) continue;
          const d = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
          if (d <= STEP_MOST_M) continue;
          if (heldNow.has(t.id) || heldBefore.has(t.id)) continue;
          if (t.kind === "glass") continue;
          const who = typeof t.data.mvSeat === "string" ? t.data.mvSeat : typeof t.data.fanSeat === "string" ? t.data.fanSeat : String(t.data.seat ?? t.owner ?? "");
          overs.push(`${t.id} ${(d * 1000).toFixed(2)} mm at tick ${world.tick} (${who || "no man"}${(MEN as readonly string[]).includes(who) ? ` doing "${world.men[who as Man].action}"` : ""}${t.data.path ? ", on a path" : ""}${typeof t.data.fanUp === "number" ? ", fanUp" : ""}${typeof t.data.mvKind === "string" ? `, sent as ${t.data.mvKind}` : ""}; where ${t.where})`);
        }
        before = now;
        heldBefore = heldNow;
      }
      flush();
      console.log(`MEASURED [${LABEL}] night.first seed ${SEED} rough to tick ${world.tick}: steps over ${STEP_MOST_M * 1000} mm of a drawn thing not in the player's hand and not a glass (a man's hold's own not taken out here): ${overs.length}${overs.length ? `: ${overs.join("; ")}` : ""}; the file ${OUT}`);
    } finally {
      scene.dispose();
    }
    expect(true).toBe(true);
  });
});
