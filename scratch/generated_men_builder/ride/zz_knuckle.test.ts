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

// PROBE (B4947): the giver's steps over the ride let go on tick 3,580 of seed 2, the drawn hold beside. Not a rule; removed after the read.
import { writeFileSync } from "node:fs";
import { namedTouchOf } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
const LETGO = Number(process.env.RIDE_LETGO ?? 3580);
it("the ride let go on the tick", async () => {
  const read = await readTheList();
  const scene = await sceneOf();
  const out: string[] = [];
  try {
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const man = builtVinceState().man! as unknown as { drawAt: (...a: unknown[]) => { now?: { name?: string; step?: number }; drawn?: { name?: string; step?: number }; reached?: { share: number; shortM: number; late: number } | null; order?: string[] }; body: { holds: { L: THREE.Object3D; R: THREE.Object3D } } };
    let shown: ReturnType<typeof man.drawAt> | null = null;
    const orig = man.drawAt.bind(man);
    man.drawAt = (...a: unknown[]) => (shown = orig(...a));
    const hold = man.body.holds.R;
    const m = new THREE.Matrix4();
    const mm = (v: number) => (v * 1000).toFixed(2);
    const f3 = (p: readonly number[]) => `[${p[0]!.toFixed(4)},${p[1]!.toFixed(4)},${p[2]!.toFixed(4)}]`;
    type Row = { near?: string; tick: number; id: string; said: number[] | null; touch: number; letGo: number; named: string; drawn: number[] | null; part: string; hold: number[]; action: string; since: number; clip: string; reached: string; nth: number; of: number; kind: string; from: number[]; to: number[] };
    const rows: Row[] = [];
    const KS: { tick: number; id: string; wad: number[]; part: string; bones: Record<string, number[]>; near: string; touch: number; letGo: number }[] = [];
    for (let i = 0; i < 400000 && world.tick < LETGO + 12; i++) {
      n.engine.step(1);
      scene.draw(world, SEED);
      if (world.tick < LETGO - 80) continue;
      const tick = world.tick;
      const now = new Map<string, number[]>();
      for (const o of scene.root.children) {
        const mesh = o as THREE.InstancedMesh;
        if (!mesh.isInstancedMesh || !Array.isArray(o.userData.rows) || !mesh.visible) continue;
        const ids = mesh.userData.rows as string[];
        for (let r = 0; r < mesh.count; r++) { const id = ids[r]; if (!id) continue; mesh.getMatrixAt(r, m); m.premultiply(mesh.matrixWorld); const e = m.elements; if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue; now.set(id, [e[12]!, e[13]!, e[14]!]); }
      }
      const h = hold.getWorldPosition(new THREE.Vector3());
      // THE KNUCKLES' PRINT (the lead's B5125 (2)): the right hand's joints and the nearest skin to the stack as drawn, every tick about the let go.
      if (tick >= LETGO - 5 && tick <= LETGO + 5) {
        let top: THREE.Object3D = hold; while (top.parent) top = top.parent;
        top.updateMatrixWorld(true);
        const bones: Record<string, number[]> = {};
        (builtVinceState().man as unknown as { root: THREE.Object3D }).root.traverse((o) => {
          if ((o as THREE.Bone).isBone && /^(hand|(thumb|index|middle|ring|little|pinky)_[123])_R$/.test(o.name) && !bones[o.name]) { const v = o.getWorldPosition(new THREE.Vector3()); bones[o.name] = [v.x, v.y, v.z]; }
        });
        for (const t of world.things.list) {
          if (t.kind !== "stack" || t.data.mvSeat !== "Vince" || !now.get(t.id)) continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on || Math.abs(on.steps.letGo - LETGO) > 12) continue;
          const w = now.get(t.id)!;
          const d = drawnOnMove(world, t, tick);
          let best = Infinity; let bestAt = ""; const p = new THREE.Vector3();
          (builtVinceState().man as unknown as { root: THREE.Object3D }).root.traverse((o) => {
            const sk = o as THREE.SkinnedMesh;
            if (!sk.isSkinnedMesh) return;
            const n = sk.geometry.getAttribute("position").count;
            for (let i = 0; i < n; i++) { sk.getVertexPosition(i, p); p.applyMatrix4(sk.matrixWorld); const dd = Math.hypot(p.x - w[0]!, p.y - w[1]!, p.z - w[2]!); if (dd < best) { best = dd; bestAt = `${sk.name} vertex ${i} [${(p.x * 1000).toFixed(1)},${(p.y * 1000).toFixed(1)},${(p.z * 1000).toFixed(1)}]`; } }
          });
          KS.push({ tick, id: t.id, wad: w, part: d ? d.part : "as the world has it", bones, near: `${(best * 1000).toFixed(2)} mm (${bestAt})`, touch: on.steps.touch, letGo: on.steps.letGo });
        }
      }
      const s = world.men.Vince;
      for (const t of world.things.list) {
        if (t.kind !== "stack" || t.data.mvSeat !== "Vince") continue;
        const on = stepsOnMove(world.things.list, t);
        if (!on) continue;
        const d = drawnOnMove(world, t, tick);
        const named = namedTouchOf(on.move, tick, world);
        let near = "";
        if (tick >= on.steps.touch && tick <= on.steps.letGo && (tick - s.actionSince) % 4 === 0) {
          const said = on.steps.holdAt(tick);
          let top: THREE.Object3D = hold; while (top.parent) top = top.parent;
          top.updateMatrixWorld(true);
          let best = Infinity; let bestAt = ""; const p = new THREE.Vector3();
          top.traverse((o) => {
            const sk = o as THREE.SkinnedMesh;
            if (!sk.isSkinnedMesh) return;
            let mine = false; for (let a: THREE.Object3D | null = hold; a; a = a.parent) for (let b: THREE.Object3D | null = sk; b; b = b.parent) if (a === b && a.parent && a.parent.parent) mine = true;
            if (!mine) return;
            const n = sk.geometry.getAttribute("position").count;
            for (let i = 0; i < n; i++) { sk.getVertexPosition(i, p); p.applyMatrix4(sk.matrixWorld); const d = Math.hypot(p.x - said[0], p.y - said[1], p.z - said[2]); if (d < best) { best = d; bestAt = `${sk.name} vertex ${i} at [${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)}]`; } }
          });
          near = `${(best * 1000).toFixed(2)} mm (${bestAt})`;
        }
        rows.push({ near, tick, id: t.id, said: tick >= on.steps.touch && tick <= on.steps.letGo ? [...on.steps.holdAt(tick)] : null, touch: on.steps.touch, letGo: on.steps.letGo, named: named === null ? "none" : JSON.stringify(named), drawn: now.get(t.id) ?? null, part: d ? d.part : "as the world has it", hold: [h.x, h.y, h.z], action: `${s.action}.${s.variant}`, since: s.actionSince, clip: `${shown?.drawn?.name ?? shown?.now?.name ?? "?"} step ${shown?.drawn?.step ?? shown?.now?.step ?? "?"}`, reached: shown?.reached ? `share ${shown.reached.share.toFixed(2)}, short ${mm(shown.reached.shortM)} mm, late ${shown.reached.late}` : "none", nth: Number(t.data.mvNth), of: Number(t.data.mvOf), kind: String(t.data.mvKind), from: [...on.move.from], to: [...on.move.to] });
      }
    }
    const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
    const ids = [...new Set(rows.filter((r) => Math.abs(r.letGo - LETGO) <= 12).map((r) => r.id))];
    out.push(`night.first seed ${SEED}, rough, ${read.timed} (${read.said}); stacks of Vince's whose giver's let go is tick ${LETGO}: ${ids.join(", ") || "none"}; all stacks of his on a move in the ticks read, by let go: ${[...new Set(rows.map((r) => `${r.id} touch ${r.touch} letGo ${r.letGo} (${r.kind} ${r.nth + 1} of ${r.of})`))].join("; ")}`);
    for (const id of ids) {
      const mine = rows.filter((r) => r.id === id);
      const a = mine[0]!;
      {
        const rc = (builtVinceState().man as unknown as { reach: { piles: readonly (readonly [number, number])[]; grabsOf(c: string): readonly { fingers: readonly string[]; yaw: number; missM: number; underM: number }[]; lateOf(c: string, top: readonly number[] | null): { late: number; wayM: number; first: number; tail: number } | null } | null }).reach;
        const clip = (mine.find((r) => r.tick === a.touch) ?? a).clip.split(" step ")[0]!;
        if (rc) {
          const lo = rc.lateOf(clip, a.from);
          out.push(` THE GRAB (reach.grabsOf("${clip}")): ${rc.grabsOf(clip).map((g, i) => `grab ${i}: fingers ${g.fingers.join(" + ")}, turn about the upright ${((g.yaw * 180) / Math.PI).toFixed(1)} deg, each pad left ${mm(g.missM)} mm from its pile's spot, the pads' lowest point ${mm(g.underM)} mm under the grip`).join("; ")}`);
          out.push(` his two piles' spots, flat [x, z]: ${rc.piles.map((p) => `[${p[0].toFixed(4)},${p[1].toFixed(4)}]`).join(" and ")}; the stack lay ${rc.piles.map((p, i) => `${mm(Math.hypot(a.from[0]! - p[0], a.from[2]! - p[1]))} mm flat from pile ${i}`).join(", ")}`);
          out.push(` lateOf(clip, the stack's place): ${lo ? `late ${lo.late} steps, the way ${mm(lo.wayM)} mm, the clip's first touch step ${lo.first}, tail ${lo.tail}` : "null"}`);
        } else out.push(" no reach on his man");
        const last = mine.find((r) => r.tick === a.letGo);
        const prev = mine.find((r) => r.tick === a.letGo - 1);
        if (last?.said && prev?.said) out.push(` THE LAST STEP IN THE HAND (the giver's hold, tick ${a.letGo - 1} to ${a.letGo}): ${mm(far(last.said, prev.said))} mm = ${mm(Math.hypot(last.said[0]! - prev.said[0]!, last.said[2]! - prev.said[2]!))} flat, ${mm(last.said[1]! - prev.said[1]!)} up`);
      }
      out.push(`\n== ${id}: ${a.kind}, ${a.nth + 1} of ${a.of}; from ${f3(a.from)} to ${f3(a.to)}; giver's touch ${a.touch}, let go ${a.letGo} (${a.letGo - a.touch} ticks); his action ${a.action} since ${a.since} ==`);
      out.push(` tick | the giver's hold, its step mm | the stack as drawn, its step mm, part | Vince's drawn right hold, its step mm | drawn hold to drawn stack mm | drawn hold to the giver's hold mm | touch named | drawn clip | reach`);
      let was: Row | null = null;
      for (const r of mine) {
        if (r.tick < a.touch - 6 || r.tick > LETGO + 10) { was = r; continue; }
        const saidStep = r.said && was?.said ? mm(far(r.said, was.said)) : "-";
        const drawnStep = r.drawn && was?.drawn ? mm(far(r.drawn, was.drawn)) : "-";
        const holdStep = was ? mm(far(r.hold, was.hold)) : "-";
        out.push(` ${r.tick} (+${r.tick - a.since}) | ${r.said ? f3(r.said) : "no hold said"} ${saidStep} | ${r.drawn ? f3(r.drawn) : "not drawn"} ${drawnStep} ${r.part} | ${f3(r.hold)} ${holdStep} | ${r.drawn ? mm(far(r.hold, r.drawn)) : "-"} | ${r.said ? mm(far(r.hold, r.said)) : "-"} | ${r.named} | ${r.clip} | ${r.reached}${r.near ? ` | nearest drawn point of his body to the giver's hold ${r.near}` : ""}`);
        was = r;
      }
    }
    {
      const m1 = (p: readonly number[]) => `[${(p[0]! * 1000).toFixed(1)},${(p[1]! * 1000).toFixed(1)},${(p[2]! * 1000).toFixed(1)}]`;
      const far3 = (a: readonly number[], b: readonly number[]) => 1000 * Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
      const names = Object.keys(KS[0]?.bones ?? {}).sort();
      out.push(`\n== THE KNUCKLES' PRINT (the lead's B5125 (2)): every tick ${LETGO - 5} to ${LETGO + 5}; mm, the room's axes [x, y up, z]; a step is the way from the tick before ==`);
      out.push(` bones of his right hand read: ${names.join(", ")}`);
      for (const id of [...new Set(KS.map((k) => k.id))]) {
        const mine = KS.filter((k) => k.id === id);
        out.push(` ${id}: the giver's touch ${mine[0]!.touch}, let go ${mine[0]!.letGo}`);
        out.push(`  tick | the wad as drawn, its step, part | wrist hand_R, its step | knuckles index_1_R, middle_1_R, ring_1_R, (little|pinky)_1_R: place of index_1_R, then each one's step | fingertips' last joints thumb_3_R, index_3_R, middle_3_R: each one's step | index_1_R to the wad | nearest skin of his to the wad's drawn place`);
        let was: (typeof mine)[number] | null = null;
        for (const k of mine) {
          const st = (b: string) => (was && was.bones[b] && k.bones[b] ? far3(k.bones[b]!, was.bones[b]!).toFixed(2) : "-");
          const kn = names.filter((b) => /_1_R$/.test(b) && !b.startsWith("thumb"));
          const tips = names.filter((b) => /^(thumb|index|middle)_3_R$/.test(b));
          out.push(`  ${k.tick} | ${m1(k.wad)} ${was ? far3(k.wad, was.wad).toFixed(2) : "-"} ${k.part} | ${k.bones.hand_R ? m1(k.bones.hand_R) : "none"} ${st("hand_R")} | ${k.bones.index_1_R ? m1(k.bones.index_1_R) : "none"} ${kn.map((b) => `${b} ${st(b)}`).join(", ")} | ${tips.map((b) => `${b} ${st(b)}`).join(", ")} | ${k.bones.index_1_R ? far3(k.bones.index_1_R, k.wad).toFixed(2) : "-"} | ${k.near}`);
          was = k;
        }
      }
    }
  } finally {
    scene.dispose();
  }
  writeFileSync(`/tmp/gen/wr/ride/${process.env.RIDE_OUT ?? "print"}.${LETGO}.txt`, out.join("\n") + "\n");
}, 600_000);
