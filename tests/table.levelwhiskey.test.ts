// THE TOP OF THE WHISKEY STAYS LEVEL IN THE ROOM WHILE A MAN'S GLASS TILTS (the lead's ruling B651, point 3,
// Dec 5, 2026), for the three men, on both tiers, with the body files of public/assets/men/:
//   1. What the table draws (`carryGlass` and the mesh `carried liquid`, src/scenes/table/draw.ts) at every
//      step of every sip a man plays: while the glass is carried its whiskey is in `carried liquid` and not in
//      `every liquid`; the top's face is within 3 degrees of level; no corner of it is over the top, outside
//      the wall, under the glass's bottom or over its rim. At rest the whiskey is the row of `every liquid`.
//   2. What each pose asks of the glass (MEASURED, said, not held to a bar: the poses are the men's builder's):
//      the glass's tilt at every held step of every sip in his glass.json, and the steps at which the level top
//      with all of the fill would stand over the rim's lowest point (the whiskey would run over the rim; what
//      is drawn there is what the glass still holds), and those past a quarter turn, where nothing is left.
// No browser: the body files are joined from this machine's disk, nothing is rendered.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Pose, type Stage } from "../src/core/world";
import { builtDonnie } from "../src/scenes/donnie/built";
import { DONNIE } from "../src/scenes/donnie/character";
import { heldBy } from "../src/scenes/men/holds";
import { glassFileOf, joinHeld, type FileSet } from "../src/scenes/men/holds.tool";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { system as tableSystem } from "../src/scenes/table";
import { salSipGlassPose } from "../src/scenes/table/glass";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { levelLiquidOf } from "../src/scenes/table/level";
import { builtVince } from "../src/scenes/vince/built";
import { VINCE } from "../src/scenes/vince/character";

const SETS: readonly FileSet[] = ["rough", "film"];
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Row = { grab: number; back: number; steps: number };
const GLASS = kindOf("glass");
const RADIUS = GLASS.size[0] * 0.41;
/** The lift over the thick base with the table's files loaded (draw.ts); the tilt at which the top meets the rim does not turn on it. */
const BASE_LIFT = 0.0155;
const deg = (rad: number): number => Math.round(((rad * 180) / Math.PI) * 10) / 10;

interface Body {
  root: THREE.Object3D;
  body: { holds: { L: THREE.Object3D; R: THREE.Object3D } };
  drawAt(world: never, tick: number): { now: { name: string; step: number; as: string } };
  pose(name: string, step: number): void;
}

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

describe("the whiskey's top stays level while a man's glass tilts (B651, 3)", () => {
  for (const tier of SETS) {
    it(`${tier}: Sal, Vince and Donnie, every step of every sip`, async () => {
      await withPublicMen(async () => {
        const world = emptyWorld(config, 2);
        const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
        tableSystem.init!(world, ctx);
        const root = new THREE.Group();
        const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
        const noStandIn = (): never => {
          throw new Error("a stand-in was asked for");
        };
        const sal = await builtSal({ site: "/", files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" }, load: () => joinFromDisk(tier) })(SAL, stage, ctx);
        const vince = await builtVince({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Vince", tier)) as never })(VINCE, stage, ctx);
        const donnie = await builtDonnie({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Donnie", tier)) as never })(DONNIE, stage, ctx);
        try {
          await tableSystem.build!(stage, ctx);
          const bodyOf: Record<Man, { man: Body; hand: "L" | "R"; rows: Record<string, Row>; draw: (w: typeof world, f: FrameInfo) => void }> = {
            Sal: { man: builtSalState().man as unknown as Body, hand: "L", rows: JSON.parse(readFileSync("src/scenes/sal/built/glass.json", "utf8")).performances, draw: () => undefined },
            Vince: { man: heldBy("Vince")!.man as unknown as Body, hand: "R", rows: JSON.parse(readFileSync(glassFileOf("Vince"), "utf8")).performances, draw: (w, f) => vince.draw(w, f) },
            Donnie: { man: heldBy("Donnie")!.man as unknown as Body, hand: "R", rows: JSON.parse(readFileSync(glassFileOf("Donnie"), "utf8")).performances, draw: (w, f) => donnie.draw(w, f) },
          };
          const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed: 2, tier, diagnostic: "none", captions: false });
          const holdPose = (o: THREE.Object3D): Pose => {
            root.updateMatrixWorld(true);
            const p = o.getWorldPosition(new THREE.Vector3());
            const q = o.getWorldQuaternion(new THREE.Quaternion());
            return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
          };
          const instanced = (name: string): THREE.InstancedMesh => {
            let found: THREE.InstancedMesh | null = null;
            root.traverse((o) => {
              if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === name) found = o as THREE.InstancedMesh;
            });
            expect(found, name).not.toBeNull();
            return found!;
          };
          const k = 4;
          const tick = 4000;
          for (const who of MEN) {
            const { man, hand, rows, draw } = bodyOf[who];
            expect(man, `${who} is built`).toBeTruthy();
            const thing = world.things.list.find((t) => t.id === `glass.${who}`)!;
            const rest: Pose = { p: [...thing.p], q: [...thing.q] };
            const fill = Number(thing.data.fill);

            // 2. What each pose asks of the glass, by the same carry and the same cut as the table's.
            for (const [name, row] of Object.entries(rows)) {
              man.pose(name, row.grab);
              const atGrab = holdPose(man.body.holds[hand]);
              const over: { step: number; tilt: number }[] = [];
              const empty: number[] = [];
              let most = { step: -1, tilt: 0 };
              for (let s = row.grab + 1; s < row.back; s++) {
                man.pose(name, s);
                const pose = salSipGlassPose(holdPose(man.body.holds[hand]), atGrab, rest, TABLE.feltY);
                const level = levelLiquidOf(pose.p, pose.q, { tall: GLASS.size[1], baseLift: BASE_LIFT, radius: RADIUS, fill });
                if (level.tilt > most.tilt) most = { step: s, tilt: level.tilt };
                if (level.crossesRim) over.push({ step: s, tilt: level.tilt });
                if (level.positions.length === 0) empty.push(s);
              }
              console.log(
                `MEASURED ${tier} ${name} (held steps ${row.grab + 1} to ${row.back - 1}, fill ${fill}): steepest ${deg(most.tilt)} degrees at step ${most.step}; ` +
                  (over.length === 0
                    ? "the level top stays under the rim at every held step"
                    : `the level top with all of the fill would stand over the rim's lowest point at ${over.length} steps, ${over[0]!.step} to ${over[over.length - 1]!.step} (tilt ${deg(Math.min(...over.map((o) => o.tilt)))} to ${deg(Math.max(...over.map((o) => o.tilt)))} degrees)`) +
                  (empty.length === 0 ? "" : `; past a quarter turn, nothing left in the glass, at ${empty.length} steps, ${empty[0]} to ${empty[empty.length - 1]}`),
              );
            }

            // 1. What the table draws, at every step of every sip the puppet can ask of him.
            let carriedSteps = 0;
            let worstDeg = 0;
            for (let variant = 0; variant < ACTIONS.sip!.variants; variant++) {
              for (let s = 0; s < 80; s++) {
                const m = world.men[who];
                m.action = "sip" as never;
                m.variant = variant;
                m.actionSince = tick - s * k;
                m.actionUntil = m.actionSince + 80 * k;
                draw(world, frame(tick));
                tableSystem.draw!(world, frame(tick));
                const now = man.drawAt(world as never, tick).now;
                const row = now.as === "PLAYS" ? rows[now.name] : undefined;
                const carried = row !== undefined && now.step > row.grab && now.step < row.back;
                const where = `${tier} ${who} sip variant ${variant} step ${s} (${now.name}@${now.step})`;
                const id = `glass.${who} liquid`;
                const every = instanced("every liquid");
                const inEvery = (every.userData.rows as string[]).slice(0, every.count).includes(id);
                const mesh = root.getObjectByName("carried liquid") as THREE.Mesh;
                const at = (mesh.userData.rows as string[]).indexOf(id);
                if (!carried) {
                  expect(inEvery, `${where}: at rest, the row of every liquid`).toBe(true);
                  expect(at, `${where}: at rest, not in carried liquid`).toBe(-1);
                  continue;
                }
                carriedSteps += 1;
                expect(inEvery, `${where}: carried, no row of every liquid`).toBe(false);
                const glasses = instanced("every glass");
                const place = (glasses.userData.place as (row: number) => number[])((glasses.userData.rows as string[]).indexOf(`glass.${who}`));
                const u = new THREE.Vector3(place[4]!, place[5]!, place[6]!).normalize();
                const middle = new THREE.Vector3(place[12]!, place[13]!, place[14]!);
                if (at < 0) {
                  // Nothing is drawn only past a quarter turn.
                  expect(u.y, `${where}: no whiskey drawn`).toBeLessThanOrEqual(1e-9);
                  continue;
                }
                expect(mesh.visible, where).toBe(true);
                const level = (mesh.userData.levels as { topY: number; first: number; corners: number }[])[at]!;
                const pos = mesh.geometry.getAttribute("position");
                const nor = mesh.geometry.getAttribute("normal");
                expect(mesh.geometry.drawRange.count, where).toBeGreaterThanOrEqual(level.first + level.corners);
                const a = new THREE.Vector3();
                const b = new THREE.Vector3();
                const c = new THREE.Vector3();
                for (let i = level.first; i < level.first + level.corners; i += 3) {
                  a.fromBufferAttribute(pos, i);
                  b.fromBufferAttribute(pos, i + 1);
                  c.fromBufferAttribute(pos, i + 2);
                  for (const v of [a, b, c]) {
                    expect(v.y, `${where}: under the top`).toBeLessThanOrEqual(level.topY + 1e-6);
                    const d = v.clone().sub(middle);
                    const along = d.dot(u);
                    expect(d.addScaledVector(u, -along).length(), `${where}: inside the wall`).toBeLessThanOrEqual(RADIUS + 1e-5);
                    expect(along, `${where}: over the glass's bottom`).toBeGreaterThanOrEqual(-GLASS.size[1] / 2 - 1e-5);
                    expect(along, `${where}: under the rim`).toBeLessThanOrEqual(GLASS.size[1] / 2 + 1e-5);
                  }
                  // The top's own face (its corners carry the normal straight up): how far its plane is from level.
                  if (nor.getX(i) === 0 && nor.getY(i) === 1 && nor.getZ(i) === 0) {
                    const n = b.clone().sub(a).cross(c.clone().sub(a));
                    if (n.length() > 1e-12) worstDeg = Math.max(worstDeg, (Math.acos(Math.min(1, Math.abs(n.normalize().y))) * 180) / Math.PI);
                  }
                }
                expect(worstDeg, `${where}: the top from level, degrees`).toBeLessThan(3);
              }
            }
            console.log(`MEASURED ${tier} ${who}: the table carried his glass at ${carriedSteps} steps of the puppet's ${ACTIONS.sip!.variants} sips; the top's face from level at its most ${worstDeg.toFixed(4)} degrees`);
            // Sal and Donnie play every sip; Vince's file plays none today (played.ts holds his home pose; B520 (a)).
            if (who !== "Vince") expect(carriedSteps, `${who}: carried steps`).toBeGreaterThan(40);
            world.men[who].action = "idle" as never;
          }
        } finally {
          sal.dispose?.();
          vince.dispose?.();
          donnie.dispose?.();
        }
      });
    }, 240000);
  }
});
