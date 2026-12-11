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
it.skipIf(!builtOnDisk(tier))(`elbow end rule, ${tier}, seed ${seed}`, async () => {
  // B6194 (4) / row (h), scratch read: THE END'S RULE laid by this test's own hook (man.ts carries the three printing
  // hooks of man.hooks.py alone; keys.ts is not touched): after the rig and before keysHandOver, for a whole-step age over
  // 52 the arm is turned about the line from shoulder to wrist so the elbow's turn is the clip's + (the rig's - the
  // clip's) x (1 - (age - 52) / 32). Env PL_SEED, PL_TIER, PL_RULE (0: hooks record alone). Printed only; no row.
  const RULE = process.env.PL_RULE === "1";
  // PL_RULE=2 (B6211 (4)), THE OTHER FORM: the same aim, laid AFTER keysHandOver, the hand held as it stands to the room; the guard is not run again.
  const RULE2 = process.env.PL_RULE === "2";
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) break; }
  const get = (n: string) => man.root.getObjectByName(n)!;
  const upper = get("upper_arm_R"), fore = get("forearm_R"), hand = get("hand_R"), kI = get("index_1_R"), kL = get("little_1_R");
  const armNames = new Set(["upper_arm_R", "forearm_R"]);
  const skins: { mesh: THREE.SkinnedMesh; points: number[] }[] = [];
  man.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
    if (!si || !sw) return;
    const points: number[] = [];
    for (let i = 0; i < si.count; i++) { let w = 0; for (let k = 0; k < 4; k++) { const b = m.skeleton.bones[si.getComponent(i, k)]; if (b && armNames.has(b.name)) w += sw.getComponent(i, k); } if (w > 0.5) points.push(i); }
    if (points.length) skins.push({ mesh: m, points });
  });
  type V = THREE.Vector3;
  const T = `R ${tier} seed ${seed} rule ${RULE ? 1 : RULE2 ? 2 : 0}`;
  const V3 = () => new THREE.Vector3();
  const at = (o: THREE.Object3D) => o.getWorldPosition(V3());
  type St = { S: V; E: V; W: V };
  const frame = (S: V, W: V) => { const ax = V3().subVectors(W, S).normalize(); const dn = V3().set(0, -1, 0); const e1 = dn.addScaledVector(ax, -dn.dot(ax)).normalize(); const e2 = V3().crossVectors(ax, e1); return { ax, e1, e2 }; };
  const turnOf = (x: St) => { const { ax, e1, e2 } = frame(x.S, x.W); const r = V3().subVectors(x.E, x.S); const o = r.clone().addScaledVector(ax, -r.dot(ax)); return (Math.atan2(o.dot(e2), o.dot(e1)) * 180) / Math.PI; };
  const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
  const now = (): St => ({ S: at(upper), E: at(fore), W: at(hand) });
  let since = -1, stepAge = -1;
  let stage: Record<string, number> = {};
  const qW = new THREE.Quaternion(), qP = new THREE.Quaternion(), dq = new THREE.Quaternion();
  (globalThis as { __b6194?: (w: string) => void }).__b6194 = (w) => {
    const x = now();
    stage[w] = turnOf(x);
    if (w === "over" && RULE2 && stepAge > 52 && stepAge < 84 && stage["clip"] !== undefined && stage["rig"] !== undefined) {
      const aim2 = stage["clip"]! + wrap(stage["rig"]! - stage["clip"]!) * (1 - (stepAge - 52) / 32);
      const hW = hand.getWorldQuaternion(new THREE.Quaternion());
      dq.setFromAxisAngle(frame(x.S, x.W).ax, (wrap(aim2 - stage["over"]!) * Math.PI) / 180);
      upper.getWorldQuaternion(qW); qW.premultiply(dq); upper.parent!.getWorldQuaternion(qP);
      upper.quaternion.copy(qP.invert()).multiply(qW); upper.updateMatrixWorld(true);
      hand.parent!.getWorldQuaternion(qP); hand.quaternion.copy(qP.invert()).multiply(hW); hand.updateMatrixWorld(true);
      stage["aim"] = aim2; stage["laid"] = turnOf(now());
      return;
    }
    if (w !== "rig" || !RULE || stepAge <= 52 || stepAge >= 84 || stage["clip"] === undefined) return;
    const k = 1 - (stepAge - 52) / 32;
    const aim = stage["clip"]! + wrap(stage["rig"]! - stage["clip"]!) * k;
    dq.setFromAxisAngle(frame(x.S, x.W).ax, (wrap(aim - stage["rig"]!) * Math.PI) / 180);
    upper.getWorldQuaternion(qW); qW.premultiply(dq); upper.parent!.getWorldQuaternion(qP);
    upper.quaternion.copy(qP.invert()).multiply(qW); upper.updateMatrixWorld(true);
    stage["aim"] = aim; stage["laid"] = turnOf(now());
  };
  const P = (v: V) => `${(v.x * 1000).toFixed(2)},${(v.y * 1000).toFixed(2)},${(v.z * 1000).toFixed(2)}`;
  const g = (n: number | undefined) => (n === undefined ? "none" : n.toFixed(1));
  const railY = TABLE.feltY + TABLE.railRise, v = V3(), eu = new THREE.Euler();
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") since = sal.actionSince;
    stage = {};
    stepAge = since >= 0 ? Math.floor((world.tick - since) / 4) * 4 : -1;
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    if (since >= 0) {
      const age = world.tick - since;
      if (age % 4 === 0 && age >= 0) {
        const D = now(), H = at(man.body.holds.R), I = at(kI), L = at(kL);
        const roll = (Math.asin((I.y - L.y) / I.distanceTo(L)) * 180) / Math.PI;
        eu.setFromQuaternion(hand.quaternion, "YXZ");
        const flex = (eu.x * 180) / Math.PI, dev = (eu.z * 180) / Math.PI, twist = (eu.y * 180) / Math.PI;
        let lowIn = Infinity, nIn = 0, lowAll = Infinity, nUnder = 0, lowAt = "none";
        for (const sk of skins) for (const ix of sk.points) { sk.mesh.getVertexPosition(ix, v).applyMatrix4(sk.mesh.matrixWorld); if (v.y < lowAll) lowAll = v.y; if (Math.hypot(v.x, v.z) < TABLE.radius) { nIn++; if (v.y < TABLE.feltY) nUnder++; if (v.y < lowIn) { lowIn = v.y; lowAt = `${(Math.hypot(v.x, v.z) * 1000).toFixed(1)} out in ${sk.mesh.name || "mesh"}`; } } }
        console.log(`${T}: age ${age} "${sal.action}" S ${P(D.S)} E ${P(D.E)} W ${P(D.W)} H ${P(H)} | turn clip ${g(stage["clip"])} rig ${g(stage["rig"])} aim ${g(stage["aim"])} laid ${g(stage["laid"])} over ${g(stage["over"])} drawn ${turnOf(D).toFixed(1)} | knuckles ${roll.toFixed(2)} | wrist flex ${flex.toFixed(2)} dev ${dev.toFixed(2)} twist ${twist.toFixed(2)} | armskin in ${nIn} lowrail ${nIn ? ((lowIn - railY) * 1000).toFixed(1) : "none"} lowfelt ${((lowAll - TABLE.feltY) * 1000).toFixed(1)} underfelt ${nUnder} lowat ${lowAt} | elbow ${((D.E.y - TABLE.feltY) * 1000).toFixed(1)} over, ${(Math.hypot(D.E.x, D.E.z) * 1000).toFixed(1)} out`);
      }
      if (age >= 92) break;
    }
    night.engine.step(1);
  }
  off();
}, 300_000);
