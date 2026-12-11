import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.PL_SEED ?? 11);
const tier = (process.env.PL_TIER ?? "rough") as "rough" | "film";
it.skipIf(!builtOnDisk(tier))(`the rows' sums on every tick, ${tier}, seed ${seed}`, async () => {
  // B6262 (4), scratch read beside the rows' own tests: the sums of rows (f), (g), (h), (i), (j) of tests/scene.sal.keys-part.test.ts
  // on every tick of the part (ages 0 to the world's last tick of the action + 12), for any night and tier, on whatever keys.ts
  // the tree holds (PL_FORM is a label alone: "today" or "trial"). Printed only; no row.
  const FORM = process.env.PL_FORM ?? "today";
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  let lostTick = -1;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lostTick = world.tick; break; } }
  const get = (n: string) => man.root.getObjectByName(n)!;
  const upper = get("upper_arm_R"), fore = get("forearm_R"), hand = get("hand_R"), kI = get("index_1_R"), kL = get("little_1_R");
  const handBones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
  const pick = (names: Set<string>) => {
    const out: { mesh: THREE.SkinnedMesh; points: number[] }[] = [];
    man.root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
      if (!si || !sw) return;
      const points: number[] = [];
      for (let i = 0; i < si.count; i++) { let w = 0; for (let k = 0; k < 4; k++) { const b = m.skeleton.bones[si.getComponent(i, k)]; if (b && names.has(b.name)) w += sw.getComponent(i, k); } if (w > 0.5) points.push(i); }
      if (points.length) out.push({ mesh: m, points });
    });
    return out;
  };
  const handSkin = pick(new Set(handBones.map((b) => b.name))), armSkin = pick(new Set(["upper_arm_R", "forearm_R"]));
  const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  type V3n = [number, number, number];
  const T = `T ${tier} seed ${seed} form ${FORM}`;
  const V3 = () => new THREE.Vector3();
  const at = (o: THREE.Object3D) => o.getWorldPosition(V3());
  const P = (v: THREE.Vector3) => `${(v.x * 1000).toFixed(2)},${(v.y * 1000).toFixed(2)},${(v.z * 1000).toFixed(2)}`;
  const mm = (n: number) => (n * 1000).toFixed(1);
  const v = V3(), loc = V3(), eu = new THREE.Euler();
  let since = -1, until = -1;
  const eAt = V3(), eWas = V3(); let stepMost = 0, stepAt = -1, homeMost = 0, homeAt = -1, lowE = Infinity, lowEAt = -1; const over: number[] = [], underE: number[] = [];
  let ownPt = 0, allPt = 0, ownDeep = 0, allDeep = 0; const ownAges: number[] = [], allAges: number[] = [];
  const tot: Record<string, { n: number; ages: number[]; deep: number }> = {};
  let boneUnder = 0; const boneAges: number[] = [];
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") { since = sal.actionSince; until = sal.actionUntil; }
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    fore.getWorldPosition(eAt);
    if (since >= 0 && world.tick <= since + 96) {
      const age = world.tick - since;
      if (age >= 1) { const st = eAt.distanceTo(eWas); if (st > stepMost) { stepMost = st; stepAt = age; } if (st > 0.06 + 0.000001) over.push(age); if (age > 56 && st > homeMost) { homeMost = st; homeAt = age; } }
      const up = eAt.y - TABLE.feltY;
      if (Math.hypot(eAt.x, eAt.z) < TABLE.radius) { if (up < -0.000001) underE.push(age); if (up < lowE) { lowE = up; lowEAt = age; } }
    }
    eWas.copy(eAt);
    if (since >= 0) {
      const age = world.tick - since;
      const list = world.things.list as Thing[];
      const boxes = list.filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.where === "table").map((t) => ({ id: t.id, owner: String(t.owner), size: kindOf(t.kind).size, p: new THREE.Vector3(t.p[0], t.p[1], t.p[2]), qi: new THREE.Quaternion(t.q[0], t.q[1], t.q[2], t.q[3]).invert() }));
      // (g)/(j): the hand's drawn points against every piece; kept apart for his own money.
      const per: Record<string, { n: number; deep: number; side: number; top: number }> = {};
      let near = -Infinity, nearAt = "none";
      for (const s of handSkin) for (const ix of s.points) {
        s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld);
        for (const box of boxes) {
          loc.copy(v).sub(box.p).applyQuaternion(box.qi);
          const side = Math.min(box.size[0] / 2 - Math.abs(loc.x), box.size[2] / 2 - Math.abs(loc.z)), top = box.size[1] / 2 - loc.y;
          const d = Math.min(side, box.size[1] / 2 - Math.abs(loc.y));
          if (box.owner === "Sal" && d > near) { near = d; nearAt = box.id; }
          if (d > 0.0001) { const k = `${box.id} (${box.owner})`; const e = (per[k] ??= { n: 0, deep: 0, side: 0, top: 0 }); e.n++; e.deep = Math.max(e.deep, d); e.side = Math.max(e.side, side); e.top = Math.max(e.top, top); break; }
        }
      }
      for (const [k, e] of Object.entries(per)) { const t = (tot[k] ??= { n: 0, ages: [], deep: 0 }); t.n += e.n; t.ages.push(age); t.deep = Math.max(t.deep, e.deep); allPt += e.n; allDeep = Math.max(allDeep, e.deep); if (allAges[allAges.length - 1] !== age) allAges.push(age); if (k.endsWith("(Sal)")) { ownPt += e.n; ownDeep = Math.max(ownDeep, e.deep); if (ownAges[ownAges.length - 1] !== age) ownAges.push(age); } }
      // (f): his right hand's bones over the top of his own money at their place.
      let under = 0, boneLeast = Infinity, boneLeastAt = "none";
      for (const b of handBones) {
        b.getWorldPosition(v);
        let top = -Infinity;
        for (const box of boxes) { if (box.owner !== "Sal") continue; loc.copy(v).sub(box.p).applyQuaternion(box.qi); if (Math.abs(loc.x) <= box.size[0] / 2 && Math.abs(loc.z) <= box.size[2] / 2) top = Math.max(top, box.p.y + box.size[1] / 2); }
        if (top === -Infinity) continue;
        const h = v.y - top;
        if (h < boneLeast) { boneLeast = h; boneLeastAt = b.name; }
        if (h < 0) under++;
      }
      if (under) { boneUnder += under; boneAges.push(age); }
      if (age % 4 === 0 && age >= 0) {
        const S = at(upper), E = at(fore), Wr = at(hand), H = at(man.body.holds.R), I = at(kI), L = at(kL);
        const roll = (Math.asin((I.y - L.y) / I.distanceTo(L)) * 180) / Math.PI;
        eu.setFromQuaternion(hand.quaternion, "YXZ");
        let lowHand = Infinity;
        for (const s of handSkin) for (const ix of s.points) { s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld); if (v.y < lowHand) lowHand = v.y; }
        let nUnder = 0, lowIn = Infinity;
        for (const s of armSkin) for (const ix of s.points) { s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld); if (Math.hypot(v.x, v.z) < TABLE.radius) { if (v.y < TABLE.feltY) nUnder++; if (v.y < lowIn) lowIn = v.y; } }
        const keys = list.find((t) => t && t.kind === "keys");
        const rollT = list.find((t) => t && t.id === "roll.Sal.0");
        console.log(
          `${T}: age ${age} "${sal.action}" S ${P(S)} E ${P(E)} W ${P(Wr)} H ${P(H)} | hand lowest ${mm(lowHand - TABLE.feltY)} over felt | knuckles ${roll.toFixed(2)} | wrist flex ${((eu.x * 180) / Math.PI).toFixed(2)} dev ${((eu.z * 180) / Math.PI).toFixed(2)} | ` +
            `money: inside ${Object.entries(per).map(([k, e]) => `${k} ${e.n} deep ${mm(e.deep)} side ${mm(e.side)} top ${mm(e.top)}`).join("; ") || "none"} | nearest own ${nearAt} ${near === -Infinity ? "none" : mm(near)} | bones under ${under} least ${boneLeast === Infinity ? "none" : mm(boneLeast)} ${boneLeastAt} | ` +
            `armskin underfelt ${nUnder} low ${lowIn === Infinity ? "none" : mm(lowIn - TABLE.feltY)} | elbow ${mm(E.y - TABLE.feltY)} over ${mm(Math.hypot(E.x, E.z))} out | keys ${keys ? `${mm(keys.p[0])},${mm(keys.p[1])},${mm(keys.p[2])} ${keys.where} held ${String(keys.heldBy)}` : "none"} | roll ${rollT ? `${mm(rollT.p[0])},${mm(rollT.p[1])},${mm(rollT.p[2])} q ${rollT.q.map((x) => x.toFixed(3)).join(",")}` : "none"}`,
        );
      }
      if (world.tick >= since + 96) break;
    }
    night.engine.step(1);
  }
  const span = (a: number[]) => (a.length ? `ages ${a[0]} to ${a[a.length - 1]} (${a.length} ticks)` : "no age");
  console.log(`${T}: SUM pieces ${Object.entries(tot).map(([k, t]) => `${k} ${t.n}, ${span(t.ages)}, deepest ${mm(t.deep)}`).join(" | ") || "none"} || bone-ticks under the top of his money ${boneUnder}, ${span(boneAges)}`);
  console.log(`${T}: ROWS keys_lost ${lostTick}, part ${since} to ${until} (+12) | (f) bone-ticks under the top of his money ${boneUnder}, ${span(boneAges)} | (g) point-ticks inside his own money ${ownPt}, ${span(ownAges)}, deepest ${mm(ownDeep)} | (j) point-ticks inside any pile ${allPt}, ${span(allAges)}, deepest ${mm(allDeep)} | (h) on ages 1 to 96 (the row reads to the world's last tick + 12), the elbow's largest step in a tick ${mm(stepMost)} (age ${stepAt}); over 60 mm on ${over.length} ticks (ages ${over.join(", ")}); largest after age 56 ${mm(homeMost)} (age ${homeAt}) | (i) under the felt inside the edge on ${underE.length} ticks (ages ${underE.join(", ")}); the joint's lowest inside the edge ${lowE === Infinity ? "none" : mm(lowE)} (age ${lowEAt})`);
  off();
}, 300_000);
