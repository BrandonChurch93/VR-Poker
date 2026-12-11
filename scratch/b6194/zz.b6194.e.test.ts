// B6194 (4), scratch read for row (h)'s paper; no pose changed, no row turned: THE ELBOW'S SIDE through the keys' part.
// At every whole step: the elbow's turn about the line from shoulder to wrist (0 = straight under it) in the clip's pose
// (before the arm's rig), after the rig, after keysHandOver, and as drawn; and two elbows ON PAPER (points only).
// Three printing hooks in man.ts are laid in the working tree alone (man.hooks.py). Env PL_SEED, PL_TIER. Printed only.
import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.PL_SEED ?? 3);
const tier = (process.env.PL_TIER ?? "rough") as "rough" | "film";
const P = (v: THREE.Vector3) => `${(v.x * 1000).toFixed(1)},${(v.y * 1000).toFixed(1)},${(v.z * 1000).toFixed(1)}`;
it.skipIf(!builtOnDisk(tier))(`elbow side, ${tier}, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  const get = (n: string) => man.root.getObjectByName(n)!;
  const upper = get("upper_arm_R"), fore = get("forearm_R"), hand = get("hand_R");
  type V = THREE.Vector3;
  const T = `E ${tier} seed ${seed}`;
  const V3 = () => new THREE.Vector3();
  const f1 = (m: number) => (m * 1000).toFixed(1);
  const sm = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const at = (o: THREE.Object3D) => o.getWorldPosition(V3());
  type St = { S: V; E: V; W: V };
  const frame = (S: V, W: V) => { const ax = V3().subVectors(W, S).normalize(); const dn = V3().set(0, -1, 0); const e1 = dn.addScaledVector(ax, -dn.dot(ax)).normalize(); const e2 = V3().crossVectors(ax, e1); return { ax, e1, e2 }; };
  const turnOf = (x: St) => { const { ax, e1, e2 } = frame(x.S, x.W); const r = V3().subVectors(x.E, x.S); const o = r.clone().addScaledVector(ax, -r.dot(ax)); return { deg: (Math.atan2(o.dot(e2), o.dot(e1)) * 180) / Math.PI, off: o.length(), foot: r.dot(ax) }; };
  const placed = (x: St, deg: number) => { const { ax, e1, e2 } = frame(x.S, x.W); const t = turnOf(x), p = (deg * Math.PI) / 180; return x.S.clone().addScaledVector(ax, t.foot).addScaledVector(e1, t.off * Math.cos(p)).addScaledVector(e2, t.off * Math.sin(p)); };
  const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
  let stage: Record<string, St> = {};
  (globalThis as { __b6194?: (w: string) => void }).__b6194 = (w) => { stage[w] = { S: at(upper), E: at(fore), W: at(hand) }; };
  let since = -1, until = -1;
  console.log(`${T}: keys_lost ${lost}; felt ${f1(TABLE.feltY)} mm; the table's edge ${f1(TABLE.radius)} mm; the rail's clearance of serve.ts 1349: ${f1(TABLE.feltY + TABLE.railRise + 0.016)} mm`);
  let prev: { age: number; E: V; EL: V; EC: V } | null = null, lastE: V | null = null, bigTick = 0, bigAge = -1;
  const sums = { drawn: [] as string[], lerp: [] as string[], clip: [] as string[] };
  let underDrawn = 0, underLerp = 0, underClip = 0;
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") { since = sal.actionSince; until = sal.actionUntil; }
    stage = {};
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    if (since >= 0) {
      const age = world.tick - since;
      const D: St = { S: at(upper), E: at(fore), W: at(hand) };
      if (lastE && age >= 1 && age <= 84) { const d = D.E.distanceTo(lastE); if (d > bigTick) { bigTick = d; bigAge = age; } }
      lastE = D.E.clone();
      if (age % 4 === 0 && age >= 0) {
        const kw = age > 0 && age < 84 ? Math.min(sm(age / 10), sm((84 - age) / 10)) : 0;
        const td = turnOf(D);
        const c = stage["clip"] ?? D, r = stage["rig"], o = stage["over"];
        const tc = turnOf(c);
        // ON PAPER 1: the drawn shoulder, wrist and bend; the elbow's turn between the clip's and the drawn by the plan's weight.
        const EL = placed(D, tc.deg + kw * wrap(td.deg - tc.deg));
        // ON PAPER 2: the same with the clip's own turn whole.
        const EC = placed(D, tc.deg);
        const inEdge = (p: V) => Math.hypot(p.x, p.z) < TABLE.radius;
        const lowIn = (p: V) => inEdge(p) && p.y < TABLE.feltY;
        if (age <= 84) { if (lowIn(D.E)) underDrawn++; if (lowIn(EL)) underLerp++; if (lowIn(EC)) underClip++; }
        const st = prev ? `${f1(D.E.distanceTo(prev.E))}` : "-", sl = prev ? `${f1(EL.distanceTo(prev.EL))}` : "-", sc = prev ? `${f1(EC.distanceTo(prev.EC))}` : "-";
        if (prev && age <= 84) { if (D.E.distanceTo(prev.E) > 0.06) sums.drawn.push(`${prev.age} to ${age}: ${st}`); if (EL.distanceTo(prev.EL) > 0.06) sums.lerp.push(`${prev.age} to ${age}: ${sl}`); if (EC.distanceTo(prev.EC) > 0.06) sums.clip.push(`${prev.age} to ${age}: ${sc}`); }
        const hr = (p: V) => `${f1(p.y - TABLE.feltY)} over the felt, ${f1(Math.hypot(p.x, p.z))} from the middle`;
        console.log(`${T}: age ${age} "${sal.action}" weight ${kw.toFixed(3)} | the elbow's turn, deg: clip ${tc.deg.toFixed(0)}, rig ${r ? turnOf(r).deg.toFixed(0) : "none"}, over ${o ? turnOf(o).deg.toFixed(0) : "none"}, drawn ${td.deg.toFixed(0)} | drawn elbow ${(D.E.x * 1000).toFixed(1)},${(D.E.y * 1000).toFixed(1)},${(D.E.z * 1000).toFixed(1)}: step ${st}, ${hr(D.E)} | the clip's elbow ${hr(c.E)} | PAPER 1 (turn by the weight) step ${sl}, ${hr(EL)} | PAPER 2 (the clip's turn) step ${sc}, ${hr(EC)}`);
        prev = { age, E: D.E.clone(), EL, EC };
      }
      if (age >= 92) break;
    }
    night.engine.step(1);
  }
  console.log(`${T}: (e0) the drawn elbow's largest step in ONE TICK, ages 1 to 84: ${f1(bigTick)} mm at age ${bigAge}; the action as the world named it: ${since} to ${until}`);
  console.log(`${T}: (e1) DRAWN, whole steps over 60 mm to age 84: ${sums.drawn.length}: ${sums.drawn.join("; ")}; whole steps with the elbow under the felt inside the table's edge: ${underDrawn}`);
  console.log(`${T}: (e2) PAPER 1, the turn by the weight: over 60 mm: ${sums.lerp.length}: ${sums.lerp.join("; ")}; under the felt inside the edge: ${underLerp}`);
  console.log(`${T}: (e3) PAPER 2, the clip's turn whole: over 60 mm: ${sums.clip.length}: ${sums.clip.join("; ")}; under the felt inside the edge: ${underClip}`);
  off();
}, 300_000);
