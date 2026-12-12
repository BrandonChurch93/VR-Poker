import * as THREE from "three";
import { it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
// B6647 (3), scratch, read only (zz.b6637.l carried on to the part's end, age +88, with the sums): no src line changed, turns no row, changes no number the man draws by. The stepped man, drawn on every tick from
// keys_lost to 24 ticks into "take the keys". keysPlanAt (./keys.ts) is wrapped so that what it was given and what it gave are kept, and its
// answer is passed on as it is. Per whole step: the plan's lean and arm weight, the place's distance from the rest shoulder, the trunk's pitch,
// the head's fall, the face's own pitch, the hold's step, what spine_1 (the one joint applyLean turns) alone carries of it, the hold's distance
// from the plan's place, and the head bone's step in mm.
const kept = vi.hoisted(() => ({ calls: [] as { tick: number; sh: number[]; rest: number[]; reach: number; plan: null | { target: number[]; armWeight: number; leanRad: number; phase: string } }[] }));
vi.mock("../src/scenes/sal/built/keys", async (orig) => {
  const o = (await orig()) as Record<string, unknown>;
  const real = o.keysPlanAt as (...a: unknown[]) => null | { target: number[]; armWeight: number; leanRad: number; phase: string };
  return { ...o, keysPlanAt: (...a: unknown[]) => { const r = real(...a); kept.calls.push({ tick: a[1] as number, sh: [...(a[2] as { R: number[] }).R], rest: [...(a[3] as number[])], reach: a[4] as number, plan: r ? { target: [...r.target], armWeight: r.armWeight, leanRad: r.leanRad, phase: r.phase } : null }); return r; } };
});
const seed = Number(process.env.PL_SEED ?? 14);
const tier = "rough" as const;
const D = 180 / Math.PI; const f2 = (n: number) => n.toFixed(2); const mm = (n: number) => (n * 1000).toFixed(1);
it.skipIf(!builtOnDisk(tier))(`the keys' lean by whole steps, ${tier}, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk(tier, { stepped: true });
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) break; }
  const T = `K ${tier} seed ${seed}`;
  const body = man.body as unknown as { root: THREE.Object3D; neck: THREE.Object3D; head: THREE.Object3D; holds: { R: THREE.Object3D } };
  const hold = body.holds.R;
  type Loc = { n: string; p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
  type Row = { tick: number; chain: Loc[]; qH: THREE.Quaternion; qT: THREE.Quaternion; headAt: THREE.Vector3; holdAt: THREE.Vector3; fp: number; plan: (typeof kept.calls)[number] | null };
  const rows: Row[] = []; let since = -1;
  const inMan = (o: THREE.Object3D) => body.root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(o.getWorldQuaternion(new THREE.Quaternion()));
  for (let i = 0; i < 700 && !world.game.over; i++) {
    const sal = world.men.Sal! as unknown as Record<string, unknown>;
    if (since < 0 && sal.action === "take the keys") since = sal.actionSince as number;
    if (since >= 0 && world.tick > since + 88) break;
    const first = kept.calls.length;
    const shown = man.drawAt(world, world.tick) as unknown as { face: { head: { pitch: number } } | null };
    man.root.updateMatrixWorld(true);
    const chain: Loc[] = []; for (let o: THREE.Object3D | null = hold; o; o = o.parent) chain.unshift({ n: o.name || o.type, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
    rows.push({ tick: world.tick, chain, qH: inMan(body.head), qT: inMan(body.neck.parent!), headAt: body.head.getWorldPosition(new THREE.Vector3()), holdAt: hold.getWorldPosition(new THREE.Vector3()), fp: shown.face ? shown.face.head.pitch : NaN, plan: kept.calls.length > first ? kept.calls[kept.calls.length - 1]! : null });
    night.engine.step(1);
  }
  off();
  const _l = new THREE.Matrix4();
  const fk = (c: Loc[]) => { const m = new THREE.Matrix4(); for (const l of c) m.multiply(_l.compose(l.p, l.q, l.s)); return new THREE.Vector3().setFromMatrixPosition(m); };
  const pitchOf = (a: THREE.Quaternion, b: THREE.Quaternion) => { const r = b.clone().multiply(a.clone().invert()); if (r.w < 0) r.set(-r.x, -r.y, -r.z, -r.w); const s = Math.hypot(r.x, r.y, r.z); return s < 1e-12 ? 0 : r.x * ((2 * Math.atan2(s, r.w)) / s) * D; };
  const fall = (q: THREE.Quaternion) => -Math.asin(Math.max(-1, Math.min(1, new THREE.Vector3(0, 0, 1).applyQuaternion(q).y))) * D;
  const at = (tk: number) => rows.find((r) => r.tick === tk);
  const base = at(since - 1)!;
  console.log(`${T}: "take the keys" since ${since}; rows ${rows[0]?.tick} to ${rows[rows.length - 1]?.tick}; keysPlanAt calls kept ${kept.calls.length}; palm's reach ${mm(rows.find((r) => r.plan)?.plan?.reach ?? NaN)} mm; the chain ${base.chain.map((l) => l.n).join(">")}`);
  const N = 22; const fallStep: number[] = [], leanV: number[] = [], trunkStep: number[] = [], chestTurn: number[] = [], holdStep: number[] = [], falls: number[] = [], lifts: number[] = [], offs: number[] = [], ages: number[] = [];
  for (let k = 0; k <= N; k++) {
    const a = at(since + 4 * k - 1), b = at(since + 4 * k); if (!a || !b) { console.log(`${T}: S age ${4 * k}: not drawn`); continue; }
    const pa = fk(a.chain), pb = fk(b.chain); const j = a.chain.findIndex((l) => l.n === "spine_1"), jc = a.chain.findIndex((l) => l.n === "chest");
    const turnOf = (q: number) => 2 * Math.acos(Math.min(1, Math.abs(a.chain[q]!.q.dot(b.chain[q]!.q)))) * D;
    const P = b.plan?.plan ?? null; const c = b.plan;
    const d = P && c ? Math.hypot(P.target[0]! - c.sh[0]!, P.target[1]! - c.sh[1]!, P.target[2]! - c.sh[2]!) : NaN;
    const offPlace = P ? b.holdAt.distanceTo(new THREE.Vector3(P.target[0], P.target[1], P.target[2])) : NaN;
    const lean = P ? P.leanRad * D : 0;
    ages.push(4 * k); leanV.push(lean); fallStep.push(pitchOf(a.qH, b.qH)); trunkStep.push(pitchOf(a.qT, b.qT)); chestTurn.push(turnOf(jc)); holdStep.push(pb.distanceTo(pa)); falls.push(fall(b.qH)); lifts.push(b.fp * D); offs.push(offPlace);
    console.log(`${T}: S age ${4 * k} tick ${b.tick}: lean ${f2(lean)} deg${P ? `, arm weight ${P.armWeight.toFixed(3)}` : c ? ", plan null" : ", plan not asked"} | spine_1 turns ${f2(turnOf(j))} | the chest turns ${f2(turnOf(jc))} | the trunk under the neck pitches ${f2(pitchOf(a.qT, b.qT))} (from before the part ${f2(pitchOf(base.qT, b.qT))}) | the head's fall ${f2(fall(b.qH))} (step ${f2(pitchOf(a.qH, b.qH))}), the face's pitch ${f2(b.fp * D)} | the head bone moves ${mm(b.headAt.distanceTo(a.headAt))} mm | the hold's step ${mm(pb.distanceTo(pa))} mm | the hold from the plan's place ${mm(offPlace)} mm | the place from the rest shoulder ${mm(d)} mm`);
  }
  const big = (v: number[]) => { let q = 0; for (let i = 1; i < v.length; i++) if (Math.abs(v[i]!) > Math.abs(v[q]!)) q = i; return `${f2(v[q]!)} at age ${ages[q]}`; };
  const leanSteps = leanV.map((v, i) => (i ? v - leanV[i - 1]! : v)); const top = falls.indexOf(Math.max(...falls)); const low = lifts.indexOf(Math.min(...lifts));
  const atAge = (v: number[], g: number) => { const i = ages.indexOf(g); return i < 0 ? NaN : v[i]!; };
  console.log(`${T}: SUM the lean's largest step ${big(leanSteps)} deg; the lean at +28 ${f2(atAge(leanV, 28))}, at +40 ${f2(atAge(leanV, 40))}, at +56 ${f2(atAge(leanV, 56))}, its most ${f2(Math.max(...leanV))} deg`);
  console.log(`${T}: SUM the head's fall: the most ${f2(falls[top]!)} deg at age ${ages[top]}; over 30.0 by ${f2(Math.max(0, falls[top]! - 30))} deg; its largest step ${big(fallStep)} deg; the face's least pitch (the most lift) ${f2(lifts[low]!)} deg at age ${ages[low]}`);
  console.log(`${T}: SUM the trunk under the neck: largest pitch step ${big(trunkStep)} deg; the chest's largest turn in a step ${big(chestTurn)} deg; the chest's turn at ages 0, +4, +8: ${f2(atAge(chestTurn, 0))}, ${f2(atAge(chestTurn, 4))}, ${f2(atAge(chestTurn, 8))} deg`);
  console.log(`${T}: SUM the hold: its step at ages 0, +4, +8: ${mm(atAge(holdStep, 0) / 1000)}, ${mm(atAge(holdStep, 4) / 1000)}, ${mm(atAge(holdStep, 8) / 1000)} mm; its largest step ${big(holdStep.map((x) => x * 1000))} mm; from the plan's place at the touch (+28) ${mm(atAge(offs, 28))} mm, at +32 ${mm(atAge(offs, 32))}, at +40 ${mm(atAge(offs, 40))}, at +52 ${mm(atAge(offs, 52))}, at the let-go (+56) ${mm(atAge(offs, 56))} mm`);
}, 300_000);
