// B6466 (2): THROWAWAY, removed at once after its one run. The seven ticks of the 32.58 mm, Vince, 20 ticks either side.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { headDrawnAt, headLaidAt } from "../src/scenes/vince/built/headdrawn";
import vinceTable from "../src/scenes/vince/built/head.json";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const AT: [number, number][] = [[3, 23560], [2, 32268], [1987, 63168], [1, 78200], [5, 82920], [7, 54764], [1988, 58408]];
type Posed = { name: string; step: number };
type Man = { root: THREE.Object3D; head: { root: THREE.Object3D }; drawAt(world: World, tick: number): { now: Posed; drawn: Posed } };

describe("B6466 (2) the seven ticks, Vince", () => {
  beforeAll(async () => { await readTheList(); });
  for (const [seed, T] of AT) {
    it(`seed ${seed}, to tick ${T + 20}`, async () => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const b = await parseGlb(repoPath("public", "assets", "men", "vince-body.rough.glb"));
      const h = await parseGlb(repoPath("public", "assets", "men", "vince-head.rough.glb"));
      const man = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Vince", "rough", h.scene), lines, stepped: false } as never) as unknown as Man;
      seatVince(man as never, config);
      const p = new THREE.Vector3(), q = new THREE.Quaternion();
      const out: string[] = [];
      let atT = -1, drawn = 0;
      for (; !world.game.over && world.tick <= T + 20; night.engine.step(1)) {
        const tick = world.tick;
        const shown = man.drawAt(world, tick);
        drawn++;
        if (tick < T - 20) continue;
        man.root.updateMatrixWorld(true);
        man.head.root.localToWorld(p.fromArray(vinceTable.middleOwn as number[]));
        man.head.root.getWorldQuaternion(q);
        const o = { stepped: false, lines } as never;
        const s = headDrawnAt(world as never, tick, config, o);
        const laid = headLaidAt(world as never, tick, config, o);
        const d = [s.p[0]! - p.x, s.p[1]! - p.y, s.p[2]! - p.z].map((v) => v * 1000);
        const dp = Math.hypot(d[0]!, d[1]!, d[2]!);
        const dot = Math.abs(s.q[0]! * q.x + s.q[1]! * q.y + s.q[2]! * q.z + s.q[3]! * q.w);
        const v = world.men.Vince as unknown as { action: string; actionSince: number; actionUntil: number; variant?: unknown; lineId?: string | null };
        if (tick === T) atT = dp;
        out.push(
          `B6466V seed ${seed} tick ${tick}${tick === T ? " <<<" : ""}: "${v.action}" since ${v.actionSince} until ${v.actionUntil} (tick ${tick - v.actionSince} of it), line ${v.lineId ?? "none"}; body drawn ${shown.drawn.name}:${shown.drawn.step} (now ${shown.now.name}:${shown.now.step}); sum lays ${laid.name}:${laid.step} laugh ${laid.laugh.toFixed(3)}; ` +
            `sum less body mm x ${d[0]!.toFixed(6)} y ${d[1]!.toFixed(6)} z ${d[2]!.toFixed(6)}, apart ${dp.toFixed(6)} mm; q apart ${(2 * Math.acos(Math.min(1, dot))).toFixed(9)} rad`,
        );
      }
      console.log(out.join("\n"));
      console.log(`B6466V seed ${seed}: ${drawn} ticks drawn; at tick ${T} apart ${atT.toFixed(6)} mm`);
      expect(out.length).toBe(41);
    }, 900_000);
  }
});
