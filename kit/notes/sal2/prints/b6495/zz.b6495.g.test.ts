import * as THREE from "three";
import { it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
// B6474 (2), (3), (4), scratch, read only, no src line changed, turns no row. On every tick from keys_lost to the end of "take the keys":
// where the right hold stands (by the bones' own turns) at every entry and exit of updateMatrixWorld / updateWorldMatrix of ONE drawing, with
// the call stacks; from them (2) the hold before the keys' measure and after the put-back, and what stands between; (3) the hold before and
// after the chest's yaw on top and as drawn, and, for the tick before the action and its first tick, every joint's turn on the chain from his
// root to the hold with what each carries of the hold's step alone; (4) his look's fields; and `faceAt` asked again as in zz.b6442.e.
const kept = vi.hoisted(() => ({ on: false, calls: [] as { tick: number; a: Record<string, unknown>; yaw: number }[], real: null as null | ((a: unknown) => { shoulders: { yaw: number } }), worldTick: -1 }));
vi.mock("../src/faces/face", async (orig) => {
  const o = (await orig()) as Record<string, unknown>;
  const real = o.faceAt as (a: unknown) => { shoulders: { yaw: number } };
  kept.real = real;
  return { ...o, faceAt: (a: Record<string, unknown>) => {
    const r = real(a);
    if (kept.on && a.man === "Sal") {
      let w: unknown;
      try { w = structuredClone(a.world); } catch { w = JSON.parse(JSON.stringify(a.world)); }
      kept.calls.push({ tick: kept.worldTick, a: { ...a, world: w, seat: JSON.parse(JSON.stringify(a.seat ?? null)), body: JSON.parse(JSON.stringify(a.body ?? null)) }, yaw: r.shoulders.yaw });
    }
    return r;
  } };
});
const seed = Number(process.env.PL_SEED ?? 14);
const tier = (process.env.PL_TIER ?? "rough") as "rough" | "film";
const FORM = process.env.PL_FORM ?? "trial";
const L_MEASURE = Number(process.env.PL_L_MEASURE ?? 2001), L_BACK = Number(process.env.PL_L_BACK ?? 2005), L_YAW = Number(process.env.PL_L_YAW ?? 2355), L_RISE = Number(process.env.PL_L_RISE ?? 2357);
const deg = (r: number) => ((r * 180) / Math.PI).toFixed(2);
it.skipIf(!builtOnDisk(tier))(`the first tick's step by parts, ${tier}, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) break; }
  const T = `G ${tier} seed ${seed} form ${FORM}`;
  const hold = man.body.holds.R;
  const _l = new THREE.Matrix4();
  const wp = (o: THREE.Object3D) => { const m = new THREE.Matrix4().compose(o.position, o.quaternion, o.scale); for (let p = o.parent; p; p = p.parent) m.premultiply(_l.compose(p.position, p.quaternion, p.scale)); return new THREE.Vector3().setFromMatrixPosition(m); };
  const mm = (n: number) => (n * 1000).toFixed(1);
  const m3 = (n: number) => (n * 1000).toFixed(3);
  const v3 = (v: THREE.Vector3) => `${mm(v.x)},${mm(v.y)},${mm(v.z)}`;
  const proto = THREE.Object3D.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
  const o1 = proto.updateMatrixWorld!, o2 = proto.updateWorldMatrix!;
  let rec: { p: THREE.Vector3; s: string }[] | null = null; let depth = 0;
  const note = () => { if (rec) rec.push({ p: wp(hold), s: new Error().stack ?? "" }); };
  const wrap = (orig: (...a: unknown[]) => unknown) => function (this: unknown, ...a: unknown[]) { if (depth++ === 0) note(); try { return orig.apply(this, a); } finally { if (--depth === 0) note(); } };
  const top = (s: string) => { for (const l of s.split("\n")) { const m = /\/src\/scenes\/(?:sal\/built\/)?(.*?):(\d+):\d+\)?/.exec(l); if (m) return `${m[1]}:${m[2]}`; } return "?"; };
  type Loc = { n: string; p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
  type Row = { tick: number; act: string; since: number; until: number; look: string; lookSince: number; yaw: number; pre: THREE.Vector3 | null; post: THREE.Vector3 | null; drawn: THREE.Vector3; apart: number | null; between: string; anyApart: number | null; callers: string; chain: Loc[]; first: number; n: number };
  const rows: Row[] = [];
  let since = -1, until = -1;
  Error.stackTraceLimit = 30;
  for (let i = 0; i < 600 && !world.game.over; i++) {
    const sal = world.men.Sal! as unknown as Record<string, unknown>;
    if (since < 0 && sal.action === "take the keys") { since = sal.actionSince as number; until = sal.actionUntil as number; }
    if (since >= 0 && world.tick >= until) break;
    proto.updateMatrixWorld = wrap(o1); proto.updateWorldMatrix = wrap(o2);
    rec = []; kept.on = true; kept.worldTick = world.tick; const first = kept.calls.length;
    const shown = man.drawAt(world, world.tick) as unknown as { face: { shoulders: { yaw: number } } | null };
    kept.on = false; const R = rec; rec = null; proto.updateMatrixWorld = o1; proto.updateWorldMatrix = o2;
    man.root.updateMatrixWorld(true);
    const has = (q: number, re: RegExp) => re.test(R[q]!.s);
    const reM = new RegExp(`built/man\\.ts:${L_MEASURE}:`), reS = /built\/serve\.ts:1253:/, reB = new RegExp(`built/man\\.ts:${L_BACK}:`), reY = new RegExp(`built/man\\.ts:${L_YAW}:`), reR = new RegExp(`built/man\\.ts:${L_RISE}:`);
    let iM = -1, iB = -1, iY = -1, iR = -1;
    for (let q = 0; q < R.length; q++) { if (iM < 0 && has(q, reM) && has(q, reS)) iM = q; if (has(q, reB)) iB = q; if (iY < 0 && has(q, reY)) iY = q; if (iR < 0 && has(q, reR)) iR = q; }
    const between = iM > 0 && iB > iM ? [...new Set(R.slice(iM, iB + 1).map((r) => top(r.s)))].join(", ") : "-";
    // B6495 (4) first: the measure by ANY caller: the first event inside measureRestShoulders, and the last event inside it or at the put-back
    let jM = -1, jE = -1; const callers = new Set<string>();
    for (let q = 0; q < R.length; q++) {
      const inM = /measureRestShoulders/.test(R[q]!.s);
      if (inM) { if (jM < 0) jM = q; jE = q; const ls = R[q]!.s.split("\n"); const k = ls.findIndex((l) => l.includes("measureRestShoulders")); const m = ls.slice(k + 1).map((l) => /\/src\/scenes\/(?:sal\/built\/)?(.*?):(\d+):\d+\)?/.exec(l)).find((x) => x); callers.add(m ? `${m[1]}:${m[2]}` : "?"); }
      else if (jM >= 0 && has(q, reB)) jE = q;
    }
    const anyApart = jM > 0 ? R[jE]!.p.distanceTo(R[jM - 1]!.p) : null;
    const chain: Loc[] = [];
    for (let o: THREE.Object3D | null = hold; o; o = o.parent) chain.unshift({ n: o.name || o.type, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
    rows.push({ tick: world.tick, act: String(sal.action), since: sal.actionSince as number, until: (sal.actionUntil as number) ?? -1, look: `lookAt ${JSON.stringify(sal.lookAt)} lookSince ${sal.lookSince} lookUntil ${sal.lookUntil} lookPoint ${JSON.stringify(sal.lookPoint)} from ${JSON.stringify(sal.lookFromPoint)} fromShoulders ${JSON.stringify(sal.lookFromShoulders)}`, lookSince: sal.lookSince as number, yaw: shown.face?.shoulders.yaw ?? NaN,
      pre: iY >= 0 ? R[iY]!.p : null, post: iR >= 0 ? R[iR]!.p : null, drawn: hold.getWorldPosition(new THREE.Vector3()), apart: iM > 0 && iB > iM ? R[iB]!.p.distanceTo(R[iM - 1]!.p) : null, between, anyApart, callers: [...callers].join("+"), chain, first, n: kept.calls.length - first });
    night.engine.step(1);
  }
  off();
  console.log(`${T}: "take the keys" ${since} to ${until}; ticks drawn ${rows[0]?.tick} to ${rows[rows.length - 1]?.tick}; lines read: the measure man.ts:${L_MEASURE}, the put-back man.ts:${L_BACK}, the yaw on top man.ts:${L_YAW}, the rise man.ts:${L_RISE}`);
  // (4) and the stages, tick by tick
  for (let j = 1; j < rows.length; j++) {
    const r = rows[j]!, p = rows[j - 1]!; const age = r.tick - since;
    if (age < -8 || (age > 12 && age % 4 !== 0)) continue;
    const st = (a: THREE.Vector3 | null, b: THREE.Vector3 | null) => (a && b ? mm(a.distanceTo(b)) : "-");
    const yawPart = r.pre && r.post && p.pre && p.post ? mm(r.post.clone().sub(r.pre).sub(p.post.clone().sub(p.pre)).length()) : "-";
    const restPart = r.post && p.post ? mm(r.drawn.clone().sub(r.post).sub(p.drawn.clone().sub(p.post)).length()) : "-";
    console.log(`${T}: tick ${r.tick} age ${age} | action "${r.act}" | ${r.look} | shoulders yaw ${deg(r.yaw)} deg (step ${deg(r.yaw - p.yaw)}) | hold before the yaw on top ${r.pre ? v3(r.pre) : "-"} step ${st(r.pre, p.pre)} | the yaw's own move ${r.pre && r.post ? mm(r.post.distanceTo(r.pre)) : "-"}, its change from the tick before ${yawPart} | after it to the drawing's end, change ${restPart} | drawn ${v3(r.drawn)} step ${mm(r.drawn.distanceTo(p.drawn))}`);
  }
  // (2) the keys' call on every tick of the part
  const part = rows.filter((r) => r.tick >= since && since >= 0);
  const called = part.filter((r) => r.apart !== null);
  const worst = called.reduce((a, r) => (r.apart! > (a?.apart ?? -1) ? r : a), null as Row | null);
  console.log(`${T}: B2 as worded in B6474 (2): ticks of the keys' part drawn ${part.length} (ages 0 to ${part.length - 1}); with the measure called from man.ts:${L_MEASURE} ${called.length}; not called on ages ${part.filter((r) => r.apart === null).map((r) => r.tick - since).join(", ") || "none"}; the hold after the put-back from its place before the call: at the most ${worst ? m3(worst.apart!) : "-"} mm (age ${worst ? worst.tick - since : "-"}); over 0.1 mm on ${called.filter((r) => r.apart! > 1e-4).length} ticks; what stands between the move and the put-back's end, by the stacks' top lines: ${[...new Set(called.flatMap((r) => r.between.split(", ")))].join(", ")}`);
  const anyc = part.filter((r) => r.anyApart !== null);
  const by = new Map<string, { n: number; most: number; age: number; over: number }>();
  for (const r of anyc) { const e = by.get(r.callers) ?? { n: 0, most: -1, age: -1, over: 0 }; e.n++; if (r.anyApart! > e.most) { e.most = r.anyApart!; e.age = r.tick - since; } if (r.anyApart! > 1e-4) e.over++; by.set(r.callers, e); }
  console.log(`${T}: B2 ROW (B6495 (4)): ticks of the keys' part drawn ${part.length}; with the measure (serve.ts measureRestShoulders) called by any caller ${anyc.length}; by caller: ${[...by].map(([k, e]) => `${k} on ${e.n} ticks, the hold after from its place before at the most ${m3(e.most)} mm (age ${e.age}), over 0.1 mm on ${e.over}`).join("; ") || "none"}; ticks over 0.1 mm in all ${anyc.filter((r) => r.anyApart! > 1e-4).length}`);
  const before = rows.filter((r) => r.tick < since && r.apart !== null);
  console.log(`${T}: before the part (keys_lost to the tick before): ticks drawn ${rows.filter((r) => r.tick < since).length}, with the measure called from man.ts:${L_MEASURE} ${before.length}`);
  // (3) joints
  // B6495 (4) second: each whole step (every fourth tick) from 4 before the first tick to 4 after it: the step, the chest alone, the rest
  {
    const fk = (c: Loc[]) => { const m = new THREE.Matrix4(); for (const l of c) m.multiply(_l.compose(l.p, l.q, l.s)); return new THREE.Vector3().setFromMatrixPosition(m); };
    for (let k = -4; k <= 4; k++) {
      const a = rows.find((r) => r.tick === since + 4 * k - 1), b = rows.find((r) => r.tick === since + 4 * k);
      if (!a || !b) { console.log(`${T}: WHOLE STEP age ${4 * k}: not drawn`); continue; }
      const pa = fk(a.chain), pb = fk(b.chain); const j = a.chain.findIndex((l) => l.n === "chest");
      const alone = fk(a.chain.map((l, q) => (q === j ? b.chain[q]! : l))).sub(pa), but = fk(b.chain.map((l, q) => (q === j ? a.chain[q]! : l))).sub(pa);
      const turn = 2 * Math.acos(Math.min(1, Math.abs(a.chain[j]!.q.dot(b.chain[j]!.q))));
      const yawPart = b.pre && b.post && a.pre && a.post ? mm(b.post.clone().sub(b.pre).sub(a.post.clone().sub(a.pre)).length()) : "-";
      const off = [1, 2, 3].map((d) => { const x = rows.find((r) => r.tick === since + 4 * k + d - 1), y = rows.find((r) => r.tick === since + 4 * k + d); return x && y ? mm(y.drawn.distanceTo(x.drawn)) : "-"; }).join(", ");
      console.log(`${T}: WHOLE STEP age ${4 * k} tick ${b.tick} action "${b.act}": the hold's step ${mm(pb.distanceTo(pa))} mm | the chest turns ${deg(turn)} deg and alone carries ${mm(alone.length())} mm | the step without the chest's change ${mm(but.length())} mm | shoulders yaw ${deg(a.yaw)} to ${deg(b.yaw)} deg, the yaw on top's change ${yawPart} mm | the hold before the yaw on top steps ${a.pre && b.pre ? mm(b.pre.distanceTo(a.pre)) : "-"} mm | the three ticks after it step ${off} mm`);
    }
  }
  const A = rows.find((r) => r.tick === since - 1), B = rows.find((r) => r.tick === since);
  if (A && B && A.chain.length === B.chain.length) {
    const fk = (c: Loc[]) => { const m = new THREE.Matrix4(); for (const l of c) m.multiply(_l.compose(l.p, l.q, l.s)); return new THREE.Vector3().setFromMatrixPosition(m); };
    const pa = fk(A.chain), pb = fk(B.chain);
    console.log(`${T}: the chain from the top to the hold, ${A.chain.length} joints: ${A.chain.map((l) => l.n).join(" > ")} | the chain's hold against the drawn: ${m3(pa.distanceTo(A.drawn))} mm (tick before), ${m3(pb.distanceTo(B.drawn))} mm (first tick) | the step ${mm(pb.distanceTo(pa))} mm, by axes ${v3(pb.clone().sub(pa))}`);
    let sum = 0;
    for (let j = 0; j < A.chain.length; j++) {
      const a = A.chain[j]!, b = B.chain[j]!;
      const turn = 2 * Math.acos(Math.min(1, Math.abs(a.q.dot(b.q)))), dp = a.p.distanceTo(b.p);
      const alone = fk(A.chain.map((l, k) => (k === j ? b : l))).sub(pa);
      const cum = fk(A.chain.map((l, k) => (k <= j ? B.chain[k]! : l))).sub(pa);
      const but = fk(B.chain.map((l, k) => (k === j ? a : l))).sub(pa);
      sum += alone.length();
      if (turn > 1e-4 || dp > 1e-5 || alone.length() > 5e-5) console.log(`${T}: joint ${j} ${a.n}: turn ${deg(turn)} deg, moved ${m3(dp)} mm | alone it carries the hold ${mm(alone.length())} mm (${v3(alone)}) | the first tick with this joint alone as before: the step left ${mm(but.length())} mm | from the top down to it: ${mm(cum.length())} mm (${v3(cum)})`);
    }
    console.log(`${T}: joints' alone parts summed as lengths ${mm(sum)} mm against the step ${mm(pb.distanceTo(pa))} mm`);
    const ca = kept.calls.slice(A.first, A.first + A.n).find((c) => Math.abs(c.yaw - A.yaw) < 1e-12) ?? kept.calls[A.first];
    const cb = kept.calls.slice(B.first, B.first + B.n).find((c) => Math.abs(c.yaw - B.yaw) < 1e-12) ?? kept.calls[B.first];
    if (ca && cb && kept.real) {
      const ask = (a: Record<string, unknown>) => kept.real!(a).shoulders.yaw;
      const ya = ask(ca.a), yb = ask(cb.a);
      console.log(`${T}: faceAt was given tick ${ca.a.tick} and ${cb.a.tick}, stepped ${JSON.stringify(ca.a.stepped)} and ${JSON.stringify(cb.a.stepped)}; asked again unstepped (stepped false): ${deg(ask({ ...ca.a, stepped: false }))} and ${deg(ask({ ...cb.a, stepped: false }))} deg, step ${deg(ask({ ...cb.a, stepped: false }) - ask({ ...ca.a, stepped: false }))} deg; the first tick asked unstepped at its tick +1, +2, +3: ${[1, 2, 3].map((d) => deg(ask({ ...cb.a, stepped: false, tick: (cb.a.tick as number) + d }))).join(", ")} deg`);
      console.log(`${T}: faceAt calls in the two drawings ${A.n}, ${B.n}; asked again: tick before ${deg(ya)} deg (as drawn ${deg(A.yaw)}), first tick ${deg(yb)} deg (as drawn ${deg(B.yaw)}); the step ${deg(yb - ya)} deg`);
      for (const k of ["tick", "world", "seat", "body"]) {
        const same = JSON.stringify(ca.a[k]) === JSON.stringify(cb.a[k]);
        console.log(`${T}: input "${k}" ${same ? "the same on both ticks" : `differs: the tick before with the first tick's ${k} alone gives a step of ${deg(ask({ ...ca.a, [k]: cb.a[k] }) - ya)} deg`}`);
      }
    }
  }
}, 300_000);
