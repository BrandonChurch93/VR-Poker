// zz_loose: a reading tool of table_builder_twenty's, never committed to a code branch: tests/table.loosesteps.test.ts of bfa3d3fa as it
// stands with ONE line changed, its seed read from ZZ_SEED. The row's own bars then speak for another seed; a red row here is a print, no bar.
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
import { drawnOnMove } from "../src/scenes/table/onmove";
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
const SEED = Number(process.env.ZZ_SEED ?? 2);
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
      for (let i = 0; i < 400000 && !world.game.over; i++) {
        n.engine.step(1);
        scene.draw(world, SEED);
        {
          // zz_look: on a tick a man's look begins, for every card that has left his hand and is on its way: his left hold as it was
          // on the tick the card left, as draw.ts's holdLThen reads it now, against the same with his look as it stood the tick before.
          const G = globalThis as unknown as { zzPrev?: Record<string, Record<string, unknown>>; zzN?: number; zzMax?: number; zzMaxAt?: string; zzOver?: number[]; zzCardMax?: number; zzCardMaxAt?: string };
          G.zzPrev ??= {}; G.zzN ??= 0; G.zzMax ??= 0; G.zzMaxAt ??= ""; G.zzOver ??= [0, 0, 0, 0]; G.zzCardMax ??= 0; G.zzCardMaxAt ??= "";
          const mans = { Sal: builtSalState().man, Vince: builtVinceState().man, Donnie: builtDonnieState().man } as unknown as Record<string, { drawAt(w: never, tick: number): unknown; body: { holds: { L: THREE.Object3D } } } | null>;
          for (const name of MEN) {
            const cur = world.men[name] as unknown as Record<string, unknown>;
            const prev = G.zzPrev[name];
            const sm = mans[name];
            if (sm && prev && cur.lookSince === world.tick) {
              const seen = new Map<number, number>();
              for (const t of world.things.list) {
                const D = t.data as Record<string, unknown>;
                if (t.kind !== "card" || D.fanSeat !== name || typeof D.fanAt !== "number" || !(D.fanAt < world.tick) || !(Number(D.fanUp) > 0)) continue;
                const AT = D.fanAt;
                let d = seen.get(AT);
                if (d === undefined) {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  let slice: any = cur;
                  for (let k = 0; k < 12 && AT < slice.actionSince; k++) {
                    const bf = slice.befores && slice.befores.length > 0 ? slice.befores[0] : slice.before;
                    if (!bf) break;
                    const rest = (slice.befores ?? []).slice(1);
                    slice = { ...slice, action: bf.action, variant: bf.variant, actionSince: bf.since, actionUntil: slice.actionSince, before: rest[0] ?? null, befores: rest };
                  }
                  const holdAt = (sl: unknown): THREE.Vector3 => {
                    sm.drawAt({ ...world, men: { ...world.men, [name]: sl } } as never, AT);
                    sm.body.holds.L.updateWorldMatrix(true, false);
                    return sm.body.holds.L.getWorldPosition(new THREE.Vector3());
                  };
                  const nowHold = holdAt(slice);
                  const looks = Object.keys(prev).filter((k) => k.startsWith("look"));
                  const was = holdAt({ ...slice, ...Object.fromEntries(looks.map((k) => [k, prev[k]])) });
                  sm.drawAt(world as never, world.tick);
                  d = nowHold.distanceTo(was);
                  seen.set(AT, d);
                  G.zzN += 1;
                  for (const [i, lim] of [0.005, 0.01, 0.02, 0.03].entries()) if (d > lim) G.zzOver[i]! += 1;
                  if (d > G.zzMax) { G.zzMax = d; G.zzMaxAt = `tick ${world.tick}, ${name} "${String(cur.action)}" since ${String(cur.actionSince)}, the card left on tick ${AT} (${t.id})`; }
                }
                const dr = drawnOnMove(world, t as never, world.tick);
                const share = dr && typeof dr.way === "number" ? dr.way : Number(D.fanUp) / Math.max(1, Number(D.fanOf));
                const c = d * Math.min(1, Math.max(0, share));
                if (c > G.zzCardMax) { G.zzCardMax = c; G.zzCardMaxAt = `tick ${world.tick}, ${t.id}, ${name} "${String(cur.action)}", the hold moved ${(d * 1000).toFixed(1)} mm, share of the way left ${share.toFixed(3)}`; }
              }
            }
            G.zzPrev[name] = JSON.parse(JSON.stringify(cur)) as Record<string, unknown>;
          }
          if (world.game.over || world.tick === Number(process.env.ZZ_TO ?? -1)) console.log(`ZZK seed ${SEED}, ${world.tick} ticks: ${G.zzN} times a man's look began with a card of his on its way from his hand (counted once a leaving tick); the hold as it was moved over 5 mm ${G.zzOver[0]}, over 10 mm ${G.zzOver[1]}, over 20 mm ${G.zzOver[2]}, over 30 mm ${G.zzOver[3]}; the most ${(G.zzMax * 1000).toFixed(1)} mm at ${G.zzMaxAt}; the most by the share of the way left ${(G.zzCardMax * 1000).toFixed(1)} mm at ${G.zzCardMaxAt}`);
        }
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
          console.log(`ZZO seed ${SEED} tick ${world.tick}: ${t.id} ${(d * 1000).toFixed(1)} mm, ${doing}${typeof t.data.mvKind === "string" ? `, sent as ${t.data.mvKind}` : ""}${t.data.path ? ", on a path" : ""}, fanUp ${String(t.data.fanUp)} fanAt ${String(t.data.fanAt)} mvFirst ${String(t.data.mvFirst)} mvKnown ${String(t.data.mvKnown)}`);
          const key = `${t.kind}, ${doing}${typeof t.data.mvKind === "string" ? `, sent as ${t.data.mvKind}` : ""}`;
          byWhat.set(key, (byWhat.get(key) ?? 0) + 1);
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
      expect(onPath, "things were drawn on paths in this night").toBeGreaterThan(10000);
      expect(riding, "cards rode from a hand onto a path in this night").toBeGreaterThan(100);
      expect(largest, `the table's largest step, at ${largestAt}`).toBeLessThan(LARGEST_UNDER_M);
      expect(table, `the table's steps over 60 mm: ${named.join("; ")}`).toBeLessThanOrEqual(TABLE_OVER_MOST);
      expect(glasses, "the steps over 60 mm of a man's glass in his hand (a holding line)").toBeLessThanOrEqual(GLASS_OVER_MOST);
    } finally {
      scene.dispose();
    }
  }, 600000);
});
