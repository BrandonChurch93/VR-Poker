// SCRATCH, never committed (the lead's B3649): what the cap of 16 on `befores` drops and what Donnie's drawer
// shows for it, and what a longer list costs. Needs the scratch hook in src/scenes/sal/puppet/system.ts:
//   if (list.length >= ((globalThis as any).__zzMost ?? BEFORES_MOST)) break;
// Two nights of the same seed are stepped side by side, one with the cap as it is and one with it lifted; the
// game does not read the list, so the two worlds differ in the lists alone.
import { performance } from "node:perf_hooks";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
import { beforesAfterStart } from "../src/scenes/sal/puppet/system";

const SEED = Number(process.env.SEED ?? 3);
const LIFT = Number(process.env.LIFT ?? 64);
const KEEP = process.env.KEEP ? Number(process.env.KEEP) : undefined;
const LADDER = [1, 8, 16, 24, 32];
const k = config.clock.tickHz / config.clock.puppetStepHz;
const g = globalThis as any;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const donnieOf = async (): Promise<any> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const d = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(d, config);
  return d;
};
const handsOf = (man: any): { R: THREE.Object3D; L: THREE.Object3D } => {
  const f: any = {};
  man.root.traverse((o: any) => { if (o.isBone && o.name === "hand_R") f.R = o; else if (o.isBone && o.name === "hand_L") f.L = o; });
  return f;
};
describe(`befores seed ${SEED}`, () => {
  it("the cap as it is beside the cap lifted", async () => {
    if (process.env.SILENT !== "1") await readTheList();
    const dA = await donnieOf(), dB = await donnieOf(), dC = await donnieOf();
    const ladder = new Map<string, { n: number; ms: number }>();
    let flip = false;
    const hA = handsOf(dA), hB = handsOf(dB);
    g.__zzMost = undefined;
    const A = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    g.__zzMost = LIFT;
    const B = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const wA = A.engine.world as World, wB = B.engine.world as World;
    const pA = { R: new THREE.Vector3(), L: new THREE.Vector3() }, pB = { R: new THREE.Vector3(), L: new THREE.Vector3() };
    const prevA = { R: new THREE.Vector3(), L: new THREE.Vector3() }, prevB = { R: new THREE.Vector3(), L: new THREE.Vector3() };
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
    const longest: Record<string, { n: number; tick: number }> = {}, longestA: Record<string, { n: number; tick: number }> = {}, at16: Record<string, number> = {};
    const byLen = new Map<number, { n: number; ms: number }>();
    let steps = 0, overSteps = 0, differ = 0, hasPrev = false, engA = 0, engB = 0;
    let mostPlace = { mm: 0, say: "" }, mostStep = { mm: 0, say: "" }, mostHead = { rad: 0, say: "" };
    const firstDiff: string[] = [];
    while (!wA.game.over) {
      g.__zzMost = undefined; g.__zzKeep = undefined;
      let t0 = performance.now(); A.engine.step(1); engA += performance.now() - t0;
      g.__zzMost = LIFT; g.__zzKeep = KEEP;
      t0 = performance.now(); B.engine.step(1); engB += performance.now() - t0;
      for (const m of ["Sal", "Vince", "Donnie"] as const) {
        const n = (wB.men as any)[m].befores.length;
        if (!longest[m] || n > longest[m]!.n) longest[m] = { n, tick: wB.tick };
        const nA = (wA.men as any)[m].befores.length;
        if (!longestA[m] || nA > longestA[m]!.n) longestA[m] = { n: nA, tick: wA.tick };
        if (nA >= 16) at16[m] = (at16[m] ?? 0) + 1;
      }
      if (wA.tick % k !== 0) continue;
      steps++;
      const sA = (wA.men as any).Donnie, sB = (wB.men as any).Donnie;
      dA.drawAt(wA, wA.tick);
      t0 = performance.now(); dB.drawAt(wB, wB.tick); const ms = performance.now() - t0;
      const e = byLen.get(sB.befores.length) ?? { n: 0, ms: 0 }; e.n++; e.ms += ms; byLen.set(sB.befores.length, e);
      if (sB.befores.length >= 16) {
        // The same tick drawn by a third Donnie with the list cut to n starts (beforesLong cut to n too, never under its own 43 steps).
        const held = sB.befores.length;
        const group = held >= 32 ? 32 : held >= 24 ? 24 : 16;
        const longKeep = sB.beforesLong.findIndex((b: any) => wB.tick - b.since >= 43 * k) + 1 || sB.beforesLong.length;
        const cutTo = (n: number): World => ({ ...wB, men: { ...wB.men, Donnie: { ...sB, befores: sB.befores.slice(0, n), beforesLong: sB.beforesLong.slice(0, Math.max(n, longKeep)) } } }) as never;
        dC.drawAt(cutTo(held), wB.tick);
        const ns = LADDER.filter((n) => n <= group);
        if (flip) ns.reverse();
        flip = !flip;
        for (const n of ns) {
          const w = cutTo(n);
          const t1 = performance.now(); dC.drawAt(w, wB.tick); const d = performance.now() - t1;
          const key = `${group}:${n}`;
          const e2 = ladder.get(key) ?? { n: 0, ms: 0 }; e2.n++; e2.ms += d; ladder.set(key, e2);
        }
      }
      dA.root.updateMatrixWorld(true); dB.root.updateMatrixWorld(true);
      dA.body.mount.getWorldQuaternion(qA); dB.body.mount.getWorldQuaternion(qB);
      for (const h of ["R", "L"] as const) { hA[h].getWorldPosition(pA[h]); hB[h].getWorldPosition(pB[h]); }
      if (sB.befores.length > sA.befores.length) {
        overSteps++;
        const dR = pA.R.distanceTo(pB.R) * 1000, dL = pA.L.distanceTo(pB.L) * 1000, rad = qA.angleTo(qB);
        const where = `tick ${wA.tick}, "${sA.action}", list ${sA.befores.length} (lifted ${sB.befores.length}; beforesLong ${sA.beforesLong.length} and ${sB.beforesLong.length})`;
        if (dR > 1e-6 || dL > 1e-6 || rad > 1e-9) {
          differ++;
          if (firstDiff.length < 4) firstDiff.push(`${where}: hand_R ${dR.toFixed(2)} mm, hand_L ${dL.toFixed(2)} mm, head ${rad.toFixed(4)} rad`);
          if (Math.max(dR, dL) > mostPlace.mm) mostPlace = { mm: Math.max(dR, dL), say: where };
          if (rad > mostHead.rad) mostHead = { rad, say: where };
        }
        if (hasPrev) for (const h of ["R", "L"] as const) {
          // the step the seat sees with the cap, beside the step with the cap lifted
          const stepA = pA[h].distanceTo(prevA[h]) * 1000, stepB = pB[h].distanceTo(prevB[h]) * 1000;
          if (stepA - stepB > mostStep.mm) mostStep = { mm: stepA - stepB, say: `${where}: hand_${h} steps ${stepA.toFixed(1)} mm with the cap, ${stepB.toFixed(1)} mm with it lifted` };
        }
      }
      for (const h of ["R", "L"] as const) { prevA[h].copy(pA[h]); prevB[h].copy(pB[h]); }
      hasPrev = true;
    }
    g.__zzMost = undefined; g.__zzKeep = undefined;
    const lens = [...byLen.entries()].sort((a, b) => a[0] - b[0]).map(([n, e]) => `${n}: ${(e.ms / e.n).toFixed(3)} (${e.n})`);
    console.log(`BEFORES seed ${SEED} (${process.env.SILENT === "1" ? "the silent night" : "the list read"}): ${wA.tick} ticks, ${steps} drawn steps | longest list with the cap lifted: ${Object.entries(longest).map(([m, v]) => `${m} ${v.n} (first at tick ${v.tick})`).join(", ")} | with the cap as it is: ${Object.entries(longestA).map(([m, v]) => `${m} ${v.n} (first at tick ${v.tick}, at 16 on ${at16[m] ?? 0} ticks)`).join(", ")} | drawn steps on which the cap holds fewer starts than the rule would: ${overSteps}; Donnie drawn elsewhere on ${differ} of them | largest difference of a wrist's place ${mostPlace.mm.toFixed(2)} mm (${mostPlace.say}); of the head's turn ${mostHead.rad.toFixed(4)} rad (${mostHead.say}) | largest step longer with the cap than without: ${mostStep.mm.toFixed(2)} mm (${mostStep.say}) | first: ${firstDiff.join(" ; ")}`);
    console.log(`BEFORES seed ${SEED} Donnie's draw, ms a drawn step by the list's length, cap lifted (steps): ${lens.join(" | ")}`);
    console.log(`BEFORES seed ${SEED} keep ${KEEP ?? "his own"}: the same ticks drawn with the list cut to n, ms a drawn step, by the held list (16 to 23, 24 to 31, 32 on): ${[...ladder.entries()].map(([key, e]) => `held ${key.split(":")[0]}+ cut to ${key.split(":")[1]}: ${(e.ms / e.n).toFixed(3)} (${e.n})`).join(" | ")}`);
    console.log(`BEFORES seed ${SEED} the game's own step: ${(engA / wA.tick * 1000).toFixed(1)} us a tick with the cap, ${(engB / wB.tick * 1000).toFixed(1)} us a tick with it lifted`);
    expect(steps).toBeGreaterThan(0);
  }, 900_000);

  it("the rule's own time and the list's bytes at 16, 24 and 32", () => {
    const out: string[] = [];
    for (const n of [16, 24, 32]) {
      g.__zzMost = n;
      // n starts, each begun 8 puppet steps after the one under it, so the rule keeps every one.
      const starts = Array.from({ length: n }, (_, i) => ({ action: "show his cards", variant: 1, since: 100000 - (i + 1) * 8 * k, line: "A3.07" as string | null, lineSince: 99000 }));
      const T = 100000;
      let kept = 0;
      for (let i = 0; i < 20000; i++) kept = beforesAfterStart(starts, T, k).length; // warm
      const t0 = performance.now();
      const N = 200000;
      for (let i = 0; i < N; i++) kept = beforesAfterStart(starts, T, k).length;
      const ns = ((performance.now() - t0) / N) * 1e6;
      const json = JSON.stringify(starts).length;
      // heap: many copies of the list
      const copies = 20000;
      (global as any).gc?.();
      const h0 = process.memoryUsage().heapUsed;
      const keep: unknown[] = [];
      for (let c = 0; c < copies; c++) keep.push(starts.map((s) => ({ ...s })));
      const h1 = process.memoryUsage().heapUsed;
      out.push(`${n} starts: the rule keeps ${kept}, ${ns.toFixed(0)} ns a start of an action; ${json} bytes as JSON (${(json / n).toFixed(0)} a start); about ${((h1 - h0) / copies).toFixed(0)} bytes of heap a list (${keep.length} copies)`);
    }
    g.__zzMost = undefined;
    console.log(`BEFORES rule: ${out.join(" | ")}`);
  });
});
