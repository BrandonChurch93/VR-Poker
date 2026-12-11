// B6466 (3), MENDED: THROWAWAY, removed at once after its one run. Donnie's sum against his body, the seven whole
// nights, his body seated as tests/men.reach.helpers `seatMen` seats it: his reach made, the givers registered.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headDrawnAt, headLaidAt } from "../src/scenes/donnie/built/headdrawn";
import donnieTable from "../src/scenes/donnie/built/head.json";
import { lineOnDisk } from "../src/scenes/sal/built/testing";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen, type Seated } from "./men.reach.helpers";

const SEEDS = [3, 2, 1987, 1, 5, 7, 1988];
type Posed = { name: string; step: number };
type Man = { root: THREE.Object3D; stepped: boolean; reach: unknown; head: { root: THREE.Object3D }; drawAt(world: World, tick: number): { now: Posed; drawn: Posed } };
let seatedOnce: Promise<Seated> | null = null;

describe("B6466 (3) mended: Donnie's sum against his body with his reach", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}, his whole night`, async () => {
      seatedOnce ??= seatMen("rough");
      const seated = await seatedOnce;
      const man = seated.men.Donnie as unknown as Man;
      man.stepped = false;
      expect(man.reach).not.toBeNull();
      forgetNoSteps();
      seated.enter();
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const p = new THREE.Vector3(), q = new THREE.Quaternion();
      const o = { stepped: false, lines } as never;
      let n = 0, pOver = 0, pMost = 0, pSum = 0, qOver = 0, qMost = 0, qSum = 0, over5 = 0, over15 = 0, over30 = 0, lateTicks = 0, poseOff = 0;
      const ax = [0, 0, 0];
      let pAt = "", qAt = "", poseAt = "";
      for (; !world.game.over; night.engine.step(1)) {
        const tick = world.tick;
        const shown = man.drawAt(world, tick);
        man.root.updateMatrixWorld(true);
        man.head.root.localToWorld(p.fromArray(donnieTable.middleOwn as number[]));
        man.head.root.getWorldQuaternion(q);
        const s = headDrawnAt(world as never, tick, config, o);
        const d = [s.p[0]! - p.x, s.p[1]! - p.y, s.p[2]! - p.z];
        const dp = Math.hypot(d[0]!, d[1]!, d[2]!);
        const ang = 2 * Math.acos(Math.min(1, Math.abs(s.q[0]! * q.x + s.q[1]! * q.y + s.q[2]! * q.z + s.q[3]! * q.w)));
        const v = world.men.Donnie as unknown as { action: string; actionSince: number; actionUntil: number; lineId?: string | null };
        const laid = headLaidAt(world as never, tick, config, o);
        const where = () => `tick ${tick}, "${v.action}" since ${v.actionSince} until ${v.actionUntil}, line ${v.lineId ?? "none"}; body drawn ${shown.drawn.name}:${shown.drawn.step} (now ${shown.now.name}:${shown.now.step}); sum lays ${laid.name}:${laid.step} laugh ${laid.laugh.toFixed(3)}; sum less body mm x ${(d[0]! * 1000).toFixed(6)} y ${(d[1]! * 1000).toFixed(6)} z ${(d[2]! * 1000).toFixed(6)}`;
        n++;
        if (shown.drawn.name !== shown.now.name || shown.drawn.step !== shown.now.step) lateTicks++;
        if (laid.name !== shown.drawn.name || laid.step !== shown.drawn.step) { poseOff++; if (!poseAt) poseAt = where(); }
        if (dp > 1e-9) pOver++;
        if (dp > 0.005) over5++;
        if (dp > 0.015) over15++;
        if (dp > 0.03) over30++;
        if (dp > pMost) { pMost = dp; pAt = where(); }
        pSum += dp;
        for (let i = 0; i < 3; i++) ax[i] = Math.max(ax[i]!, Math.abs(d[i]!));
        if (ang > 1e-9) qOver++;
        if (ang > qMost) { qMost = ang; qAt = where(); }
        qSum += ang;
      }
      const mm = (m: number) => (m * 1000).toFixed(6);
      console.log(
        `B6466D2 seed ${seed}, Donnie, ${n} ticks, the night ends on tick ${world.tick}: his body drawn on another step than his book's on ${lateTicks}; the sum's pose is not the body's drawn pose on ${poseOff}${poseAt ? ` (first: ${poseAt})` : ""}; ` +
          `p differs by over 1e-9 m on ${pOver}, over 5 mm on ${over5}, over 15 mm on ${over15}, over 30 mm on ${over30}; at the most ${mm(pMost)} mm, mean ${mm(pSum / n)} mm, by axis at the most x ${mm(ax[0]!)} y ${mm(ax[1]!)} z ${mm(ax[2]!)} mm; ` +
          `q differs by a turn over 1e-9 rad on ${qOver}, at the most ${qMost.toFixed(9)} rad, mean ${(qSum / n).toFixed(9)} rad\n` +
          `B6466D2 seed ${seed} p's most: ${pAt}\nB6466D2 seed ${seed} q's most: ${qAt}`,
      );
      expect(n).toBeGreaterThan(50_000);
    }, 900_000);
  }
});
