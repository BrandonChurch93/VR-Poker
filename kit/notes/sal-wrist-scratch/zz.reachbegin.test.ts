// SCRATCH (not committed): the lead's B3055: the largest one-tick move of each man's two holds when a reach begins.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { registerReach } from "../src/scenes/men/reach";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const SPAN = 9; // ticks of an action read from its first: d 0..8 (two whole steps and the tick after)
interface Act { since: number; action: string; L: number[]; R: number[]; share: (number | null)[] }

const setUp = async (name: "Vince" | "Donnie") => {
  const low = name.toLowerCase();
  const file = (part: string): string => repoPath("public", "assets", "men", `${low}-${part}.rough.glb`);
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const body = await parseGlb(file("body")), head = await parseGlb(file("head"));
  const man: any = name === "Vince"
    ? joinVince({ config, body: body.scene, animations: body.animations, tier: "rough", head: headOf("Vince", "rough", head.scene), lines } as never)
    : joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", "rough", head.scene), lines } as never);
  if (name === "Vince") seatVince(man, config); else seatDonnie(man, config);
  man.stepped = false;
  const reach = name === "Vince" ? reachVince(man, config) : reachDonnie(man, config);
  if (!reach) throw new Error("his reach was not made");
  const unregister = registerReach(reach);
  return { name, man, unregister, left: man.body.holds.L as THREE.Object3D, right: man.body.holds.R as THREE.Object3D, wasL: new THREE.Vector3(), wasR: new THREE.Vector3(), nowL: new THREE.Vector3(), nowR: new THREE.Vector3(), acts: [] as Act[], cur: null as Act | null, wholeMostR: 0, wholeWhereR: "", wholeMostL: 0, wholeWhereL: "" };
};

const read = async (seed: number): Promise<void> => {
  await readTheList();
  const men = [await setUp("Vince"), await setUp("Donnie")];
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  let has = false, ticks = 0;
  while (!world.game.over) {
    night.engine.step(1);
    ticks++;
    for (const m of men) {
      const s = (world.men as any)[m.name];
      const shown = m.man.drawAt(world, world.tick) as { reached?: { share: number } | null };
      const share = shown.reached ? shown.reached.share : null;
      m.left.getWorldPosition(m.nowL);
      m.right.getWorldPosition(m.nowR);
      if (has) {
        const d = world.tick - s.actionSince;
        if (!m.cur || m.cur.since !== s.actionSince) {
          if (m.cur && m.cur.share.some((v) => v !== null)) m.acts.push(m.cur);
          m.cur = { since: s.actionSince, action: s.action, L: [], R: [], share: [] };
        }
        const mmL = m.nowL.distanceTo(m.wasL) * 1000, mmR = m.nowR.distanceTo(m.wasR) * 1000;
        if (d >= 0 && d < SPAN) {
          m.cur.L[d] = mmL;
          m.cur.R[d] = mmR;
          m.cur.share[d] = share;
        }
        // The way's own steps for comparison: the largest one-tick move while a reach is drawn, past its beginning.
        if (share !== null && d >= SPAN) {
          if (mmR > m.wholeMostR) { m.wholeMostR = mmR; m.wholeWhereR = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, share ${share.toFixed(3)}`; }
          if (mmL > m.wholeMostL) { m.wholeMostL = mmL; m.wholeWhereL = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, share ${share.toFixed(3)}`; }
        }
      }
      m.wasL.copy(m.nowL);
      m.wasR.copy(m.nowR);
    }
    has = true;
  }
  for (const m of men) {
    if (m.cur && m.cur.share.some((v) => v !== null)) m.acts.push(m.cur);
    m.unregister();
    const byAction = new Map<string, number>();
    for (const a of m.acts) byAction.set(a.action, (byAction.get(a.action) ?? 0) + 1);
    console.log(`REACH BEGINS ${m.name} seed ${seed}: ${ticks} ticks; actions with a reach drawn in their first ${SPAN} ticks: ${m.acts.length} (${[...byAction].map(([a, n]) => `${a} ${n}`).join(", ")})`);
    for (const side of ["R", "L"] as const) {
      const rows: string[] = [];
      let beginMost = 0, beginWhere = "", beginOver20 = 0, beginOver5 = 0, beginOver1 = 0;
      for (let d = 0; d < SPAN; d++) {
        let n = 0, over20 = 0, over5 = 0, most = 0, where = "";
        for (const a of m.acts) {
          const mm = a[side][d];
          if (mm === undefined) continue;
          n++;
          if (mm > 20) over20++;
          if (mm > 5) over5++;
          if (mm > most) { most = mm; where = `tick ${a.since + d} ("${a.action}" since ${a.since}, share ${a.share[d] === null || a.share[d] === undefined ? "none" : (a.share[d] as number).toFixed(3)})`; }
        }
        rows.push(`d${d}${d % K === 0 ? "*" : ""}: ${n} read, over 20 mm ${over20}, over 5 mm ${over5}, largest ${most.toFixed(2)} mm at ${where}`);
      }
      // A reach's beginning: the action's first tick and the tick after (d 0 and d 1), the larger of the two.
      for (const a of m.acts) {
        const d = (a[side][1] ?? 0) > (a[side][0] ?? 0) ? 1 : 0;
        const mm = a[side][d] ?? 0;
        if (mm > 20) beginOver20++;
        if (mm > 5) beginOver5++;
        if (mm > 1) beginOver1++;
        if (mm > beginMost) { beginMost = mm; beginWhere = `tick ${a.since + d} (d ${d}, "${a.action}" since ${a.since}, share ${a.share[d] === null || a.share[d] === undefined ? "none" : (a.share[d] as number).toFixed(3)})`; }
      }
      console.log(`REACH BEGINS ${m.name} seed ${seed} hold ${side}: of ${m.acts.length} reaches the larger one-tick move of the action's first tick and the tick after is over 20 mm on ${beginOver20}, over 5 mm on ${beginOver5}, over 1 mm on ${beginOver1}; the largest ${beginMost.toFixed(2)} mm at ${beginWhere}`);
      console.log(`REACH BEGINS ${m.name} seed ${seed} hold ${side} by ticks after the action begins (* a whole step of his body): ${rows.join(" | ")}`);
      console.log(`REACH BEGINS ${m.name} seed ${seed} hold ${side}: the largest one-tick move later in a reach (d >= ${SPAN}): ${(side === "R" ? m.wholeMostR : m.wholeMostL).toFixed(2)} mm at ${side === "R" ? m.wholeWhereR : m.wholeWhereL}`);
    }
    m.man.dispose();
  }
};

describe("scratch: a reach's beginning", () => {
  for (const seed of [2, 1987, 3]) it(`seed ${seed}`, async () => { await read(seed); expect(true).toBe(true); }, 900_000);
});
