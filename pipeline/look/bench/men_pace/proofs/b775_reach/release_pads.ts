// B775 (2)(a): on whole nights, at the tick of every release's mark of every push (ante, push a bet, call, raise,
// match the keys) of Sal, Vince and Donnie: where the pads of the built fingers are (the points carried most by
// each finger's last bone), where the built palm's hold is, and where the stand-in's hand is. Room metres.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { startNight } from "../../../../../../src/capture/worldtake";
import { config } from "../../../../../../src/core/config";
import type { World } from "../../../../../../src/core/world";
import { headOf } from "../../../../../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { seatSal } from "../../../../../../src/scenes/sal/built/man";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
import { marksOf, handPoints } from "../../../../../../src/scenes/sal/puppet/api";
import { TABLE } from "../../../../../../src/scenes/table/layout";
const PUSHES = ["ante", "push a bet", "call", "raise", "match the keys"];
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const out = process.argv[2]!;
const held = new Map<string, unknown>();
const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const sal: any = await joinFromDisk("rough"); seatSal(sal, config);
const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
const vince: any = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never); seatVince(vince, config);
const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
const donnie: any = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never); seatDonnie(donnie, config);
const men: Record<Man, any> = { Sal: sal, Vince: vince, Donnie: donnie };
interface Pad { s: THREE.SkinnedMesh; i: number; finger: string; side: "L" | "R" }
const pads = {} as Record<Man, Pad[]>;
for (const m of MEN) {
  const list: Pad[] = []; const names = new Set<string>();
  men[m].root.traverse((o: THREE.Object3D) => { const s = o as THREE.SkinnedMesh; if (!s.isSkinnedMesh) return; const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight"); const n = s.geometry.getAttribute("position").count; for (let i = 0; i < n; i++) { let best = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k; const bn = s.skeleton.bones[si.getComponent(i, best)]!.name; names.add(bn); const f = /(thumb|index|middle|ring|little|pinky)[_.]?0?3[_.]?(L|R)$/i.exec(bn); if (f) list.push({ s, i, finger: f[1]!.toLowerCase(), side: f[2]!.toUpperCase() as "L" | "R" }); } });
  pads[m] = list;
  console.log(`${m}: ${list.length} pad points (L ${list.filter((p) => p.side === "L").length}, R ${list.filter((p) => p.side === "R").length})${list.length === 0 ? `; bones: ${[...names].join(" ")}` : ""}`);
}
const v = new THREE.Vector3(), p = new THREE.Vector3();
const rows: string[] = ["seed\ttick\tman\taction\tvariant\tmark_of_action\tdrawn\tstand_in_hand_x\ty\tz\tstand_in_from_middle_m\tbuilt_hold_R_x\ty\tz\thold_from_middle_m\tnearest_pad_to_stand_in_hand\tpad_x\ty\tz\tpad_to_stand_in_hand_mm\tpad_nearest_middle\tpad_from_middle_m\tlowest_pad_over_felt_mm"];
const sum: Record<string, { n: number; padHand: number; padHandAt: string; padMid: number; least: number }> = {};
for (const seed of process.argv.slice(3).map(Number)) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  while (!(night.engine.world as World).game.over && (night.engine.world as World).tick < 400000) {
    night.engine.step(1);
    const world = night.engine.world as World;
    for (const who of MEN) {
      const s = world.men[who];
      if (!PUSHES.includes(s.action)) continue;
      const marks = marksOf(s, who).filter((m) => m.mark === "release");
      marks.forEach((m, mi) => {
        if (m.tick !== world.tick) return;
        const man = men[who];
        const shown = man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        const hold = man.body?.holds?.R; if (hold) hold.getWorldPosition(p); else p.set(NaN, NaN, NaN);
        const hp = handPoints(world as never, who).right;
        const hand = new THREE.Vector3(hp[0], hp[1], hp[2]);
        let near = 9e9, nearF = "", nearP = new THREE.Vector3(), mid = 9e9, midF = "", low = 9e9;
        const seen = new Set<THREE.Skeleton>();
        for (const pad of pads[who]) { if (!seen.has(pad.s.skeleton)) { pad.s.skeleton.update(); seen.add(pad.s.skeleton); } pad.s.getVertexPosition(pad.i, v).applyMatrix4(pad.s.matrixWorld); const d = v.distanceTo(hand); if (d < near) { near = d; nearF = `${pad.finger}_${pad.side}`; nearP = v.clone(); } const dm = Math.hypot(v.x, v.z); if (dm < mid) { mid = dm; midF = `${pad.finger}_${pad.side}`; } low = Math.min(low, (v.y - TABLE.feltY) * 1000); }
        const now = shown?.now ? `${shown.now.name}@${shown.now.step}${shown.now.from ? "+going over" : ""}` : (shown?.name ? `${shown.name}@${shown.step}` : JSON.stringify(shown ?? null).slice(0, 60));
        rows.push([seed, world.tick, who, s.action, s.variant, mi + 1, now, hp[0].toFixed(4), hp[1].toFixed(4), hp[2].toFixed(4), Math.hypot(hp[0], hp[2]).toFixed(4), p.x.toFixed(4), p.y.toFixed(4), p.z.toFixed(4), Math.hypot(p.x, p.z).toFixed(4), nearF, nearP.x.toFixed(4), nearP.y.toFixed(4), nearP.z.toFixed(4), (near * 1000).toFixed(1), midF, mid.toFixed(4), low.toFixed(1)].join("\t"));
        const key = `${who} ${s.action}`; const r = (sum[key] ??= { n: 0, padHand: 0, padHandAt: "", padMid: 0, least: 9e9 });
        r.n++; r.least = Math.min(r.least, near * 1000); r.padMid = Math.max(r.padMid, mid);
        if (near * 1000 > r.padHand) { r.padHand = near * 1000; r.padHandAt = `seed ${seed} tick ${world.tick} ${now} ${nearF}`; }
      });
    }
  }
}
writeFileSync(out, rows.join("\n") + "\n");
for (const [key, r] of Object.entries(sum)) console.log(`MEASURED ${key}: ${r.n} releases; the nearest built pad to the stand-in's hand on the mark's tick: least ${r.least.toFixed(1)} mm, most ${r.padHand.toFixed(1)} mm (${r.padHandAt}); the pad nearest the table's middle at its farthest ${r.padMid.toFixed(4)} m`);
