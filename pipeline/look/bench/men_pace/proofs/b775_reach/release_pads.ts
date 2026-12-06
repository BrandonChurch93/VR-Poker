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
import { pathAt } from "../../../../../../src/scenes/table/cards";
import { drawnOnMove } from "../../../../../../src/scenes/table/onmove";
import { hasGiver } from "../../../../../../src/scenes/table/handsteps";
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
const rows: string[] = ["seed\ttick\tman\taction\tvariant\tmark_of_action\tdrawn\tstand_in_hand_x\ty\tz\tstand_in_from_middle_m\tbuilt_hold_R_x\ty\tz\thold_from_middle_m\tnearest_pad_to_stand_in_hand\tpad_x\ty\tz\tpad_to_stand_in_hand_mm\tpad_nearest_middle\tpad_from_middle_m\tlowest_pad_over_felt_mm\tstacks_of_this_action\tfirst_tick_least_minus_mark\tfirst_tick_most_minus_mark\tnearest_stack\tstack_x\ty\tz\tpad_to_stack_mm\tpad\tpad_to_stack_flat_mm\tfrom_x\ty\tz\tpad_to_where_it_lay_mm\tstack_gone_from_where_it_lay_mm\tdrawn_by"];
const sum2: Record<string, any> = {};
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
        const list = world.things.list;
        const mine = list.filter((t: any) => t && t.data && t.data.mvSeat === who && t.kind !== "card" && Number(t.data.mvFirst) >= s.actionSince - 2);
        let stackCols: (string | number)[] = [0, "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""];
        if (mine.length > 0) {
          const firsts = mine.map((t: any) => Number(t.data.mvFirst) - world.tick);
          let bd = 9e9, bt: any = null, bp = [0, 0, 0], bf = "", bflat = 0, by = "";
          const padPts = pads[who].filter((q) => q.side === "R").map((q) => ({ f: q.finger, v: q.s.getVertexPosition(q.i, new THREE.Vector3()).applyMatrix4(q.s.matrixWorld) }));
          for (const t of mine as any[]) {
            const dr = drawnOnMove(world as never, t, world.tick);
            const at = dr ? dr.p : t.data.path ? pathAt(list as never, t, world.tick).p : t.p;
            for (const q of padPts) { const d = Math.hypot(q.v.x - at[0], q.v.y - at[1], q.v.z - at[2]); if (d < bd) { bd = d; bt = t; bp = at as number[]; bf = q.f; bflat = Math.hypot(q.v.x - at[0], q.v.z - at[2]); by = dr ? `hand steps (${dr.part})` : t.data.path ? "the world's way" : "at rest"; } }
          }
          const fr = [Number(bt.data.mvFx), Number(bt.data.mvFy), Number(bt.data.mvFz)];
          let lay = 9e9; for (const q of padPts) lay = Math.min(lay, Math.hypot(q.v.x - fr[0], q.v.y - fr[1], q.v.z - fr[2]));
          stackCols = [mine.length, Math.min(...firsts), Math.max(...firsts), bt.id, bp[0].toFixed(4), bp[1].toFixed(4), bp[2].toFixed(4), (bd * 1000).toFixed(1), bf + "_R", (bflat * 1000).toFixed(1), fr[0].toFixed(4), fr[1].toFixed(4), fr[2].toFixed(4), (lay * 1000).toFixed(1), (Math.hypot(bp[0] - fr[0], bp[1] - fr[1], bp[2] - fr[2]) * 1000).toFixed(1), by + (hasGiver(who) ? "" : "; no giver")];
          const k2 = `${who} ${s.action}`; const r2 = (sum2[k2] ??= { n: 0, least: 9e9, most: 0, mostAt: "", layLeast: 9e9, layMost: 0, goneMost: 0, firstLeast: 9e9, firstMost: -9e9, none: 0 });
          r2.n++; r2.least = Math.min(r2.least, bd * 1000); if (bd * 1000 > r2.most) { r2.most = bd * 1000; r2.mostAt = `seed ${seed} tick ${world.tick}`; }
          r2.layLeast = Math.min(r2.layLeast, lay * 1000); r2.layMost = Math.max(r2.layMost, lay * 1000); r2.goneMost = Math.max(r2.goneMost, Number(stackCols[14])); r2.firstLeast = Math.min(r2.firstLeast, ...firsts); r2.firstMost = Math.max(r2.firstMost, ...firsts);
        } else { const k2 = `${who} ${s.action}`; const r2 = (sum2[k2] ??= { n: 0, least: 9e9, most: 0, mostAt: "", layLeast: 9e9, layMost: 0, goneMost: 0, firstLeast: 9e9, firstMost: -9e9, none: 0 }); r2.none++; }
        const now = shown?.now ? `${shown.now.name}@${shown.now.step}${shown.now.from ? "+going over" : ""}` : (shown?.name ? `${shown.name}@${shown.step}` : JSON.stringify(shown ?? null).slice(0, 60));
        rows.push([seed, world.tick, who, s.action, s.variant, mi + 1, now, hp[0].toFixed(4), hp[1].toFixed(4), hp[2].toFixed(4), Math.hypot(hp[0], hp[2]).toFixed(4), p.x.toFixed(4), p.y.toFixed(4), p.z.toFixed(4), Math.hypot(p.x, p.z).toFixed(4), nearF, nearP.x.toFixed(4), nearP.y.toFixed(4), nearP.z.toFixed(4), (near * 1000).toFixed(1), midF, mid.toFixed(4), low.toFixed(1), ...stackCols].join("\t"));
        const key = `${who} ${s.action}`; const r = (sum[key] ??= { n: 0, padHand: 0, padHandAt: "", padMid: 0, least: 9e9 });
        r.n++; r.least = Math.min(r.least, near * 1000); r.padMid = Math.max(r.padMid, mid);
        if (near * 1000 > r.padHand) { r.padHand = near * 1000; r.padHandAt = `seed ${seed} tick ${world.tick} ${now} ${nearF}`; }
      });
    }
  }
}
writeFileSync(out, rows.join("\n") + "\n");
for (const [key, r] of Object.entries(sum)) console.log(`MEASURED ${key}: ${r.n} releases; the nearest built pad to the stand-in's hand on the mark's tick: least ${r.least.toFixed(1)} mm, most ${r.padHand.toFixed(1)} mm (${r.padHandAt}); the pad nearest the table's middle at its farthest ${r.padMid.toFixed(4)} m`);
for (const [key, r] of Object.entries(sum2)) console.log(`MEASURED STACKS ${key}: ${r.n} releases with stacks stamped for this action (${r.none} with none); the nearest right pad to the nearest such stack as the world/the table has it on the mark's tick: ${r.least.toFixed(1)} to ${r.most.toFixed(1)} mm (${r.mostAt}); to where that stack lay before its way: ${r.layLeast.toFixed(1)} to ${r.layMost.toFixed(1)} mm; that stack has gone at most ${r.goneMost.toFixed(1)} mm from where it lay; the stacks' first ticks are ${r.firstLeast} to ${r.firstMost} ticks from the mark`);
