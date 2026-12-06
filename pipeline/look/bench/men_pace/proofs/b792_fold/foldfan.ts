// B792 (2): at every fold of Vince's and Donnie's on whole nights: which performance is drawn for which variant,
// whether the fan is said down (fanDownAt, src/scenes/men/holds.ts) on any tick of it, from which step, and how
// far the left hold goes from where it is at rest.
import * as THREE from "three";
import { startNight } from "../../../../../../src/capture/worldtake";
import { config } from "../../../../../../src/core/config";
import type { World } from "../../../../../../src/core/world";
import { headOf } from "../../../../../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
import { fanDownAt } from "../../../../../../src/scenes/men/holds";
const held = new Map<string, unknown>();
const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
const vince: any = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never); seatVince(vince, config);
const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
const donnie: any = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never); seatDonnie(donnie, config);
const men: Record<string, any> = { Vince: vince, Donnie: donnie };
const rest: Record<string, THREE.Vector3> = {};
for (const [n, m] of Object.entries(men)) { const r = [...m.clips.keys()].find((k: string) => /idle-at-the-table\.1$/.test(k))!; m.pose(r, 0); m.root.updateMatrixWorld(true); rest[n] = m.body.holds.L.getWorldPosition(new THREE.Vector3()); }
const sum: Record<string, { n: number; down: number; firstDown: Set<number>; far: number; clips: Set<string>; steps: Set<number>; as: Set<string> }> = {};
const p = new THREE.Vector3();
for (const seed of process.argv.slice(2).map(Number)) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const open: Record<string, { since: number; down: number | null; far: number; clip: string; variant: number; as: string } | null> = { Vince: null, Donnie: null };
  const close = (who: string) => { const o = open[who]; if (!o) return; const key = `${who} fold variant ${o.variant}`; const r = (sum[key] ??= { n: 0, down: 0, firstDown: new Set(), far: 0, clips: new Set(), steps: new Set(), as: new Set() }); r.n++; if (o.down !== null) { r.down++; r.firstDown.add(o.down); } r.far = Math.max(r.far, o.far); r.clips.add(o.clip); r.steps.add(men[who].clips.get(o.clip)?.steps ?? -1); r.as.add(o.as); open[who] = null; };
  while (!(night.engine.world as World).game.over && (night.engine.world as World).tick < 400000) {
    night.engine.step(1);
    const world = night.engine.world as World;
    for (const who of ["Vince", "Donnie"] as const) {
      const s = world.men[who];
      const o = open[who];
      if (o && (s.action !== "fold" || s.actionSince !== o.since)) close(who);
      if (s.action !== "fold") continue;
      const m = men[who];
      const shown = m.drawAt(world, world.tick);
      const now = shown.now;
      m.root.updateMatrixWorld(true);
      m.body.holds.L.getWorldPosition(p);
      const cur = (open[who] ??= { since: s.actionSince, down: null, far: 0, clip: now.name, variant: s.variant, as: now.as });
      cur.far = Math.max(cur.far, p.distanceTo(rest[who]!) * 1000);
      if (cur.down === null && fanDownAt(who, now, m.clips)) cur.down = now.step;
      cur.as = now.as; cur.clip = now.name;
    }
  }
  close("Vince"); close("Donnie");
}
for (const [k, r] of Object.entries(sum).sort()) console.log(`MEASURED ${k}: ${r.n} folds; drawn ${[...r.clips].join(" ")} (${[...r.steps].join("/")} steps, ${[...r.as].join("/")}); the fan said down on ${r.down} of ${r.n}${r.down ? `, first at step ${[...r.firstDown].sort((a, b) => a - b).join(", ")}` : ""}; the left hold goes at most ${r.far.toFixed(1)} mm from its rest place`);
