// B6466 (3): THROWAWAY, removed at once after its one run. Donnie's sum against his body, the seven whole nights.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { headDrawnAt, headLaidAt } from "../src/scenes/donnie/built/headdrawn";
import donnieTable from "../src/scenes/donnie/built/head.json";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [3, 2, 1987, 1, 5, 7, 1988];
type Posed = { name: string; step: number };
type Man = { root: THREE.Object3D; head: { root: THREE.Object3D }; drawAt(world: World, tick: number): { now: Posed; drawn: Posed } };

describe("B6466 (3) Donnie's sum against his body", () => {
  beforeAll(async () => { await readTheList(); });
  for (const seed of SEEDS) {
    it(`seed ${seed}, his whole night`, async () => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const b = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb"));
      const h = await parseGlb(repoPath("public", "assets", "men", "donnie-head.rough.glb"));
      const man = joinDonnie({ config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Donnie", "rough", h.scene), lines, stepped: false } as never) as unknown as Man;
      seatDonnie(man as never, config);
      const p = new THREE.Vector3(), q = new THREE.Quaternion();
      const o = { stepped: false, lines } as never;
      let n = 0, pOver = 0, pMost = 0, pSum = 0, qOver = 0, qMost = 0, qSum = 0, over5 = 0, over15 = 0, over30 = 0;
      const ax = [0, 0, 0];
      let pAt = "", qAt = "";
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
        const v = world.men.Donnie as unknown as { action: string; actionSince: number; actionUntil: number };
        const where = () => { const laid = headLaidAt(world as never, tick, config, o); return `tick ${tick}, "${v.action}" since ${v.actionSince} until ${v.actionUntil}; body drawn ${shown.drawn.name}:${shown.drawn.step} (now ${shown.now.name}:${shown.now.step}); sum lays ${laid.name}:${laid.step} laugh ${laid.laugh.toFixed(3)}; sum less body mm x ${(d[0]! * 1000).toFixed(6)} y ${(d[1]! * 1000).toFixed(6)} z ${(d[2]! * 1000).toFixed(6)}`; };
        n++;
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
        `B6466D seed ${seed}, Donnie, ${n} ticks: p differs by over 1e-9 m on ${pOver}, over 5 mm on ${over5}, over 15 mm on ${over15}, over 30 mm on ${over30}; at the most ${mm(pMost)} mm, mean ${mm(pSum / n)} mm, by axis at the most x ${mm(ax[0]!)} y ${mm(ax[1]!)} z ${mm(ax[2]!)} mm; ` +
          `q differs by a turn over 1e-9 rad on ${qOver}, at the most ${qMost.toFixed(9)} rad, mean ${(qSum / n).toFixed(9)} rad\n` +
          `B6466D seed ${seed} p's most: ${pAt}\nB6466D seed ${seed} q's most: ${qAt}`,
      );
      expect(n).toBeGreaterThan(50_000);
    }, 900_000);
  }
});
