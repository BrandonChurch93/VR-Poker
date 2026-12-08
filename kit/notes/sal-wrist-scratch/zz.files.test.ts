import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
const keyAt = (times: ArrayLike<number>, time: number): number => { let lo = 0, hi = times.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (times[mid]! <= time) lo = mid; else hi = mid - 1; } return lo; };
describe("files", () => {
  it("t", async () => {
    const man = await joinFromDisk("rough"); seatSal(man, config);
    const hz: number = clockNumbers(config).tickHz / (clockNumbers(config).tickHz / config.clock.puppetStepHz);
    const rest = man.bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
    const hands = { R: man.root.getObjectByName("hand_R")!, L: man.root.getObjectByName("hand_L")! };
    const poseFile = (name: string, step: number): void => {
      man.bones.forEach((o, i) => { o.position.copy(rest[i]!.p); o.quaternion.copy(rest[i]!.q); o.scale.copy(rest[i]!.s); });
      const clip = man.clips.get(name)!;
      const lo = Math.min(Math.floor(step), clip.steps - 1), frac = step - lo;
      const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3();
      const t0 = (lo + 0.25) / hz, t1 = (lo + 1.25) / hz;
      for (const t of clip.tracks) {
        const a0 = keyAt(t.times, t0), a1 = frac > 1e-6 && lo < clip.steps - 1 ? keyAt(t.times, t1) : a0;
        if (t.to === "quaternion") { q0.fromArray(t.values as number[], a0 * 4); q1.fromArray(t.values as number[], a1 * 4); t.node.quaternion.copy(q0).slerp(q1, frac); }
        else { v0.fromArray(t.values as number[], a0 * 3); v1.fromArray(t.values as number[], a1 * 3); t.node[t.to].copy(v0).lerp(v1, frac); }
      }
      man.root.updateMatrixWorld(true);
    };
    const SPREAD = Number(process.env.SPREAD ?? 0), CAP = Number(process.env.SPREAD_CAP ?? 60) / 1000;
    const buildWarp = (n: number, sample: (step: number, r: THREE.Vector3, l: THREE.Vector3) => void, spread: number, capM: number): { w: Float32Array; cap: number } => {
      const w = new Float32Array(n);
      for (let i = 0; i < n; i++) w[i] = i;
      if (spread <= 0 || n < 3) return { w, cap: capM };
      const K = 4, m = (n - 1) * K + 1;
      const Sf = new Float64Array(m);
      const pr = new THREE.Vector3(), pl = new THREE.Vector3(), cr = new THREE.Vector3(), cl = new THREE.Vector3();
      for (let f = 0; f < m; f++) {
        sample(f / K, cr, cl);
        if (f > 0) Sf[f] = Sf[f - 1]! + Math.max(cr.distanceTo(pr), cl.distanceTo(pl));
        pr.copy(cr);
        pl.copy(cl);
      }
      const at = (j: number): number => Sf[Math.min(Math.max(j, 0), n - 1) * K]!;
      const end = Sf[m - 1]!;
      const low = (j: number): number => (j >= n - 1 ? end : at(j - spread));
      const high = (j: number): number => (j >= n - 1 ? end : at(j + spread));
      const feasible = (cap: number): boolean => {
        let lo = 0, hi = 0;
        for (let j = 1; j < n; j++) {
          lo = Math.max(low(j), lo);
          hi = Math.min(high(j), hi + cap);
          if (lo > hi + 1e-9) return false;
        }
        return true;
      };
      let cap = capM;
      if (!feasible(cap)) {
        let a = capM, b = capM;
        for (let j = 1; j < n; j++) b = Math.max(b, at(j) - at(j - 1));
        for (let it = 0; it < 30; it++) {
          const mid = (a + b) / 2;
          if (feasible(mid)) b = mid;
          else a = mid;
        }
        cap = b;
      }
      const need = new Float64Array(n);
      need[n - 1] = end;
      for (let j = n - 2; j >= 0; j--) need[j] = Math.max(low(j), need[j + 1]! - cap);
      let v = 0;
      for (let j = 1; j < n; j++) {
        const l = Math.max(need[j]!, v);
        const h = Math.min(high(j), v + cap);
        v = l > h ? l : Math.min(Math.max(at(j), l), h);
        if (Math.abs(v - at(j)) < 1e-7) continue;
        let f = 0;
        while (f < m - 1 && Sf[f + 1]! <= v + 1e-9) f++;
        let fa = f;
        while (fa > 0 && Sf[fa - 1]! >= v - 1e-9) fa--;
        if (Sf[f]! >= v - 1e-9) w[j] = Math.min(Math.max(j, fa / K), f / K);
        else w[j] = f >= m - 1 ? n - 1 : (f + (v - Sf[f]!) / (Sf[f + 1]! - Sf[f]!)) / K;
      }
      return { w, cap };
    };
    const caps = new Map<string, number>();
    const warp = (name: string): Float32Array => {
      const out = buildWarp(man.clips.get(name)!.steps, (st, r, l) => { poseFile(name, st); hands.R.getWorldPosition(r); hands.L.getWorldPosition(l); }, SPREAD, CAP);
      caps.set(name, out.cap * 1000);
      return out.w;
    };
    const rows: { name: string; steps: number; R: number; Rs: number; L: number; Ls: number; over: number; overSteps: string[] }[] = [];
    const cur = { R: new THREE.Vector3(), L: new THREE.Vector3() }, prev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
    const detail = (process.env.DETAIL ?? "sal.action.deal.1:30:38").split(":");
    for (const name of [...man.names].sort()) {
      const clip = man.clips.get(name); if (!clip) continue;
      const row = { name, steps: clip.steps, R: 0, Rs: -1, L: 0, Ls: -1, over: 0, overSteps: [] as string[] };
      const w = warp(name);
      for (let st = 0; st < clip.steps; st++) {
        poseFile(name, w[st]!);
        for (const h of ["R", "L"] as const) {
          hands[h].getWorldPosition(cur[h]);
          if (st > 0) {
            const mm = cur[h].distanceTo(prev[h]) * 1000;
            if (mm > row[h]) { row[h] = mm; row[`${h}s`] = st; }
            if (mm > 60) { row.over++; row.overSteps.push(`${h}@${st} ${mm.toFixed(1)}`); }
          }
        }
        if (name === detail[0] && st >= Number(detail[1]) && st <= Number(detail[2])) console.log(`DETAIL ${name} step ${st} (file's place ${w[st]!.toFixed(2)}): R (${cur.R.x.toFixed(3)}, ${cur.R.y.toFixed(3)}, ${cur.R.z.toFixed(3)}) moved ${(cur.R.distanceTo(prev.R) * 1000).toFixed(1)} mm | L (${cur.L.x.toFixed(3)}, ${cur.L.y.toFixed(3)}, ${cur.L.z.toFixed(3)}) moved ${(cur.L.distanceTo(prev.L) * 1000).toFixed(1)} mm`);
        prev.R.copy(cur.R); prev.L.copy(cur.L);
      }
      if (name === detail[0]) { const head = man.root.getObjectByName("head") ?? man.root.getObjectByName("Head"); const hp = new THREE.Vector3(); for (const st of [33, 34]) { poseFile(name, st); head?.getWorldPosition(hp); hands.R.getWorldPosition(cur.R); console.log(`HEAD ${name} file step ${st}: head bone (${hp.x.toFixed(3)}, ${hp.y.toFixed(3)}, ${hp.z.toFixed(3)}), right wrist to it ${(hp.distanceTo(cur.R) * 1000).toFixed(0)} mm; names like head or cigar: ${man.bones.map((o) => o.name).filter((x) => /head|cigar|jaw|neck/i.test(x)).join(",")}`); } }
      (row as { cap?: number }).cap = caps.get(name);
      rows.push(row);
    }
    rows.sort((a, b) => Math.max(b.R, b.L) - Math.max(a.R, a.L));
    const lines = rows.map((r) => `FILE ${r.name} | steps ${r.steps} | R ${r.R.toFixed(1)} mm into step ${r.Rs} | L ${r.L.toFixed(1)} mm into step ${r.Ls} | moves over 60 mm ${r.over} | cap ${((r as { cap?: number }).cap ?? 0).toFixed(1)} | ${r.overSteps.join(", ")}`);
    console.log(lines.join("\n"));
    console.log(`TOTAL performances ${rows.length}, with a move over 60 mm ${rows.filter((r) => r.over > 0).length}, moves over 60 mm ${rows.reduce((n, r) => n + r.over, 0)}, over 60.5 mm ${rows.reduce((n, r) => n + r.overSteps.filter((x) => Number(x.split(" ")[1]) > 60.5).length, 0)}, largest ${Math.max(...rows.map((r) => Math.max(r.R, r.L))).toFixed(1)} mm, puppetStepHz ${hz}`);
    writeFileSync(`/tmp/files_table${SPREAD > 0 ? `_spread${SPREAD}` : ""}.txt`, lines.join("\n") + "\n");
    man.dispose();
  }, 300_000);
});
