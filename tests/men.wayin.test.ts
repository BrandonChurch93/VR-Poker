// THE WAY IN TO DONNIE'S STANDING GLASS, AND THE WAY OFF IT, AS THE NIGHT DRAWS HIM
// (the lead's ruling B1326 (3) (b), Dec 5, 2026: "the hand comes to the glass from its side at the wall's height
// and no fingertip passes over the mouth; bar: the right hand against his standing glass, not carried, a point
// over 2 mm inside at 0 ticks on seeds 2, 5 and 9 on both tiers by the holds' reader, the lips' rows unchanged").
//
// Why a night and not the file alone: the file's own steps before the grab stood clear of the glass (the row of
// tests/men.restglass.test.ts passed), and the hand still went into the glass in the nights, because the look's
// turn of the shoulders is only eased off over the six steps before the grab (`sipShareAt`, src/scenes/men/sip.ts)
// and carries the hand while it is still on. So this reads him as the page draws him: his own `drawAt` on every
// tick of a sip and on the 60 ticks after one, in a night of the game's own rules.
//
// What it reads: Donnie on both tiers, the night of seed 2 from its start until one sip of each of his three
// performances has been drawn whole with the 60 ticks after it (the sound's list read first, B810; on the lists of
// Dec 5, 2026 that is tick 12,403; the walk stops at tick 40,000 at the latest and the test asks for
// the three). On
// every tick read at which the glass STANDS (what is drawn is no step of a sip between its `grab` and its `back`:
// the table's own rule), every point of the right hand's skin against his glass where the table stands it, the
// glass as a round bar of the kind's own size (78 mm across, 85 mm high: wider than the drawn glass, which
// narrows to its foot, so this reads a point inside sooner than the holds' reader, which reads the drawn surface).
//   - no point of the hand more than 2 mm inside the bar at any tick. The bar's own number: 2 mm, at 0 ticks
//     (B843 (2): said here, not tuned toward).
//   - no fingertip over the mouth: no point of a finger's last joint within the rim's circle and over the rim's
//     plane (up to 60 mm over it) at any tick read before the grab's step or after the back's.
//
// It fails on the code before (8f32be8b under the heads' merge 8, read by this same test, Dec 5, 2026, MEASURED:
// see the record beside the proofs of that day): the clip's step 2 of sip.2 stands in the glass's mouth.
// The whole nights on seeds 2, 5 and 9 are the holds' reader's (src/scenes/men/glassnight.tool.ts), not this file's.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import type { SipRow } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

type Tier = "rough" | "film";
/** The bar: mm a point of the hand may be inside the standing glass. */
const INSIDE_MM = 2;
/** The night read: its seed, and the tick the walk stops at if the three performances have not been drawn by then. */
const SEED = 2;
const UNTIL = 40_000;
/** Ticks read after a sip's action has ended (the going-over to what follows). */
const AFTER = 60;
const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_R$/;
const TIP_JOINT = /^(thumb|index|middle|ring|little|pinky)_3_R$/;

interface Drawn { name: string; step: number; from?: unknown }
interface Built {
  drawAt(world: World, tick: number): { now: Drawn };
  root: THREE.Object3D;
  sips: ReadonlyMap<string, SipRow>;
}

const join = async (tier: Tier): Promise<Built> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const b = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

interface Read { sips: string[]; toTick: number; read: number; inside: number; deepestMm: number; deepestAt: string; overMouth: number; overAt: string; points: number }

const readNight = async (tier: Tier): Promise<Read> => {
  await readTheList();
  const man = await join(tier);
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const size = kindOf("glass").size;
  const radius = size[0] / 2, half = size[1] / 2;
  const list: { mesh: THREE.SkinnedMesh; i: number; tip: boolean; bone: string }[] = [];
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, best)) best = c;
      const bone = mesh.skeleton.bones[si.getComponent(i, best)]?.name ?? "";
      if (HAND_JOINT.test(bone)) list.push({ mesh, i, tip: TIP_JOINT.test(bone), bone });
    }
  });
  const v = new THREE.Vector3();
  const out: Read = { sips: [], toTick: 0, read: 0, inside: 0, deepestMm: Infinity, deepestAt: "", overMouth: 0, overAt: "", points: list.length };
  let after = 0, wasSince = -1;
  while (world.tick < UNTIL && !world.game.over) {
    if (after === 0 && new Set(out.sips).size === 3 && (world.men.Donnie as unknown as { action: string }).action !== "sip") break;
    night.engine.step(1);
    const s = world.men.Donnie as unknown as { action: string; actionSince: number };
    const sipping = s.action === "sip";
    if (sipping) after = AFTER;
    else if (after > 0) after--;
    else continue;
    const now = man.drawAt(world, world.tick).now;
    const row = man.sips.get(now.name);
    if (sipping && s.actionSince !== wasSince && row) { wasSince = s.actionSince; out.sips.push(now.name); }
    // The glass is in the hand: not this file's.
    if (row && !now.from && now.step > row.grab && now.step < row.back) continue;
    const glass = world.things.list.find((t) => t.id === "glass.Donnie");
    if (!glass) throw new Error("The table stands no glass.Donnie.");
    const [gx, gy, gz] = glass.p as [number, number, number];
    // The hold at the glass's place (the clip's `grab` and `back`) is the hold's own bar; a fingertip is read over the mouth off those steps only.
    const offTheGlass = !row || now.step < row.grab || now.step > row.back || now.from !== undefined;
    man.root.updateMatrixWorld(true);
    const seen = new Set<THREE.Skeleton>();
    let near = Infinity, nearBone = "", over = "";
    for (const q of list) {
      if (!seen.has(q.mesh.skeleton)) { q.mesh.skeleton.update(); seen.add(q.mesh.skeleton); }
      q.mesh.getVertexPosition(q.i, v).applyMatrix4(q.mesh.matrixWorld);
      const r = Math.hypot(v.x - gx, v.z - gz), up = v.y - gy - half;
      const dr = r - radius, dy = Math.abs(v.y - gy) - half;
      const mm = (dr <= 0 && dy <= 0 ? Math.max(dr, dy) : Math.hypot(Math.max(dr, 0), Math.max(dy, 0))) * 1000;
      if (mm < near) { near = mm; nearBone = q.bone; }
      if (q.tip && offTheGlass && r < radius && up > 0 && up < 0.06) over = q.bone;
    }
    out.read++;
    const where = `seed ${SEED} tick ${world.tick}, ${now.name} step ${now.step}${now.from ? " (going over)" : ""}`;
    if (near < out.deepestMm) { out.deepestMm = near; out.deepestAt = `${where}, ${nearBone}`; }
    if (near < -INSIDE_MM) out.inside++;
    if (over) { out.overMouth++; if (!out.overAt) out.overAt = `${where}, ${over}`; }
  }
  out.toTick = world.tick;
  return out;
};

describe("the way in to Donnie's standing glass, as the night draws him (B1326 (3) (b))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`Donnie, ${tier}: seed ${SEED}, list read, to the end of the first sip of each performance: no point of the right hand over ${INSIDE_MM} mm inside the standing glass, no fingertip over its mouth`, async () => {
      const r = await readNight(tier);
      console.log(`WAYIN Donnie ${tier}, seed ${SEED} to tick ${r.toTick}, list read: sips ${r.sips.join(", ")}; ticks read with the glass standing ${r.read}; hand's points ${r.points}; ticks with a point over ${INSIDE_MM} mm inside ${r.inside}; nearest ${r.deepestMm.toFixed(1)} mm (under 0: inside) at ${r.deepestAt}; ticks with a fingertip over the mouth ${r.overMouth}${r.overAt ? ` (first: ${r.overAt})` : ""}`);
      // One sip of each performance of his file; a night that does not hold the three by tick 40,000 is no reading.
      expect(new Set(r.sips).size).toBe(3);
      expect(r.read).toBeGreaterThan(300);
      expect(r.points).toBeGreaterThan(100);
      expect(r.inside, `ticks with a point of the hand over ${INSIDE_MM} mm inside the standing glass; deepest ${(-r.deepestMm).toFixed(1)} mm at ${r.deepestAt}`).toBe(0);
      expect(r.overMouth, `ticks with a fingertip over the mouth; first at ${r.overAt}`).toBe(0);
    });
  }
});
