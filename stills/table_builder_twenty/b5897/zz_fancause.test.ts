// zz_fancause: a reading tool of table_builder_twenty's for the lead's B5897 (2b), never committed to a code branch.
// The first row of tests/table.fansteps.test.ts read again with more print (its imports and its scene are that file's
// own lines 76 to 183): the night of seed 2, the list read, the three built men and the table drawn on every tick;
// for every card of a man in his fan or his row that no path moves, its step as drawn. For each step over 60 mm
// with his left hold's own step at 60 mm or under ("by the table"): the card, the tick, the man and what he does,
// the drawn place before and after, the world's place before and after, the card's data before and after, the
// hold's place and turn before and after, and the step cut in two by sum: what the hold alone would have carried the
// card (the card kept still in the hold's own frame) and what is left (the card's move in the hold's frame).
// ZZ_ASK: "card.10@31056,card.39@31056": a card and a tick printed as a found step whatever its size (not counted).
// ZZ_LAST: the last tick read. ZZ_NEAR: ticks either side of a found step on which that card's every step is printed.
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
import { FACE_AWAY_DEGREES, FACE_BACK_DEGREES, SEAT_HEAD_PLACES, faceToSeat } from "../src/scenes/men/holds";
import { readTheList } from "../src/sound/testing/listread";
import { FAN_WAY_TICKS, SHOW_TURN_TICKS, rowCardPose, showTurnPose, wayFromOf, wayShareOf } from "../src/scenes/table/cards";
import { kindOf, qTurn } from "../src/scenes/table/kinds";
import { eyesOf } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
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
/**
 * A card's way between row and hand takes no step of its own on a tick his hold goes further than this,
 * metres (cards.ts, `stepFanWays`: the way stands on the tick his body steps). MEASURED Dec 5, 2026, the
 * list-read night of seed 2: 9,198 ticks of a card on such a way, the way stood on 2,475, and on the ticks
 * it went on his hold went 0.0 mm at the most.
 */
const HOLD_STILL_M = 0.005;
/** No step of the table's own is this long, metres (the lead's bar for the largest step of all is 0.1: B785, 4). */
const TABLE_LARGEST_UNDER_M = 0.08;
/**
 * What is asked (the lead's B832 (3), Dec 5, 2026): 0 steps over 60 mm. It stood at 1 as a holding line for
 * Sal's 60.2 mm at tick 46164 (card.51, "dealer draws") until the cards on their way down kept their place in
 * the fan they were laid from; MEASURED after that: 0, the largest 57.6 mm.
 */
const TABLE_OVER_MOST = 0;
/** The lead's B1037 (2), Dec 5, 2026: no card on a way to or from a man's hand turns more than this in one tick, degrees. */
const TURN_MOST_DEGREES = 30;
/** A card that stands has its middle this near the man's left hold, at the most (tests/join.oneglass.walk.ts). */
const IN_HAND_M = 0.15;
/** The same for a card on its way between row and hand (the lead's B1066 (2): a changed claim, see the head of this file). */
const ON_WAY_M = 0.25;
/** The men whose turn on a way is held: every man since the show's commit (see the head of this file). */
const TURN_HELD: readonly Man[] = MEN;
/** Steps of a card that left a hand on a path, read in the night at the least, by man (MEASURED seed 2: 873, 818, 738). */
const RIDE_STEPS_LEAST = 300;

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
  const cards = every! as THREE.InstancedMesh;
  return {
    cards,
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


describe("zz fan cause", () => {
  it("prints the table's steps over 60 mm with what moved them", async () => {
    const read = await readTheList();
    const scene = await sceneOf();
    const cards = scene.cards;
    const LAST = Number(process.env.ZZ_LAST ?? 400000);
    const NEAR = Number(process.env.ZZ_NEAR ?? 4);
    const ASK = (process.env.ZZ_ASK ?? "").split(",").filter((x) => x.length > 0);
    const SEEDN = Number(process.env.ZZ_SEED ?? SEED);
    try {
      const n = startNight({ preset: "night.first", seed: SEEDN, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const m = new THREE.Matrix4();
      const holds: Record<Man, THREE.Object3D> = { Sal: builtSalState().man!.body.holds.L, Vince: builtVinceState().man!.body.holds.L as THREE.Object3D, Donnie: builtDonnieState().man!.body.holds.L as THREE.Object3D };
      const holdM = (): Record<Man, THREE.Matrix4> => { for (const k of MEN) holds[k].updateWorldMatrix(true, false); return { Sal: holds.Sal.matrixWorld.clone(), Vince: holds.Vince.matrixWorld.clone(), Donnie: holds.Donnie.matrixWorld.clone() }; };
      const mm = (v: ArrayLike<number>) => `(${[0, 1, 2].map((i) => (v[i]! * 1000).toFixed(1)).join(", ")})`;
      const dataOf = (t: { data: Record<string, unknown>; where: string; heldBy: unknown }) => JSON.stringify({ where: t.where, heldBy: t.heldBy, ...Object.fromEntries(Object.entries(t.data).filter(([k]) => k !== "path")), path: t.data.path ? "a path" : undefined });
      type Row = { tick: number; at: [number, number, number]; p: [number, number, number]; data: string; man: Man; action: string; hold: THREE.Matrix4; q: THREE.Quaternion };
      const hist = new Map<string, Row[]>();
      const found: { id: string; tick: number }[] = [];
      const printed = new Set<{ id: string; tick: number }>();
      const counts: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      let before = new Map<string, Row>();
      let fanCount: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const fanCounts: [number, string][] = [];
      for (let i = 0; i < 400000 && !world.game.over && world.tick < LAST; i++) {
        n.engine.step(1);
        scene.draw(world, SEEDN);
        const holdNow = holdM();
        const his = new Map<string, Man>();
        const nowCount: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
        for (const t of world.things.list) {
          if (t.kind !== "card" || (t.data.spot !== "fan" && t.data.spot !== "row") || t.data.path || t.where === "away" || !(MEN as readonly string[]).includes(String(t.data.seat))) continue;
          his.set(t.id, t.data.seat as Man);
          if (t.data.spot === "fan") nowCount[t.data.seat as Man] += 1;
        }
        if (MEN.some((k) => nowCount[k] !== fanCount[k])) fanCounts.push([world.tick, MEN.map((k) => `${k} ${fanCount[k]} to ${nowCount[k]}`).join(", ")]);
        fanCount = nowCount;
        const now = new Map<string, Row>();
        if (his.size > 0) {
          cards.updateWorldMatrix(true, false);
          const rows = cards.userData.rows as string[];
          for (let r = 0; r < cards.count; r++) {
            const man = his.get(rows[r] ?? "");
            if (!man) continue;
            cards.getMatrixAt(r, m);
            m.premultiply(cards.matrixWorld);
            const e = m.elements;
            if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
            const t = world.things.list.find((g) => g.id === rows[r])!;
            const row: Row = { tick: world.tick, at: [e[12]!, e[13]!, e[14]!], p: [t.p[0], t.p[1], t.p[2]], data: dataOf(t as never), man, action: String(world.men[man].action), hold: holdNow[man], q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)) };
            now.set(rows[r]!, row);
            const h = hist.get(rows[r]!) ?? [];
            h.push(row);
            if (h.length > 2 * NEAR + 2) h.shift();
            hist.set(rows[r]!, h);
            const was = before.get(rows[r]!);
            if (!was) continue;
            const d = Math.hypot(row.at[0] - was.at[0], row.at[1] - was.at[1], row.at[2] - was.at[2]);
            const hp = new THREE.Vector3().setFromMatrixPosition(row.hold), hw = new THREE.Vector3().setFromMatrixPosition(was.hold);
            if (d > STEP_MOST_M && hp.distanceTo(hw) <= STEP_MOST_M) { found.push({ id: rows[r]!, tick: world.tick }); counts[man] += 1; }
            else if (ASK.includes(`${rows[r]!}@${world.tick}`)) found.push({ id: rows[r]!, tick: world.tick });
          }
        }
        before = now;
        // print a found step once the ticks after it are read
        for (const f of found.filter((g) => !printed.has(g) && (world.tick >= g.tick + NEAR || world.game.over || world.tick >= LAST))) {
          printed.add(f);
          const h = (hist.get(f.id) ?? []).filter((r) => Math.abs(r.tick - f.tick) <= NEAR);
          console.log(`ZZF FOUND ${f.id} at tick ${f.tick}:`);
          for (let k = 1; k < h.length; k++) {
            const a = h[k - 1]!, b = h[k]!;
            if (b.tick !== a.tick + 1) { console.log(`ZZF   (not read as his between tick ${a.tick} and ${b.tick})`); continue; }
            const d = Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1], b.at[2] - a.at[2]);
            const dw = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]);
            const pa = new THREE.Vector3().setFromMatrixPosition(a.hold), pb = new THREE.Vector3().setFromMatrixPosition(b.hold);
            const qa = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(a.hold)), qb = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(b.hold));
            const local = new THREE.Vector3(...a.at).applyMatrix4(a.hold.clone().invert());
            const carried = local.clone().applyMatrix4(b.hold);
            const byHold = carried.distanceTo(new THREE.Vector3(...a.at));
            const left = carried.distanceTo(new THREE.Vector3(...b.at));
            const localB = new THREE.Vector3(...b.at).applyMatrix4(b.hold.clone().invert());
            console.log(`ZZF   tick ${b.tick}${b.tick === f.tick ? " <<" : ""}: ${b.man} doing "${b.action}"${a.action !== b.action ? ` (was "${a.action}")` : ""}; drawn ${mm(a.at)} to ${mm(b.at)} mm, step ${(d * 1000).toFixed(1)} mm, turned ${((a.q.angleTo(b.q) * 180) / Math.PI).toFixed(1)} degrees; world's place ${mm(a.p)} to ${mm(b.p)}, step ${(dw * 1000).toFixed(1)}; his left hold ${mm(pa.toArray())} to ${mm(pb.toArray())}, step ${(pa.distanceTo(pb) * 1000).toFixed(1)} mm, turned ${((qa.angleTo(qb) * 180) / Math.PI).toFixed(1)} degrees; the card from the hold ${(new THREE.Vector3(...a.at).distanceTo(pa) * 1000).toFixed(1)} to ${(new THREE.Vector3(...b.at).distanceTo(pb) * 1000).toFixed(1)} mm; by sum: carried by the hold alone ${(byHold * 1000).toFixed(1)} mm, left over (the card's move in the hold's frame) ${(left * 1000).toFixed(1)} mm, in the hold's frame ${mm(local.toArray())} to ${mm(localB.toArray())}`);
            if (a.data !== b.data || b.tick === f.tick) console.log(`ZZF     data ${a.data} -> ${b.data}`);
          }
          for (const [tk, s] of fanCounts.filter(([tk]) => Math.abs(tk - f.tick) <= NEAR + 20)) console.log(`ZZF   the fans' counts at tick ${tk}: ${s}`);
        }
      }
      console.log(`ZZF END tick ${world.tick}, over ${world.game.over}, seed ${SEEDN}, ${read.timed}: steps over 60 mm by the table ${found.length} (Sal ${counts.Sal}, Vince ${counts.Vince}, Donnie ${counts.Donnie}): ${found.map((f) => `${f.id} at ${f.tick}`).join("; ")}`);
    } finally {
      scene.dispose();
    }
  }, 600000);
});
