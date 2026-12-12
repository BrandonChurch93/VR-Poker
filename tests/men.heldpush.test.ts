// A HELD PAYMENT'S WAY: A SCRATCH TRIAL'S ROW (the lead's B6841, Dec 12, 2026). Not a test of record: it stands on the
// scratch branch scratch/men_builder-b6841-r2 beside the trial of R2 in src/scenes/men/reach.ts, on the first table's
// trial 993a2475, where a man's payment on the tick of his top-up is held and pushed later than his paying action
// begins. Nothing is offered.
//
// What it reads: the night of seed 2 as the engine alone plays it, the list read, rough files, as
// tests/men.wrists60.test.ts reads it (the same seating, every tick drawn from the night's first), up to tick 47,640
// and no further. In the window of ticks 47,380 to 47,640 (MEASURED by the first table's builder on 993a2475, carried
// by the lead: Donnie's top-up from 47,384, his "call" since 47,408, his stacks stamped on 47,420, a wrist step of
// 195.2 mm on 47,421):
//   1. a held push is there: a stack of Donnie's whose stamp was laid more than one tick after the action it is of;
//   2. neither wrist of Vince or of Donnie goes further than 60 mm from one tick to the next (WRIST_PACE_M).
// The window's ticks are the trial's own of this seed; if the night's ticks move, bar 1 says so before bar 2 is read.
// It prints Donnie's right wrist tick by tick through the way, what the giver and the namer say of the touch, and
// the longest step of each wrist in the window.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { WRIST_PACE_M } from "../src/scenes/men/drawn";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { handStepsOf, moveOf, namedTouchOf } from "../src/scenes/table/handsteps";
import { TABLE } from "../src/scenes/table/layout";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const BAR_MM = WRIST_PACE_M * 1000;
const SEED = 2;
const FROM = 47_380;
const TO = 47_640;
type Man = "Vince" | "Donnie";
type Side = "L" | "R";
const MEN: readonly Man[] = ["Vince", "Donnie"];
// THE PRINT OF B6891 (4) (a scratch print, no bar): Donnie's pads against the felt, tick by tick, as
// tests/men.reach.helpers.ts takes them (its PAD, railR, feltY and its lines 280 to 288 and 335 to 338).
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const PADS_FROM = 47_408;
const PADS_TO = 47_470;
const RAIL_R = TABLE.feltRadius + TABLE.railRise;
const FELT_Y = TABLE.feltY;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

interface Shown { now?: { name?: string; step?: number }; drawn?: { name?: string; step?: number }; reached?: { share: number; late: number } | null }
interface Drawer { root: THREE.Object3D; drawAt(world: World, tick: number): Shown }
const seat = async (): Promise<{ men: Record<Man, Drawer>; bones: Record<Man, Record<Side, THREE.Object3D>>; leave(): void }> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const off = [registerReach(rv), registerReach(rd)];
  const men = { Vince: vince as unknown as Drawer, Donnie: donnie as unknown as Drawer };
  const bones = {} as Record<Man, Record<Side, THREE.Object3D>>;
  for (const m of MEN) {
    const found: Partial<Record<Side, THREE.Object3D>> = {};
    men[m].root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "hand_R") found.R = o; else if ((o as THREE.Bone).isBone && o.name === "hand_L") found.L = o; });
    if (!found.L || !found.R) throw new Error(`${m}: no bone hand_L or hand_R`);
    bones[m] = found as Record<Side, THREE.Object3D>;
  }
  return { men, bones, leave: () => off.forEach((f) => f()) };
};

describe("a scratch trial's row (B6841): a held payment's way in the night of seed 2", () => {
  it("ticks 47,380 to 47,640, list read, rough files: Donnie's held push is in the window, and no wrist of Vince or Donnie goes over 60 mm in one tick of it", async () => {
    const read = await readTheList();
    const seated = await seat();
    try {
      const over: string[] = [];
      const heldSeen = new Map<string, string>();
      const way: string[] = [];
      const said = new Map<string, string>();
      const p = new THREE.Vector3();
      const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const was: Record<Man, Partial<Record<Side, THREE.Vector3>>> = { Vince: {}, Donnie: {} };
      const drew: Partial<Record<Man, string>> = {};
      const most: Record<string, { mm: number; at: string }> = {};
      const padsOf: { s: THREE.SkinnedMesh; i: number }[] = [];
      seated.men.Donnie.root.traverse((o) => {
        const sk = o as THREE.SkinnedMesh;
        if (!sk.isSkinnedMesh) return;
        const si = sk.geometry.getAttribute("skinIndex");
        const sw = sk.geometry.getAttribute("skinWeight");
        for (let i = 0; i < si.count; i++) {
          let b = 0;
          for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
          if (PAD.test(sk.skeleton.bones[si.getComponent(i, b)]!.name)) padsOf.push({ s: sk, i });
        }
      });
      const padRows: { tick: number; text: string; under: number }[] = [];
      const windows = { g: [0, -1] as [number, number], n: [0, -1] as [number, number] };
      const q = new THREE.Vector3();
      while (!world.game.over && world.tick < TO) {
        night.engine.step(1);
        const inWindow = world.tick >= FROM;
        for (const m of MEN) {
          const shown = seated.men[m].drawAt(world, world.tick);
          seated.men[m].root.updateMatrixWorld(true);
          const s = world.men[m];
          const now = `${shown.drawn?.name ?? shown.now?.name ?? "?"} step ${shown.drawn?.step ?? shown.now?.step ?? "?"}`;
          for (const side of ["L", "R"] as const) {
            seated.bones[m][side].getWorldPosition(p);
            const before = was[m][side];
            if (!before) { was[m][side] = p.clone(); continue; }
            const mm = p.distanceTo(before) * 1000;
            before.copy(p);
            if (!inWindow) continue;
            const at = `tick ${world.tick}, ${s.action}${s.cut ? ", a cut" : ""}: ${drew[m] ?? "?"} -> ${now}`;
            const row = (most[`${m} ${side}`] ??= { mm: 0, at: "" });
            if (mm > row.mm) { row.mm = mm; row.at = at; }
            if (mm > BAR_MM) over.push(`${m} ${side} ${mm.toFixed(1)} mm, ${at}`);
            if (m === "Donnie" && side === "R" && mm > 0.05 && way.length < 90) way.push(`${world.tick} ${s.action} since ${s.actionSince}: ${mm.toFixed(1)} mm, ${now}, clock step ${shown.now?.step ?? "?"}${shown.reached ? `, share ${shown.reached.share.toFixed(3)}, late ${shown.reached.late}` : ""}`);
          }
          drew[m] = now;
          if (m === "Donnie" && world.tick >= PADS_FROM && world.tick <= PADS_TO) {
            const seen = new Set<THREE.Skeleton>();
            let lowY = Infinity, lowR = 0, under = 0;
            for (const pad of padsOf) {
              if (!seen.has(pad.s.skeleton)) { pad.s.skeleton.update(); seen.add(pad.s.skeleton); }
              pad.s.getVertexPosition(pad.i, q).applyMatrix4(pad.s.matrixWorld);
              const r = Math.hypot(q.x, q.z);
              if (q.y < FELT_Y && r < RAIL_R) under++;
              if (q.y < lowY) { lowY = q.y; lowR = r; }
            }
            seated.bones.Donnie.R.getWorldPosition(q);
            padRows.push({ tick: world.tick, under, text: `${now}, clock step ${shown.now?.step ?? "?"}${shown.reached ? `, share ${shown.reached.share.toFixed(3)}` : ""}; wrist ${((q.y - FELT_Y) * 1000).toFixed(1)} mm over the felt, ${(Math.hypot(q.x, q.z) * 1000).toFixed(0)} mm out; lowest pad point ${((lowY - FELT_Y) * 1000).toFixed(1)} mm, ${(lowR * 1000).toFixed(0)} mm out of ${(RAIL_R * 1000).toFixed(0)}; pad points under the felt inside the rail ${under} of ${padsOf.length}` });
          }
        }
        if (!inWindow) continue;
        for (const t of world.things.list) {
          const d = t.data as Record<string, unknown> | undefined;
          if (!d || typeof d.mvSeat !== "string" || typeof d.mvSince !== "number" || typeof d.mvFirst !== "number") continue;
          const key = `${d.mvSeat} ${t.id} since ${d.mvSince}`;
          if (d.mvFirst - d.mvSince > 1 && !heldSeen.has(key)) heldSeen.set(key, `${key}, "${String(d.mvAction)}", stamped ${d.mvFirst} (${d.mvFirst - d.mvSince} ticks after), first seen on tick ${world.tick}`);
          if (!heldSeen.has(key)) continue;
          const move = moveOf(t, [Number(d.mvTx), Number(d.mvTy), Number(d.mvTz)]);
          if (!move) continue;
          const own = handStepsOf(move);
          const named = namedTouchOf(move, world.tick, world);
          const line = `the giver's touch ${own ? own.touch : "none"}, let go ${own ? own.letGo : "none"}; the namer's ${named === null ? "none" : typeof named === "number" ? named : `touch ${named.touch}, let go ${named.letGo ?? "the giver's"}`}`;
          if (said.get(key) !== line) { said.set(key, line); way.push(`${world.tick} ${key}: ${line}`); }
          if (d.mvSeat === "Donnie" && own) {
            windows.g = [own.touch, own.letGo];
            if (named !== null && typeof named !== "number") windows.n = [named.touch, named.letGo ?? own.letGo];
          }
        }
      }
      console.log(`MEASURED seed ${SEED}, list read (${String(read.said).slice(0, 60)}), stopped on tick ${world.tick}; window ${FROM} to ${TO}`);
      console.log(`HELD ${heldSeen.size}: ${[...heldSeen.values()].join(" | ") || "none"}`);
      for (const row of way) console.log(`WAY ${row}`);
      console.log(`LONGEST in the window: ${Object.entries(most).map(([key, r]) => `${key} ${r.mm.toFixed(1)} mm (${r.at})`).join("; ")}`);
      for (const row of over) console.log(`OVER ${row}`);
      const inG = (t: number) => t >= windows.g[0] && t <= windows.g[1], inN = (t: number) => t >= windows.n[0] && t <= windows.n[1];
      console.log(`PADS Donnie, ticks ${PADS_FROM} to ${PADS_TO}; G = inside the giver's touch to let go (${windows.g.join(" to ")}), N = inside the namer's (${windows.n.join(" to ")}); the felt at ${(FELT_Y * 1000).toFixed(1)} mm, the rail at ${(RAIL_R * 1000).toFixed(0)} mm`);
      for (const r of padRows) console.log(`PADS ${r.tick} ${inG(r.tick) ? "G" : "-"}${inN(r.tick) ? "N" : "-"} ${r.text}`);
      const count = (f: (t: number) => boolean) => `${padRows.filter((r) => f(r.tick) && r.under > 0).length} of ${padRows.filter((r) => f(r.tick)).length}`;
      console.log(`PADS SUM ticks with a pad point under the felt inside the rail: G and not N ${count((t) => inG(t) && !inN(t))}; G and N ${count((t) => inG(t) && inN(t))}; N and not G ${count((t) => !inG(t) && inN(t))}; neither ${count((t) => !inG(t) && !inN(t))}`);
      expect([...heldSeen.keys()].some((key) => key.startsWith("Donnie ")), "a held push of Donnie's in the window").toBe(true);
      expect(over, `ticks of the window with a wrist over ${BAR_MM} mm`).toEqual([]);
    } finally {
      seated.leave();
    }
  }, 300_000);
});
