// VINCE'S BODY DOES NOT MOVE BETWEEN ITS WHOLE STEPS, HIS FACE DRAWN SMOOTH (the lead's B2864, Dec 7, 2026: "B1298
// (4) eased the mouth, lids, brows and laugh between the 15 Hz steps; it was not to move the body between its steps.
// ... the body's reads of the face (the shoulders' turn and the breath on the chest, and any other term of the face
// the body takes) are taken at the body's whole step whether the face is stepped or smooth; the face's own shapes
// stay eased. ... Then Vince and Donnie by the same row (their index.ts took the same line in e8f72fa8e)"; B2877
// (4): "those four files and no others. The two rows first, each seen failing. ... One commit per man").
//
// What it reads: night.first seed 2 as the engine alone plays it (autoplay) with the list read, Vince joined from
// the rough files of public/assets/men with his built head and his lines, seated, his reach registered as on the
// page, drawn alone by his scene's own `drawAt` on EVERY TICK with his face drawn smooth (`stepped` false, what
// src/scenes/vince/built/index.ts hands him on the page since e8f72fa8e). On each tick: his left hold and his
// right hold (body.holds.L, body.holds.R) in the room, against the tick before. An off-step tick: one that is not
// a whole number of puppet steps from the start of his action (src/scenes/men/lookhold.ts, `sinceBodyStep`).
// THE BAR, the lead's, said here and not tuned toward: on every off-step tick each hold goes no further than
// 0.01 mm from the tick before. The same row as tests/scene.sal.body-wholestep's first.
// NOT what it reads: his head's turn (it stays read at the tick, B2877 (3)), his eyes and his face's shapes (they
// are eased); Sal and Donnie; the table.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { World } from "/home/user/workspace/VR-Poker/src/core/world";
import { headOf } from "/home/user/workspace/VR-Poker/src/faces/head";
import { sinceBodyStep } from "/home/user/workspace/VR-Poker/src/scenes/men/lookhold";
import { registerReach } from "/home/user/workspace/VR-Poker/src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "/home/user/workspace/VR-Poker/src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "/home/user/workspace/VR-Poker/src/scenes/vince/built/man";
import { readTheList } from "/home/user/workspace/VR-Poker/src/sound/testing/listread";

/** The furthest a hold may go in one tick between two steps of his body, mm (the lead's B2864). */
const HOLD_MOST_MM = 0.01;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEED = 2;

describe("Vince's body between its whole steps, his face drawn smooth (B2864)", () => {
  it(
    `night.first seed ${SEED}: on every off-step tick his left hold and his right hold go no further than ${HOLD_MOST_MM} mm`,
    async () => {
      await readTheList();
      const file = (part: string): string => repoPath("public", "assets", "men", `vince-${part}.rough.glb`);
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const body = await parseGlb(file("body")), head = await parseGlb(file("head"));
      const man = joinVince({ config, body: body.scene, animations: body.animations, tier: "rough", head: headOf("Vince", "rough", head.scene), lines } as never);
      seatVince(man, config);
      man.stepped = false;
      const reach = reachVince(man, config);
      const unregister = reach ? registerReach(reach) : null;
      const holds = [
        { side: "left", node: man.body.holds.L as THREE.Object3D },
        { side: "right", node: man.body.holds.R as THREE.Object3D },
      ];
      const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const was = holds.map(() => new THREE.Vector3());
      const at = new THREE.Vector3();
      const read = holds.map(() => ({ over: 0, over5: 0, mid: 0, most: 0, where: "", first: [] as string[] }));
      let has = false;
      let prevS = "{}";
      let prevReached = "";
      let ticks = 0;
      let off = 0;
      while (!world.game.over) {
        night.engine.step(1);
        ticks++;
        const s = world.men.Vince;
        const offStep = sinceBodyStep(world.tick, s.actionSince, K) > 0;
        if (offStep) off++;
        const shown = man.drawAt(world, world.tick) as unknown as { reached?: unknown; now: { name: string; step: number }; drawn: { name: string; step: number }; face?: { shoulders: { yaw: number } } };
        const nowS = JSON.stringify(s);
        const reachedS = JSON.stringify(shown.reached ?? null).slice(0, 260);
        let overNow = false;
        for (let i = 0; i < holds.length; i++) {
          holds[i]!.node.getWorldPosition(at);
          if (has && offStep) {
            const mm = at.distanceTo(was[i]!) * 1000;
            const r = read[i]!;
            const where = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, line ${s.lineId ?? "none"}`;
            if (mm > HOLD_MOST_MM) {
              overNow = true;
              r.over++;
              if (mm > 5) r.over5++;
              else if (mm >= 1) r.mid++;
              if (r.first.length < 8) r.first.push(`${mm.toFixed(2)} mm at ${where}`);
            }
            if (mm > r.most) {
              r.most = mm;
              r.where = where;
            }
          }
          was[i]!.copy(at);
        }
        if (overNow) {
          const a = JSON.parse(prevS) as Record<string, unknown>, b = JSON.parse(nowS) as Record<string, unknown>;
          const ch = Object.keys(b).filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key])).map((key) => `${key}: ${JSON.stringify(a[key])} -> ${JSON.stringify(b[key])}`.slice(0, 120));
          console.log(`ZZ Vince tick ${world.tick} gone ${sinceBodyStep(world.tick, s.actionSince, K)} now ${shown.now.name}#${shown.now.step} drawn ${shown.drawn.name}#${shown.drawn.step}; changed: ${ch.join(" | ") || "nothing"}; reached was ${prevReached} now ${reachedS}`);
        }
        prevS = nowS;
        prevReached = reachedS;
        has = true;
      }
      unregister?.();
      man.dispose();
      for (let i = 0; i < holds.length; i++) {
        const r = read[i]!;
        console.log(
          `BODY WHOLESTEP Vince seed ${SEED}, his ${holds[i]!.side} hold: ${ticks} ticks read, ${off} off-step; over ${HOLD_MOST_MM} mm on ${r.over} of them (over 5 mm ${r.over5}, 1 to 5 mm ${r.mid}); the largest ${r.most.toFixed(2)} mm at ${r.where}${r.first.length ? `; the first: ${r.first.join("; ")}` : ""}`,
        );
      }
      expect(off, "off-step ticks read").toBeGreaterThan(40_000);
      for (let i = 0; i < holds.length; i++) {
        const r = read[i]!;
        expect(r.over, `his ${holds[i]!.side} hold: off-step ticks over ${HOLD_MOST_MM} mm; the first: ${r.first.join("; ")}`).toBe(0);
      }
    },
    300_000,
  );
});
