// PROBE (the lead's B5180 (1)): every fold of Vince's and Donnie's in the nights of seeds 2, 1987 and 3, list read, rough: the left wrist as drawn on every tick
// from 12 before the fold's stamp to 28 after, and where the fold's first card lands. Not a rule; removed after the read.
import { appendFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import type { Face } from "../src/faces/types";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { OVER_MOST_STEPS, SHOULDERS_BAND_MOST_RAD, SHOULDERS_FREE_RAD, SHOULDERS_PACE_RAD, shouldersBandAt, WRIST_AIM_M, WRIST_PACE_M } from "../src/scenes/men/drawn";
import { registerReach } from "../src/scenes/men/reach";
import { lookPaced } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";


const SEEDS = [2, 1987, 3] as const;
type Man = "Vince" | "Donnie";
type Side = "L" | "R";
const MEN: readonly Man[] = ["Vince", "Donnie"];
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const OUT = process.env.FOLD_OUT ?? "/tmp/gen/wr/fold4/folds.jsonl";
interface Drawer { root: THREE.Object3D; drawAt(world: World, tick: number): { now?: { name?: string; step?: number } } }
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


describe("PROBE: the left wrist around every fold", () => {
  let seated: Awaited<ReturnType<typeof seat>> | undefined;
  it.each(SEEDS)("seed %i", async (seed) => {
    const read = await readTheList();
    seated ??= await seat();
    if (seed === SEEDS[0]) writeFileSync(OUT, "");
    const p = new THREE.Vector3();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    type Row = { tick: number; action: string; name: string; step: number | string; L: number[]; R: number[] };
    const ring: Record<Man, Row[]> = { Vince: [], Donnie: [] };
    type Fold = { seed: number; man: Man; stamp: number; seenAt: number; to: number[]; cards: number; rows: Row[]; stampOn: Record<number, number> };
    const open: Fold[] = [];
    const seen = new Set<string>();
    let folds = 0;
    while (!world.game.over && world.tick < 400_000) {
      night.engine.step(1);
      for (const m of MEN) {
        const shown = seated.men[m].drawAt(world, world.tick);
        seated.men[m].root.updateMatrixWorld(true);
        const s = world.men[m];
        const row: Row = { tick: world.tick, action: `${s.action}.${s.variant}${s.cut ? " cut" : ""} since ${s.actionSince}`, name: String(shown.now?.name ?? "?"), step: shown.now?.step ?? "?", L: seated.bones[m].L.getWorldPosition(p).toArray(), R: seated.bones[m].R.getWorldPosition(p).toArray() };
        ring[m].push(row);
        if (ring[m].length > 13) ring[m].shift();
        // His fold as the stamps have it now.
        let best: { stamp: number; nth: number; to: number[] } | null = null;
        let cards = 0;
        for (const t of world.things.list) {
          const d = t.data;
          if (t.kind !== "card" || d.mvSeat !== m || d.mvKind !== "fold") continue;
          const stamp = Number(d.mvFirst), nth = Number(d.mvNth);
          if (!Number.isFinite(stamp)) continue;
          cards++;
          if (!best || stamp > best.stamp || (stamp === best.stamp && nth < best.nth)) best = { stamp, nth, to: [Number(d.toX), Number(d.toZ)] };
        }
        if (best && !seen.has(`${m} ${best.stamp}`)) {
          seen.add(`${m} ${best.stamp}`);
          open.push({ seed, man: m, stamp: best.stamp, seenAt: world.tick, to: best.to, cards, rows: ring[m].slice(0, -1), stampOn: {} });
        }
        for (const f of open) if (f.man === m) { f.rows.push(row); f.stampOn[world.tick] = best && best.stamp === f.stamp ? cards : 0; }
      }
      for (let i = open.length - 1; i >= 0; i--) if (world.tick >= open[i]!.stamp + 28) { appendFileSync(OUT, JSON.stringify(open[i]) + "\n"); folds++; open.splice(i, 1); }
    }
    for (const f of open) { appendFileSync(OUT, JSON.stringify(f) + "\n"); folds++; }
    console.log(`PROBE seed ${seed}, list read (${String(read.said).slice(0, 60)}): last tick ${world.tick}, over ${world.game.over}; folds written ${folds}`);
    expect(world.game.over).toBe(true);
  }, 600_000);
});
