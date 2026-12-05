// B763 (2): on whole nights, for every raise, call and ante (and push a bet, match the keys) of Vince and Donnie:
// the built right hand's hold, its distance from the table's middle on the tick of every release's mark.
import * as THREE from "three";
import { startNight } from "../../../../../../src/capture/worldtake";
import { config } from "../../../../../../src/core/config";
import type { World } from "../../../../../../src/core/world";
import { headOf } from "../../../../../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
import { marksOf, handPoints } from "../../../../../../src/scenes/sal/puppet/api";
const PUSHES = ["ante", "push a bet", "call", "raise", "match the keys"];
type Man = "Vince" | "Donnie";
const join = async (who: Man) => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const low = who.toLowerCase();
  const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.rough.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `${low}-head.rough.glb`));
  const man: any = who === "Vince" ? joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Vince", "rough", h.scene), lines } as never) : joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", "rough", h.scene), lines } as never);
  (who === "Vince" ? seatVince : seatDonnie)(man, config);
  return man;
};
const men = { Vince: await join("Vince"), Donnie: await join("Donnie") };
const p = new THREE.Vector3();
for (const seed of process.argv.slice(2).map(Number)) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const most: Record<string, { m: number; tick: number; now: string; n: number; over: number; standIn: number }> = {};
  while (!(night.engine.world as World).game.over && (night.engine.world as World).tick < 400000) {
    night.engine.step(1);
    const world = night.engine.world as World;
    for (const who of ["Vince", "Donnie"] as const) {
      const s = world.men[who];
      if (!PUSHES.includes(s.action)) continue;
      for (const m of marksOf(s, who)) {
        if (m.mark !== "release" || m.tick !== world.tick) continue;
        const man = men[who];
        const shown = man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        man.body.holds.R.getWorldPosition(p);
        const d = Math.hypot(p.x, p.z);
        const hp = handPoints(world as never, who).right; const sd = Math.hypot(hp[0], hp[2]);
        const key = `${who} ${s.action}`;
        const r = (most[key] ??= { m: 0, tick: 0, now: "", n: 0, over: 0, standIn: 0 });
        r.n++; if (d >= 0.16) r.over++; r.standIn = Math.max(r.standIn, sd);
        if (d > r.m) { r.m = d; r.tick = world.tick; r.now = `${shown.now.name}@${shown.now.step}${shown.now.from ? " going over" : ""}, variant ${s.variant}, ${s.actionUntil - s.actionSince} ticks long, busy ${s.busyUntil === null ? "-" : s.busyUntil - s.actionSince}`; }
      }
    }
  }
  for (const [key, r] of Object.entries(most)) console.log(`MEASURED seed ${seed} ${key}: ${r.n} releases, ${r.over} with the built hold 0.16 m or more from the middle; largest ${r.m.toFixed(4)} m at tick ${r.tick} (${r.now}); the stand-in's hand at its largest ${r.standIn.toFixed(4)} m`);
}
