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
// THE FIRST TICK OF SAL'S FAN ON ITS WAY DOWN (the lead's B5183 (3), Dec 9, 2026). A CUT here is a tick on which
// Sal begins an action with a card of his still in the world's fan and no way on it (spot "fan", no
// `data.fanUp`), which the world lays down on the tick after (`data.fanUp` is a number then). On that tick the
// card is drawn by what he plays (draw.ts, carryFan with salFanUp) and not yet by the world's way. The bar:
// on every cut of the night the largest step of such a card as drawn is at most CUT_STEP_MOST_M. MEASURED
// before the bar was written, by a probe on ab14c7dc (rough, seed 2, the list read): 27 cuts, all "deal the
// draw" or "dealer draws", every one on a tick his body steps; the largest step 24.97 to 60.52 mm, over
// 50 mm on 4 of them (ticks 26332, 31056, 42092, 55152), of which his hold's own step was 5.07 to 26.53 mm.
// THE WAY AFTER THE CUT (the lead's B5261 (2), Dec 9, 2026; bars as words in
// pipeline/look/bench/table_tools/fan-fourth-form.BARS.md, bars 1 and 4). The lead's words: "the cards' way spread
// over the ticks after the cut, with the row's own 50 mm a tick held on every tick from the cut to the fan's rest
// and not on the cut's tick alone". So each cut's cards are FOLLOWED: on the cut's tick and on every tick after it
// until no card of that fan has a way left (`data.fanUp` gone), the largest step as drawn of a card of that fan is
// at most WAY_STEP_MOST_M. A card of the fan that goes on a path with its way still on it is followed too and
// named as such. MEASURED before this row, on the line ab14c7dc: the tick after a cut took a third of a twelfth
// of the way and each tick between two steps of his body four thirds of a twelfth, a ninth of the way, to
// 54.82 mm. The fan's rest (bar 4) is printed for every cut and held by no bar: how many ticks after the cut no
// card of the fan has a way left, and how many after it no card that no path moves has one; and BY PLACE, the
// last tick after the cut on which a card of the fan that no path moves went more than LIES_STEP_M as drawn
// (read of cards.ts on the line: a way of nine steps of 4/3 of a tick is rounded to 1e-6 a step, so `data.fanUp` is
// kept two ticks after the card lies).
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

/** B5183 (3): the largest step of a card of Sal's fan on the tick he begins to lay it down (a cut), metres. */
const CUT_STEP_MOST_M = 0.05;
/** B5261 (2): the largest step of a card of Sal's fan on any tick from the cut to the fan's rest, metres. */
const WAY_STEP_MOST_M = 0.05;
/** A card of the fan lies when its step as drawn is no more than this, metres (the fan's rest by place, printed, held by no bar). */
const LIES_STEP_M = 0.00001;
/** The night holds cuts enough to say so: MEASURED 27 on ab14c7dc; a night with fewer than this is not this bar's night. */
const CUTS_AT_LEAST = 20;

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

describe("no loose thing of the table goes over 60 mm in a tick as drawn (B528, B785 4, B850 2)", () => {
  it(`rough, the whole night of seed ${SEED}, every thing as drawn: but for a man's glass in his hand the table's steps over ${STEP_MOST_M * 1000} mm are ${TABLE_OVER_MOST} and its largest step is under ${LARGEST_UNDER_M * 1000} mm; a man's glass ${GLASS_OVER_MOST} or fewer`, async () => {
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
      // The cuts (B5183, 3): the one that may be a cut, of the tick before, and those the tick after has borne out.
      let cutWas: { tick: number; doing: string; hold: number; steps: Map<string, number> } | null = null;
      const cuts: { tick: number; doing: string; hold: number; most: number; id: string; after: number }[] = [];
      // The ways after the cuts (B5261, 2): each cut's cards, followed until none of them has a way left.
      interface Follow { tick: number; ids: string[]; way: Set<string>; ticks: number; most: number; mostAt: string; over: string[]; rest: number | null; restRow: number | null; lay: number }
      const follows: Follow[] = [];
      const mm = (x: number) => (x * 1000).toFixed(2);
      for (let i = 0; i < 400000 && !world.game.over; i++) {
        n.engine.step(1);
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
        // The ways after the cuts (B5261, 2): the cuts borne out before this tick, each until its fan's rest.
        for (const f of follows) {
          if (f.rest !== null) continue;
          const wayNow = new Set<string>();
          let read = false;
          let rowWay = false;
          for (const id of f.ids) {
            const t = world.things.list.find((x) => x.id === id);
            if (!t) continue;
            const has = typeof t.data.fanUp === "number";
            if (has) wayNow.add(id);
            if (has && !t.data.path) rowWay = true;
            if (!has && !f.way.has(id)) continue;
            const at = now.get(id);
            const was = before.get(id);
            if (!at || !was) continue;
            read = true;
            const d = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
            if (!t.data.path && d > LIES_STEP_M) f.lay = world.tick - f.tick;
            const where = `tick ${world.tick} (the cut's +${world.tick - f.tick}), ${id}${t.data.path ? ", on a path" : ""}`;
            if (d > f.most) {
              f.most = d;
              f.mostAt = where;
            }
            if (d > WAY_STEP_MOST_M) f.over.push(`${mm(d)} mm at ${where}`);
          }
          if (read) f.ticks += 1;
          f.way = wayNow;
          if (!rowWay && f.restRow === null) f.restRow = world.tick - f.tick;
          if (wayNow.size === 0) f.rest = world.tick - f.tick;
        }
        // The cuts (B5183, 3). The tick before was one if the world has laid a card of that tick's fan on this one.
        if (cutWas) {
          let most = -1;
          let id = "";
          // The largest step of those cards on this tick, the tick after the cut: printed, held by no bar of its own.
          let after = 0;
          for (const t of world.things.list) {
            const d = cutWas.steps.get(t.id);
            if (d === undefined || typeof t.data.fanUp !== "number") continue;
            if (d > most) {
              most = d;
              id = t.id;
            }
            const at = now.get(t.id);
            const was = before.get(t.id);
            if (at && was) after = Math.max(after, Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]));
          }
          if (most >= 0) {
            cuts.push({ tick: cutWas.tick, doing: cutWas.doing, hold: cutWas.hold, most, id, after });
            // Followed from here: the cut's own tick and this one, the tick after it, are its first two.
            const ids = [...cutWas.steps.keys()].filter((k) => typeof world.things.list.find((x) => x.id === k)?.data.fanUp === "number");
            const f: Follow = { tick: cutWas.tick, ids, way: new Set(ids), ticks: 2, most: 0, mostAt: "", over: [], rest: null, restRow: null, lay: 0 };
            for (const k of ids) {
              const d0 = cutWas.steps.get(k)!;
              const at = now.get(k);
              const was = before.get(k);
              const d1 = at && was ? Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]) : 0;
              if (d1 > LIES_STEP_M && !world.things.list.find((x) => x.id === k)?.data.path) f.lay = 1;
              if (d0 > f.most) {
                f.most = d0;
                f.mostAt = `tick ${cutWas.tick} (the cut), ${k}`;
              }
              if (d1 > f.most) {
                f.most = d1;
                f.mostAt = `tick ${world.tick} (the cut's +1), ${k}`;
              }
              if (d0 > WAY_STEP_MOST_M) f.over.push(`${mm(d0)} mm at tick ${cutWas.tick} (the cut), ${k}`);
              if (d1 > WAY_STEP_MOST_M) f.over.push(`${mm(d1)} mm at tick ${world.tick} (the cut's +1), ${k}`);
            }
            follows.push(f);
          }
          cutWas = null;
        }
        const salNow = world.men.Sal;
        if (salNow.actionSince === world.tick) {
          const fanSteps = new Map<string, number>();
          for (const t of world.things.list) {
            if (t.kind !== "card" || t.data.seat !== "Sal" || t.data.spot !== "fan" || typeof t.data.fanUp === "number") continue;
            const at = now.get(t.id);
            const was = before.get(t.id);
            if (at && was) fanSteps.set(t.id, Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]));
          }
          const hL = holds.findIndex((h) => h.man === "Sal" && h.side === "L");
          if (fanSteps.size > 0) cutWas = { tick: world.tick, doing: String(salNow.action), hold: holdWas ? holdNow[hL]!.distanceTo(holdWas[hL]!) : 0, steps: fanSteps };
        }
        before = now;
        heldBefore = heldNow;
        holdWas = holdNow;
      }
      expect(world.game.over, "the night was played to its end").toBe(true);
      const named = [...byWhat.entries()].sort((a, b) => b[1] - a[1]).map(([k, c]) => `${c} ${k}`);
      console.log(
        `MEASURED rough, seed ${SEED}, ${read.timed} (${read.said}), ${ticks} ticks, ${steps} steps of drawn things (${onPath} on a path, ${riding} of those a card with some of its way from a hand left): over ${STEP_MOST_M * 1000} mm by the table ${table}${named.length ? ` (${named.join("; ")})` : ""}, its largest step ${(largest * 1000).toFixed(1)} mm${largestAt ? ` at ${largestAt}` : ""}; with a man's hold that itself went over ${STEP_MOST_M * 1000} mm ${holdsOwn}; in the player's hands ${players}`,
      );
      console.log(`MEASURED the same night, the ten largest steps over ${STEP_MOST_M * 1000} mm of a thing that went with a man's hold: ${withHolds.sort((a, b) => b.d - a.d).slice(0, 10).map((w) => w.line).join("; ") || "none"}`);
      console.log(`MEASURED the same night, a man's glass drawn in his hand: steps over ${STEP_MOST_M * 1000} mm ${glasses}${glassSteps.length ? `: ${glassSteps.join("; ")}` : ""}`);
      const cutsOver = cuts.filter((c) => c.most > CUT_STEP_MOST_M);
      const cutMost = cuts.reduce((a, c) => (c.most > a.most ? c : a), { tick: -1, doing: "", hold: 0, most: 0, id: "", after: 0 });
      const afterOver = cuts.filter((c) => c.after > CUT_STEP_MOST_M);
      const cutDoing = new Map<string, number>();
      for (const c of cuts) cutDoing.set(c.doing, (cutDoing.get(c.doing) ?? 0) + 1);
      console.log(
        `MEASURED the same night, the first tick of Sal's fan on its way down (a cut): ${cuts.length} cuts (${[...cutDoing.entries()].map(([k, c]) => `${c} "${k}"`).join(", ") || "none"}); the largest step of a card of his on the cut ${cuts.length ? `${mm(Math.min(...cuts.map((c) => c.most)))} to ${mm(cutMost.most)}` : "none"} mm (the largest: tick ${cutMost.tick}, ${cutMost.id}, his L hold went ${mm(cutMost.hold)} mm); over ${CUT_STEP_MOST_M * 1000} mm on ${cutsOver.length}${cutsOver.length ? ` (${cutsOver.map((c) => `tick ${c.tick} ${mm(c.most)} mm with a hold's step of ${mm(c.hold)} mm`).join("; ")})` : ""}; every cut: ${cuts.map((c) => `${c.tick} ${mm(c.most)} (hold ${mm(c.hold)})`).join(", ")}`,
      );
      console.log(
        `MEASURED the same night, the largest step of those cards on the tick AFTER each cut ${cuts.length ? `${mm(Math.min(...cuts.map((c) => c.after)))} to ${mm(Math.max(...cuts.map((c) => c.after)))}` : "none"} mm; over ${CUT_STEP_MOST_M * 1000} mm on ${afterOver.length} of ${cuts.length}${afterOver.length ? ` (${afterOver.map((c) => `tick ${c.tick + 1} ${mm(c.after)} mm, "${c.doing}"`).join("; ")})` : ""}; every one: ${cuts.map((c) => `${c.tick + 1} ${mm(c.after)}`).join(", ")}`,
      );
      // The ways after the cuts (B5261, 2), bars 1 and 4.
      const wayOver = follows.filter((f) => f.over.length > 0);
      const wayMost = follows.reduce((a, f) => (f.most > a.most ? f : a), { tick: -1, ids: [], way: new Set<string>(), ticks: 0, most: 0, mostAt: "", over: [], rest: null, restRow: null, lay: 0 } as Follow);
      const tally = (xs: (number | null)[]): string => {
        const by = new Map<string, number>();
        for (const x of xs) by.set(x === null ? "not come to rest in the night" : `+${x}`, (by.get(x === null ? "not come to rest in the night" : `+${x}`) ?? 0) + 1);
        return [...by.entries()].sort((a, b) => parseInt(a[0].slice(1)) - parseInt(b[0].slice(1))).map(([k, c]) => `${c} at ${k}`).join(", ") || "none";
      };
      console.log(
        `MEASURED the same night, EVERY TICK FROM A CUT TO THE FAN'S REST (B5261 (2), the bar ${WAY_STEP_MOST_M * 1000} mm): ${follows.length} cuts followed, ${follows.reduce((a, f) => a + f.ticks, 0)} ticks read (${follows.length ? `${Math.min(...follows.map((f) => f.ticks))} to ${Math.max(...follows.map((f) => f.ticks))}` : "0"} a cut); the largest step of a card of the fan on such a tick ${follows.length ? `${mm(Math.min(...follows.map((f) => f.most)))} to ${mm(wayMost.most)}` : "none"} mm by cut, the largest at ${wayMost.mostAt}; over ${WAY_STEP_MOST_M * 1000} mm on ${follows.reduce((a, f) => a + f.over.length, 0)} steps of ${wayOver.length} of ${follows.length} cuts${wayOver.length ? `: ${wayOver.map((f) => `cut ${f.tick}: ${f.over.join(", ")}`).join("; ")}` : ""}`,
      );
      console.log(
        `MEASURED the same night, THE FAN'S REST (bar 4, held by no bar), in ticks after the cut: no card that no path moves has a way left: ${tally(follows.map((f) => f.restRow))}; no card of the fan has a way left: ${tally(follows.map((f) => f.rest))}; BY PLACE, the last tick a card of the fan that no path moves went more than ${LIES_STEP_M * 1000} mm as drawn: ${tally(follows.map((f) => f.lay))}; by cut (way left of the row's cards / of all / by place): ${follows.map((f) => `${f.tick} +${f.restRow ?? "none"}/+${f.rest ?? "none"}/+${f.lay}`).join(", ")}`,
      );
      expect.soft(wayMost.most, `B5261 (2), bar 1: the largest step of a card of Sal's fan on a tick from a cut to the fan's rest, at ${wayMost.mostAt}; over ${WAY_STEP_MOST_M * 1000} mm on ${follows.reduce((a, f) => a + f.over.length, 0)} steps of ${wayOver.length} of ${follows.length} cuts`).toBeLessThanOrEqual(WAY_STEP_MOST_M);
      expect(onPath, "things were drawn on paths in this night").toBeGreaterThan(10000);
      expect(riding, "cards rode from a hand onto a path in this night").toBeGreaterThan(100);
      expect(cuts.length, "the cuts of the night: ticks Sal begins to lay his fan down from his hand").toBeGreaterThanOrEqual(CUTS_AT_LEAST);
      expect.soft(cutMost.most, `the largest step of a card of Sal's fan on a cut, at tick ${cutMost.tick}, ${cutMost.id}; over ${CUT_STEP_MOST_M * 1000} mm on ${cutsOver.length} of ${cuts.length} cuts`).toBeLessThanOrEqual(CUT_STEP_MOST_M);
      expect(largest, `the table's largest step, at ${largestAt}`).toBeLessThan(LARGEST_UNDER_M);
      expect(table, `the table's steps over 60 mm: ${named.join("; ")}`).toBeLessThanOrEqual(TABLE_OVER_MOST);
      expect(glasses, "the steps over 60 mm of a man's glass in his hand (a holding line)").toBeLessThanOrEqual(GLASS_OVER_MOST);
    } finally {
      scene.dispose();
    }
  }, 600000);
});
