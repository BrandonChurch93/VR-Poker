import * as THREE from "three";
import { it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
// B6637 (4), scratch, read only: no src line changed, turns no row, changes no number the man draws by. The stepped man, drawn on every tick from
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
    if (since >= 0 && world.tick > since + 24) break;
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
  for (let k = 0; k <= 6; k++) {
    const a = at(since + 4 * k - 1), b = at(since + 4 * k); if (!a || !b) { console.log(`${T}: WHOLE STEP age ${4 * k}: not drawn`); continue; }
    const pa = fk(a.chain), pb = fk(b.chain); const j = a.chain.findIndex((l) => l.n === "spine_1");
    const alone = fk(a.chain.map((l, q) => (q === j ? b.chain[q]! : l))).sub(pa), but = fk(b.chain.map((l, q) => (q === j ? a.chain[q]! : l))).sub(pa);
    const sp = 2 * Math.acos(Math.min(1, Math.abs(a.chain[j]!.q.dot(b.chain[j]!.q)))) * D;
    const P = b.plan?.plan ?? null; const c = b.plan;
    const d = P && c ? Math.hypot(P.target[0]! - c.sh[0]!, P.target[1]! - c.sh[1]!, P.target[2]! - c.sh[2]!) : NaN;
    const need = P && c ? (P.target[2]! <= c.sh[2]! ? 0 : Math.max(0, Math.min(1, (d + 0.055 - (c.reach - 0.14)) / 0.14)) * 25) : NaN;
    const offPlace = P ? b.holdAt.distanceTo(new THREE.Vector3(P.target[0], P.target[1], P.target[2])) : NaN;
    const others = b.chain.map((l, q) => ({ n: l.n, t: 2 * Math.acos(Math.min(1, Math.abs(a.chain[q]!.q.dot(l.q)))) * D, al: fk(a.chain.map((x, y) => (y === q ? l : x))).sub(pa).length() })).filter((x) => x.t > 0.05 && x.n !== "spine_1").map((x) => `${x.n} ${f2(x.t)} deg ${mm(x.al)} mm`).join("; ");
    console.log(`${T}: WHOLE STEP age ${4 * k} tick ${b.tick}: the plan ${P ? `${P.phase}, lean ${f2(P.leanRad * D)} deg, arm weight ${P.armWeight.toFixed(3)}, the place ${mm(d)} mm from the rest shoulder, the lean's need by keys.ts line 116 ${f2(need)} deg` : c ? "null" : "not asked"} | spine_1 turns ${f2(sp)} deg | the trunk under the neck pitches ${f2(pitchOf(a.qT, b.qT))} deg (from the tick before the part ${f2(pitchOf(base.qT, b.qT))}) | the head's fall ${f2(fall(b.qH))} deg (step ${f2(pitchOf(a.qH, b.qH))}), the face's own pitch ${f2(b.fp * D)} deg | the head bone moves ${mm(b.headAt.distanceTo(a.headAt))} mm | the hold's step ${mm(pb.distanceTo(pa))} mm; spine_1 alone carries ${mm(alone.length())} mm; the step with spine_1 as before ${mm(but.length())} mm | the hold stands ${mm(offPlace)} mm from the plan's place | other joints: ${others}`);
  }
}, 300_000);
