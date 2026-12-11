// B6042 (4) / B6045 (5), scratch read for the paper, no source changed: where his right hold, wrist, elbow and shoulder
// stand at every whole step of the keys' part, the lean's angle by the spine, and how low the hand's bones and drawn skin
// stand over the felt. Env PL_SEED. Printed only; no bar.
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
const P = (v: THREE.Vector3) => `${(v.x * 1000).toFixed(1)},${(v.y * 1000).toFixed(1)},${(v.z * 1000).toFixed(1)}`;
it.skipIf(!builtOnDisk("rough"))(`places, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  const get = (n: string) => man.root.getObjectByName(n)!;
  const upper = get("upper_arm_R"), fore = get("forearm_R"), hand = get("hand_R");
  const bones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
  const names = new Set(bones.map((b) => b.name));
  const skins: { mesh: THREE.SkinnedMesh; points: number[] }[] = [];
  man.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
    if (!si || !sw) return;
    const points: number[] = [];
    for (let i = 0; i < si.count; i++) { let w = 0; for (let k = 0; k < 4; k++) { const b = m.skeleton.bones[si.getComponent(i, k)]; if (b && names.has(b.name)) w += sw.getComponent(i, k); } if (w > 0.5) points.push(i); }
    if (points.length) skins.push({ mesh: m, points });
  });
  const h = new THREE.Vector3(), w = new THREE.Vector3(), e = new THREE.Vector3(), s = new THREE.Vector3(), v = new THREE.Vector3();
  let since = -1, until = -1;
  console.log(`PL seed ${seed} keys_lost ${lost}; upper bone ${upper?.name}; felt ${(TABLE.feltY * 1000).toFixed(1)} mm`);
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") { since = sal.actionSince; until = sal.actionUntil; }
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    if (since >= 0) {
      const age = world.tick - since;
      if (age % 4 === 0) {
        man.body.holds.R.getWorldPosition(h); hand.getWorldPosition(w); fore.getWorldPosition(e); upper.getWorldPosition(s);
        let lowB = Infinity, lowBn = "";
        for (const b of bones) { const y = b.getWorldPosition(v).y; if (y < lowB) { lowB = y; lowBn = b.name; } }
        let lowS = Infinity;
        for (const sk of skins) for (const ix of sk.points) { const y = sk.mesh.getVertexPosition(ix, v).applyMatrix4(sk.mesh.matrixWorld).y; if (y < lowS) lowS = y; }
        const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
        const d = drawnOnMove(world, k, world.tick);
        const kp = d ? d.p : k.p;
        console.log(`PL seed ${seed} age ${age} "${sal.action}" hold ${P(h)} wrist ${P(w)} elbow ${P(e)} shoulder ${P(s)} | shoulder-wrist ${(s.distanceTo(w) * 1000).toFixed(1)} upper ${(s.distanceTo(e) * 1000).toFixed(1)} fore ${(e.distanceTo(w) * 1000).toFixed(1)} | keys drawn ${(kp[0] * 1000).toFixed(1)},${(kp[1] * 1000).toFixed(1)},${(kp[2] * 1000).toFixed(1)} | over the felt: hold ${((h.y - TABLE.feltY) * 1000).toFixed(1)}, lowest bone ${lowBn} ${((lowB - TABLE.feltY) * 1000).toFixed(1)}, lowest drawn point of the hand ${((lowS - TABLE.feltY) * 1000).toFixed(1)}`);
      }
      if (age >= 92) break;
    }
    night.engine.step(1);
  }
  console.log(`PL seed ${seed} the action as the world named it: ${since} to ${until}`);
  off();
}, 300_000);
