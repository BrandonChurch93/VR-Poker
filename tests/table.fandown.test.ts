// A CARD OF A MAN'S FAN THAT HE LAYS DOWN WHILE HIS HAND STEPS GOES NO FURTHER THAN 60 MM IN A TICK AS DRAWN
// (the lead's B528; the found fault of Dec 10, 2026, kit/notes/table-fandown-handstep.b5949.md). A row of its
// own beside tests/table.loosesteps.test.ts, whose reading it is, line for line, on another night and to a tick:
// `night.first`, seed 16, the men's own givers, the sound's list read first, stepped tick by tick on the rough
// tier to tick TO_TICK. On tick LAID_TICK Donnie, doing "pull in the pot", lays his fan down on a tick his left
// hold steps 46 mm. MEASURED on the joined tip 3d532969 and on scratch fef89216: 5 cards step over 60 mm on that
// tick, the largest 61.0 mm (the way down takes a twelfth of itself on the laying tick, with eleven twelfths of
// the hand's step). tests/table.loosesteps.test.ts reads seed 2, where the form does not come over 60 mm.
// Whose a step is, and what is counted: as tests/table.loosesteps.test.ts has it. That file is not changed.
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
const SEED = 16;
/** The night is played to this tick. */
const TO_TICK = 14800;
/** The tick Donnie lays his fan down in "pull in the pot" (MEASURED Dec 10, 2026). */
const LAID_TICK = 14772;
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

describe("a fan laid down on a tick the hand steps: no card goes over 60 mm in a tick as drawn (B528, B5949)", () => {
  it(`rough, the night of seed ${SEED} to tick ${TO_TICK}, every thing as drawn: but for a man's glass in his hand the table's steps over ${STEP_MOST_M * 1000} mm are ${TABLE_OVER_MOST} and its largest step is under ${LARGEST_UNDER_M * 1000} mm; a man's glass ${GLASS_OVER_MOST} or fewer`, async () => {
    const read = await readTheList();
    const scene = await sceneOf();
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const m = new THREE.Matrix4();
      const v = new THREE.Vector3();
      const holds: { man: Man; side: "L" | "R"; at: THREE.Object3D }[] = [];
      const bodies: Record<Man, { holds: { L: unknown; R: unknown } }> = { Sal: builtSalState().man!.body, Vince: builtVinceState().man!.body, Donnie: builtDonnieState().man!.body };
      for (const man of MEN) for (const side of ["L", "R"] as const) holds.push({ man, side, at: bodies[man].holds[side] as THREE.Object3D });
      const many: THREE.InstancedMesh[] = [];
      const alone = new Map<string, THREE.Object3D>();
      let before = new Map<string, [number, number, number]>();
      let heldBefore = new Set<string>();
      let holdWas: THREE.Vector3[] | null = null;
      const byWhat = new Map<string, number>();
      const glassSteps: string[] = [];
      const withHolds: { d: number; line: string }[] = [];
      let glasses = 0;
      let table = 0;
      let players = 0;
      let holdsOwn = 0;
      let largest = 0;
      let largestAt = "";
      let ticks = 0;
      let steps = 0;
      let onPath = 0;
      let riding = 0;
      let pulling = false;
      let cardsAtLaid = 0;
      for (let i = 0; i < 400000 && !world.game.over && world.tick < TO_TICK; i++) {
        n.engine.step(1);
        if (world.tick === LAID_TICK) pulling = world.men.Donnie.action === "pull in the pot";
        scene.draw(world, SEED);
        ticks += 1;
        const holdNow = holds.map((h) => h.at.getWorldPosition(new THREE.Vector3()));
        // Every drawn thing's place: the rows of the instanced meshes, and the things with an object of their own.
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
        for (const t of world.things.list) {
          if (t.heldBy !== null) heldNow.add(t.id);
          if (now.has(t.id) || t.where === "away") continue;
          const o = alone.get(t.id);
          if (!o || !o.visible) continue;
          o.getWorldPosition(v);
          now.set(t.id, [v.x, v.y, v.z]);
        }
        for (const t of world.things.list) {
          const at = now.get(t.id);
          const was = before.get(t.id);
          if (!at || !was) continue;
          steps += 1;
          if (t.data.path) onPath += 1;
          if (t.data.path && typeof t.data.fanUp === "number") riding += 1;
          const d = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
          if (d <= STEP_MOST_M * 0.5) continue;
          const over = d > STEP_MOST_M;
          if (world.tick === LAID_TICK && t.kind === "card") cardsAtLaid += 1;
          if (heldNow.has(t.id) || heldBefore.has(t.id)) {
            if (over) players += 1;
            continue;
          }
          const withHold = holdWas !== null && holds.some((_, h) => holdNow[h]!.distanceTo(holdWas![h]!) > STEP_MOST_M && Math.hypot(at[0] - holdNow[h]!.x, at[1] - holdNow[h]!.y, at[2] - holdNow[h]!.z) <= WITH_HOLD_M);
          if (withHold) {
            if (over) {
              holdsOwn += 1;
              // Which hold went, and how far: the men's builders' to read (the ten largest are printed).
              const h = holds.findIndex((_, k) => holdNow[k]!.distanceTo(holdWas![k]!) > STEP_MOST_M && Math.hypot(at[0] - holdNow[k]!.x, at[1] - holdNow[k]!.y, at[2] - holdNow[k]!.z) <= WITH_HOLD_M);
              const man = holds[h]!.man;
              withHolds.push({ d, line: `${t.id} ${(d * 1000).toFixed(1)} mm at tick ${world.tick}, ${man}'s ${holds[h]!.side} hold went ${(holdNow[h]!.distanceTo(holdWas![h]!) * 1000).toFixed(1)} mm, ${man} doing "${world.men[man].action}"` });
            }
            continue;
          }
          const who = typeof t.data.mvSeat === "string" ? t.data.mvSeat : typeof t.data.fanSeat === "string" ? t.data.fanSeat : String(t.data.seat ?? t.owner ?? "");
          const doing = (MEN as readonly string[]).includes(who) ? `${who} doing "${world.men[who as Man].action}"` : "no man";
          if (t.kind === "glass" && (MEN as readonly string[]).includes(who)) {
            if (over) glasses += 1;
            if (over) glassSteps.push(`${t.id} ${(d * 1000).toFixed(1)} mm at tick ${world.tick}, ${doing}`);
            continue;
          }
          if (d > largest) {
            largest = d;
            largestAt = `tick ${world.tick}, ${t.id}, ${doing}${t.data.path ? ", on a path" : ""}`;
          }
          if (!over) continue;
          table += 1;
          const key = `${t.kind}, ${doing}${typeof t.data.mvKind === "string" ? `, sent as ${t.data.mvKind}` : ""}`;
          byWhat.set(key, (byWhat.get(key) ?? 0) + 1);
        }
        before = now;
        heldBefore = heldNow;
        holdWas = holdNow;
      }
      expect(world.tick, "the night was played to the tick").toBe(TO_TICK);
      expect(pulling, `Donnie is doing "pull in the pot" on tick ${LAID_TICK}`).toBe(true);
      expect(cardsAtLaid, `cards that went over 30 mm on tick ${LAID_TICK}`).toBeGreaterThanOrEqual(5);
      const named = [...byWhat.entries()].sort((a, b) => b[1] - a[1]).map(([k, c]) => `${c} ${k}`);
      console.log(
        `MEASURED rough, seed ${SEED}, ${read.timed} (${read.said}), ${ticks} ticks, ${steps} steps of drawn things (${onPath} on a path, ${riding} of those a card with some of its way from a hand left): over ${STEP_MOST_M * 1000} mm by the table ${table}${named.length ? ` (${named.join("; ")})` : ""}, its largest step ${(largest * 1000).toFixed(1)} mm${largestAt ? ` at ${largestAt}` : ""}; with a man's hold that itself went over ${STEP_MOST_M * 1000} mm ${holdsOwn}; in the player's hands ${players}`,
      );
      console.log(`MEASURED the same night, the ten largest steps over ${STEP_MOST_M * 1000} mm of a thing that went with a man's hold: ${withHolds.sort((a, b) => b.d - a.d).slice(0, 10).map((w) => w.line).join("; ") || "none"}`);
      console.log(`MEASURED the same night, a man's glass drawn in his hand: steps over ${STEP_MOST_M * 1000} mm ${glasses}${glassSteps.length ? `: ${glassSteps.join("; ")}` : ""}`);
      expect(largest, `the table's largest step, at ${largestAt}`).toBeLessThan(LARGEST_UNDER_M);
      expect(table, `the table's steps over 60 mm: ${named.join("; ")}`).toBeLessThanOrEqual(TABLE_OVER_MOST);
      expect(glasses, "the steps over 60 mm of a man's glass in his hand (a holding line)").toBeLessThanOrEqual(GLASS_OVER_MOST);
    } finally {
      scene.dispose();
    }
  }, 180000);
});
