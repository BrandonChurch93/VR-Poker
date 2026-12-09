// PROBE (the lead's B5309 (2), Dec 9, 2026): no file of the game is changed. (A) Per drawn step of Vince's and
// Donnie's antes of seed 2: the FILE's wrist (hand_R of a second body posed by the clip's step that is drawn, as
// reach.ts builds `track.hand`), the DRAWN wrist (hand_R of the man as drawn), the wad as the table draws it.
// (B) Over the three nights: ticks of a push on which a vertex of the right hand's fingers lies inside the box of
// a standing stack. Not a rule; removed after the read.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man } from "./men.reach.helpers";

const TIER = "rough" as const;
const SEEDS = [2, 1987, 3];
const PUSH_ACTIONS: ReadonlySet<string> = new Set(["ante", "call", "raise", "push a bet"]);
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const FINGER = /^(thumb|index|middle|ring|little|pinky)_[0-9]_R$/;
const OUT = process.env.F3_OUT ?? "/tmp/gen/wr/follow3/outb.txt";

test("the follow's read", async () => {
  const seated = await seatMen(TIER);
  const file = (man: string): string => repoPath("public", "assets", "men", `${man}-body.${TIER}.glb`);
  const vb = await parseGlb(file("vince"));
  const v2 = joinVince({ config, body: vb.scene, animations: vb.animations, tier: TIER } as never) as unknown as { root: THREE.Object3D; bones: THREE.Object3D[]; clips: Map<string, { steps: number }>; pose(n: string, s: number): void };
  seatVince(v2 as never, config);
  const db = await parseGlb(file("donnie"));
  const d2 = joinDonnie({ config, body: db.scene, animations: db.animations } as never) as unknown as typeof v2;
  seatDonnie(d2 as never, config);
  const second: Record<Man, typeof v2> = { Vince: v2, Donnie: d2 };
  const fileWrist = (who: Man, name: string, step: number): number[] | null => {
    const b = second[who];
    const c = b.clips.get(name);
    if (!c) return null;
    b.pose(name, Math.min(c.steps - 1, Math.max(0, step)));
    b.root.updateMatrixWorld(true);
    const p = new THREE.Vector3().setFromMatrixPosition(b.bones.find((o) => o.name === "hand_R")!.matrixWorld);
    return [p.x, p.y, p.z];
  };
  const v = new THREE.Vector3();
  const pads = {} as Record<Man, { s: THREE.SkinnedMesh; i: number; bone: string; pad: boolean }[]>;
  const wristOf = {} as Record<Man, THREE.Object3D>;
  for (const m of MEN) {
    const list: { s: THREE.SkinnedMesh; i: number; bone: string; pad: boolean }[] = [];
    seated.men[m].root.traverse((o) => {
      const s = o as THREE.SkinnedMesh;
      if (!s.isSkinnedMesh) return;
      const si = s.geometry.getAttribute("skinIndex");
      const sw = s.geometry.getAttribute("skinWeight");
      for (let i = 0; i < si.count; i++) {
        let b = 0;
        for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
        const name = s.skeleton.bones[si.getComponent(i, b)]!.name;
        if (FINGER.test(name)) list.push({ s, i, bone: name, pad: PAD.test(name) });
      }
    });
    pads[m] = list;
    wristOf[m] = seated.men[m].bones.find((o) => o.name === "hand_R")!;
  }
  const STACK = kindOf("stack").size as readonly number[];
  const hx = STACK[0]! / 2, hy = STACK[1]! / 2, hz = STACK[2]! / 2;
  const far = (a: readonly number[], b: readonly number[]) => 1000 * Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
  const flat = (a: readonly number[], b: readonly number[]) => 1000 * Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
  const m1 = (p: readonly number[]) => `[${(p[0]! * 1000).toFixed(1)},${(p[1]! * 1000).toFixed(1)},${(p[2]! * 1000).toFixed(1)}]`;
  const out: string[] = [];
  out.push(`tier ${TIER}; fingers' vertices read: ${MEN.map((m) => `${m} ${pads[m].length} (of them on the last bones ${pads[m].filter((q) => q.pad).length}; bones ${[...new Set(pads[m].map((q) => q.bone))].sort().join(" ")})`).join("; ")}; a stack's box ${STACK.map((x) => (x * 1000).toFixed(1)).join(" x ")} mm about its middle.`);
  const qi = new THREE.Quaternion();
  for (const seed of SEEDS) {
    forgetNoSteps();
    seated.enter();
    const read = await readTheList();
    const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
    const world = (): World => night.engine.world as World;
    const sliceWas: Record<Man, unknown> = { Vince: null, Donnie: null };
    const drawnWas: Record<Man, boolean> = { Vince: false, Donnie: false };
    type Row = { tick: number; action: string; since: number; now: string; drawn: string; dname: string; dstep: number; share: number | null; wrist: number[]; wads: Record<string, { p: number[]; wp: number[]; part: string; touch: number; letGo: number; alone: boolean }> };
    const rows: Record<Man, Row[]> = { Vince: [], Donnie: [] };
    const count: Record<Man, { ticks: number; steps: Set<number>; inTicks: number; inSteps: Set<number>; padTicks: number; padSteps: Set<number>; mostVerts: number; deepFlatM: number; deepAt: string; first: string[]; byPhase: Map<string, Set<number>>; byFinger: Map<string, Set<number>>; byOwner: Map<string, Set<number>>; worst: { deep: number; inside: number; line: string }[] }> = {} as never;
    for (const m of MEN) count[m] = { ticks: 0, steps: new Set(), inTicks: 0, inSteps: new Set(), padTicks: 0, padSteps: new Set(), mostVerts: 0, deepFlatM: 0, deepAt: "", first: [], byPhase: new Map(), byFinger: new Map(), byOwner: new Map(), worst: [] };
    for (let n = 0; n < 400000 && !world().game.over; n++) {
      night.engine.step(1);
      const w = world();
      for (const who of MEN) {
        const sliceBefore = sliceWas[who];
        const sl = (w.men as unknown as Record<string, { action: string; variant: number; actionSince: number }>)[who]!;
        sliceWas[who] = structuredClone(sl);
        const mine = w.things.list.filter((t: Thing) => t && t.kind === "stack" && t.data && t.data.mvSeat === who && stepsOnMove(w.things.list, t) !== null);
        if (!PUSH_ACTIONS.has(String(sl.action)) && mine.length === 0) { drawnWas[who] = false; continue; }
        const man = seated.men[who];
        if (!drawnWas[who] && sliceBefore) man.drawAt({ ...w, tick: w.tick - 1, men: { ...w.men, [who]: sliceBefore } } as World, w.tick - 1);
        drawnWas[who] = true;
        const shown = man.drawAt(w, w.tick) as unknown as { now: { name: string; step: number; as: string }; drawn?: { name: string; step: number }; reached?: { share: number } | null };
        man.root.updateMatrixWorld(true);
        wristOf[who].getWorldPosition(v);
        const wrist = [v.x, v.y, v.z];
        // (B) v2: push actions alone; his own stacks on a hand's move are not counted (the hand is at them to take them).
        if (!PUSH_ACTIONS.has(String(sl.action))) continue;
        const c = count[who];
        const step = Math.floor(w.tick / 4);
        c.ticks++; c.steps.add(step);
        const mineIds = new Set(mine.map((t) => t.id));
        const touch = mine.length ? Math.min(...mine.map((t) => stepsOnMove(w.things.list, t)!.steps.touch)) : Infinity;
        const letGo = mine.length ? Math.max(...mine.map((t) => stepsOnMove(w.things.list, t)!.steps.letGo)) : -Infinity;
        const phase = mine.length === 0 ? "no stack of his on a move" : w.tick < touch ? "before the first touch" : w.tick <= letGo ? "touch to the last let go" : "after the last let go";
        const standing: { t: Thing; p: readonly number[]; q: readonly number[] }[] = [];
        for (const t of w.things.list) {
          if (!t || t.kind !== "stack" || t.heldBy !== null || mineIds.has(t.id)) continue;
          const d = drawnOnMove(w, t, w.tick);
          if (d === null) standing.push({ t, p: t.p, q: t.q });
          else if (d.part === "stands" && !d.hidden) standing.push({ t, p: d.p, q: d.q });
        }
        const seen = new Set<THREE.Skeleton>();
        let inside = 0, deep = 0, deepWhat = "";
        const bonesIn = new Map<string, number>();
        const hit = new Map<string, number>();
        for (const q of pads[who]) {
          if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
          q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
          const px = v.x, py = v.y, pz = v.z;
          for (const st of standing) {
            if (Math.abs(py - st.p[1]!) > 0.08 || Math.hypot(px - st.p[0]!, pz - st.p[2]!) > 0.08) continue;
            qi.set(st.q[0]!, st.q[1]!, st.q[2]!, st.q[3]!).invert();
            v.set(px - st.p[0]!, py - st.p[1]!, pz - st.p[2]!).applyQuaternion(qi);
            if (Math.abs(v.x) < hx && Math.abs(v.y) < hy && Math.abs(v.z) < hz) {
              inside++;
              bonesIn.set(q.bone, (bonesIn.get(q.bone) ?? 0) + 1);
              hit.set(st.t.id, (hit.get(st.t.id) ?? 0) + 1);
              const dflat = Math.min(hx - Math.abs(v.x), hz - Math.abs(v.z));
              if (dflat > deep) { deep = dflat; deepWhat = `${q.bone} in ${st.t.id} at ${m1(st.p)}`; }
            }
          }
        }
        if (inside > 0) {
          c.inTicks++; c.inSteps.add(step);
          c.mostVerts = Math.max(c.mostVerts, inside);
          const key = `${sl.action}.${sl.variant} | ${phase}`;
          if (!c.byPhase.has(key)) c.byPhase.set(key, new Set());
          c.byPhase.get(key)!.add(step);
          for (const b of bonesIn.keys()) { const f = b.replace(/_[0-9]_R$/, ""); if (!c.byFinger.has(f)) c.byFinger.set(f, new Set()); c.byFinger.get(f)!.add(step); }
          for (const id of hit.keys()) { const o = id.split(".")[1] ?? "?"; const k2 = o === who ? "his own" : `${o}'s`; if (!c.byOwner.has(k2)) c.byOwner.set(k2, new Set()); c.byOwner.get(k2)!.add(step); }
          const line = `seed ${seed} tick ${w.tick} ${sl.action}.${sl.variant} since ${sl.actionSince}, ${shown.now.name} step ${shown.now.step}, ${phase}: ${inside} vertices in (${[...bonesIn].map(([k, n]) => `${k} ${n}`).join(", ")}); stacks ${[...hit].map(([k, n]) => `${k} ${n}`).join(", ")}; deepest flat ${(deep * 1000).toFixed(1)} mm, ${deepWhat}`;
          if (w.tick % 4 === 0) { c.worst.push({ deep, inside, line }); c.worst.sort((x, y) => y.deep - x.deep || y.inside - x.inside); if (c.worst.length > 8) c.worst.length = 8; }
          if (deep > c.deepFlatM) { c.deepFlatM = deep; c.deepAt = line; }
          if (seed === 2 && sl.action === "ante" && w.tick % 4 === 0) c.first.push(line);
        }
        continue;
        // (A) the antes of seed 2.
        if (seed === 2 && (sl.action === "ante" || rows[who].length > 0) && rows[who].length < 400) {
          const wads: Row["wads"] = {};
          for (const t of mine) {
            const on = stepsOnMove(w.things.list, t)!;
            const d = drawnOnMove(w, t, w.tick);
            wads[t.id] = { p: d ? [...d.p] : [...t.p], wp: [...t.p], part: d ? String(d.part) : "world", touch: on.steps.touch, letGo: on.steps.letGo, alone: Boolean((on as { alone?: boolean }).alone) };
          }
          const dn = shown.drawn ?? shown.now;
          rows[who].push({ tick: w.tick, action: `${sl.action}.${sl.variant}`, since: sl.actionSince, now: `${shown.now.name} ${shown.now.step} ${shown.now.as}`, drawn: `${dn.name} ${dn.step}`, dname: dn.name, dstep: dn.step, share: shown.reached ? shown.reached.share : null, wrist, wads });
        }
      }
    }
    out.push(`\n==== night.first seed ${seed}: ended on tick ${world().tick}; ${read.timed} ====`);
    for (const who of MEN) {
      const c = count[who];
      out.push(`(B) ${who}, seed ${seed}: ticks of a push action of his (ante, call, raise, push a bet) ${c.ticks}, drawn steps ${c.steps.size}; with a vertex of his right hand's fingers inside the box of a standing stack that is not his own on that move: ${c.inTicks} ticks on ${c.inSteps.size} drawn steps; most vertices in on a tick ${c.mostVerts}; deepest flat ${(c.deepFlatM * 1000).toFixed(1)} mm`);
      out.push(`    drawn steps by action and part: ${[...c.byPhase].map(([k, n]) => `${k}: ${n.size}`).join("; ") || "none"}`);
      out.push(`    drawn steps by finger: ${[...c.byFinger].map(([k, n]) => `${k} ${n.size}`).join(", ") || "none"}; by whose stack: ${[...c.byOwner].map(([k, n]) => `${k} ${n.size}`).join(", ") || "none"}`);
      for (const x of c.worst) out.push(`    worst: ${x.line}`);
      for (const f of c.first) out.push(`    ante: ${f}`);
    }
    if (seed === -1) {
      for (const who of MEN) {
        const all = rows[who];
        const since = all.find((r) => r.action.startsWith("ante"))?.since ?? -1;
        const ids = [...new Set(all.flatMap((r) => Object.keys(r.wads)))];
        out.push(`\n(A) ${who}, his ante since tick ${since} (seed 2): each drawn step (the tick that is a whole multiple of 4), places in world mm; ways are from the drawn step before; wads on a hand's move: ${ids.map((id) => { const x = all.find((r) => r.wads[id])!.wads[id]!; return `${id} touch ${x.touch} let go ${x.letGo}${x.alone ? " alone" : ""}`; }).join("; ")}`);
        out.push(` tick | action | performance's step | clip's step drawn | FILE's wrist: place, way | DRAWN wrist: place, way | drawn less file mm | reach's share | wad as the table draws it: place, way, part | drawn wrist to wad flat mm`);
        let fw0: number[] | null = null, dw0: number[] | null = null; const wad0: Record<string, number[]> = {};
        let sumF = 0, sumD = 0;
        for (const r of all) {
          if (r.tick % 4 !== 0 || r.since !== since && !r.action.startsWith("ante") && r.tick > since + 200) continue;
          if (r.tick % 4 !== 0) continue;
          const fw = fileWrist(who, r.dname, r.dstep);
          const fway = fw && fw0 ? far(fw, fw0) : NaN, dway = dw0 ? far(r.wrist, dw0) : NaN;
          const id = ids.find((i) => r.wads[i]);
          const wd = id ? r.wads[id]! : null;
          const wway = wd && id && wad0[id] ? far(wd.p, wad0[id]!) : NaN;
          const lg = wd ? wd.letGo : Infinity;
          if (r.tick > lg && Number.isFinite(fway)) { sumF += fway; sumD += dway; }
          out.push(` ${r.tick} | ${r.action} | ${r.now} | ${r.drawn} | ${fw ? m1(fw) : "-"} ${Number.isFinite(fway) ? fway.toFixed(2) : "-"} | ${m1(r.wrist)} ${Number.isFinite(dway) ? dway.toFixed(2) : "-"} | ${fw ? far(r.wrist, fw).toFixed(2) : "-"} | ${r.share === null ? "-" : r.share.toFixed(3)} | ${wd ? `${id} ${m1(wd.p)} ${Number.isFinite(wway) ? wway.toFixed(2) : "-"} ${wd.part}${r.tick === wd.touch ? " <- TOUCH" : ""}${r.tick === wd.letGo ? " <- LET GO" : ""}` : "none on a move"} | ${wd ? flat(r.wrist, wd.p).toFixed(1) : "-"}`);
          fw0 = fw; dw0 = r.wrist; if (wd && id) wad0[id] = wd.p;
        }
        out.push(` sums over the drawn steps after the let go's tick: the FILE's wrist ${sumF.toFixed(2)} mm, the DRAWN wrist ${sumD.toFixed(2)} mm`);
      }
    }
    writeFileSync(OUT, out.join("\n") + "\n");
    seated.leave();
  }
  expect(out.length).toBeGreaterThan(3);
}, 3_600_000);
