// B6052 (4), scratch read, no source changed. Words: kit/notes/sal2/WORDS.b6052-4.md (pushed before this ran). Env PT_SEED.
import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.PT_SEED ?? 3);
const ROOM = 0.0001, LAST = 84, DMOST = 96;
const mm = (p: readonly number[]) => `(${[p[0]!, p[1]!, p[2]!].map((x) => (x * 1000).toFixed(1)).join(", ")})`;
it.skipIf(!builtOnDisk("rough"))(`the pot and the hand, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string; tick?: number; to?: string[]; winners?: string[] }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  console.log(`PT seed ${seed} keys_lost shown ${lost}; the table's events: ${JSON.stringify(hs().filter((h) => h.kind === "pot_ended" || h.kind === "pot_pushed" || h.kind === "keys_lost").slice(-3))}`);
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
  interface Box { id: string; owner: string; size: readonly number[]; p: THREE.Vector3; qi: THREE.Quaternion }
  const boxesAt = (drawn: boolean): Box[] => (world.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.where === "table").map((t) => {
    const d = drawn ? drawnOnMove(world, t, world.tick) : null;
    const p = d ? d.p : t.p, q = d ? d.q : t.q;
    return { id: t.id, owner: String(t.owner), size: kindOf(t.kind).size, p: new THREE.Vector3(p[0], p[1], p[2]), qi: new THREE.Quaternion(q[0], q[1], q[2], q[3]).invert() };
  });
  const loc = new THREE.Vector3(), v = new THREE.Vector3();
  const inside = (pt: THREE.Vector3, boxes: Box[]): Box | null => {
    for (const box of boxes) { loc.copy(pt).sub(box.p).applyQuaternion(box.qi); if (Math.min(box.size[0]! / 2 - Math.abs(loc.x), box.size[1]! / 2 - Math.abs(loc.y), box.size[2]! / 2 - Math.abs(loc.z)) > ROOM) return box; }
    return null;
  };
  let since = -1, until = -1;
  const handAt: THREE.Vector3[][] = [];           // by age 0..LAST
  const drawnAt: Box[][] = [];                    // by age 0..LAST+DMOST
  const hit = new Map<string, { owner: string; world: number; drawn: number; ages: number[]; movingHits: number; standingHits: number; stamp: string }>();
  const wasDrawn = new Map<string, THREE.Vector3>();
  const track = new Map<string, string[]>();
  for (let i = 0; i < 600 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") { since = sal.actionSince; until = sal.actionUntil; }
    if (since >= 0) {
      const age = world.tick - since;
      const dBoxes = boxesAt(true);
      drawnAt[age] = dBoxes;
      const movedNow = new Set<string>();
      for (const b of dBoxes) { const w = wasDrawn.get(b.id); if (w && w.distanceTo(b.p) > 1e-6) movedNow.add(b.id); wasDrawn.set(b.id, b.p.clone()); }
      if (age <= LAST) {
        man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        const pts: THREE.Vector3[] = [];
        for (const s of skins) for (const ix of s.points) pts.push(s.mesh.getVertexPosition(ix, new THREE.Vector3()).applyMatrix4(s.mesh.matrixWorld));
        handAt[age] = pts;
        const wBoxes = boxesAt(false);
        for (const pt of pts) {
          const bw = inside(pt, wBoxes), bd = inside(pt, dBoxes);
          for (const [b, how] of [[bw, "world"], [bd, "drawn"]] as const) {
            if (!b) continue;
            const t = (world.things.list as Thing[]).find((x) => x && x.id === b.id)!;
            const g = hit.get(b.id) ?? { owner: b.owner, world: 0, drawn: 0, ages: [], movingHits: 0, standingHits: 0, stamp: "" };
            g[how]++;
            if (how === "drawn") { if (movedNow.has(b.id)) g.movingHits++; else g.standingHits++; }
            if (!g.ages.includes(age)) g.ages.push(age);
            const dd = t.data as Record<string, unknown>;
            g.stamp = `mvSeat ${String(dd.mvSeat)} mvKind ${String(dd.mvKind)} mvFirst ${String(dd.mvFirst)} mvSince ${String(dd.mvSince)} from (${[dd.mvFx, dd.mvFy, dd.mvFz].map((x) => (typeof x === "number" ? (x * 1000).toFixed(1) : "-")).join(", ")}) to (${[dd.mvTx, dd.mvTy, dd.mvTz].map((x) => (typeof x === "number" ? (x * 1000).toFixed(1) : "-")).join(", ")}) heldBy ${String(t.heldBy)}`;
            hit.set(b.id, g);
          }
        }
      }
      if (age % 4 === 0 && age <= 88) for (const b of dBoxes) { const a = track.get(b.id) ?? []; a.push(`${age}${movedNow.has(b.id) ? "*" : ""} ${mm([b.p.x, b.p.y, b.p.z])}`); track.set(b.id, a); }
      if (age >= LAST + DMOST) break;
    }
    night.engine.step(1);
  }
  console.log(`PT seed ${seed} "take the keys" ${since} to ${until} as the world names it; the hand's drawn points ${handAt[0]?.length}; pieces hit at ages 0 to ${LAST}: ${hit.size}`);
  for (const [id, g] of hit) {
    console.log(`PT seed ${seed} PIECE ${id} (${g.owner}): point-ticks inside by the world's place ${g.world}, by the drawn place ${g.drawn} (of them while its drawn place moved ${g.movingHits}, while it stood ${g.standingHits}); ages ${g.ages[0]} to ${g.ages[g.ages.length - 1]} (${g.ages.length} ticks); the table's stamp when hit: ${g.stamp}`);
    console.log(`PT seed ${seed} PIECE ${id} drawn place by whole step (age, * = moved since the tick before): ${(track.get(id) ?? []).join(" | ")}`);
  }
  for (let D = 0; D <= DMOST; D += 4) {
    let other = 0, his = 0; const ages: number[] = []; const by = new Map<string, number>();
    for (let age = 0; age <= LAST; age++) {
      const boxes = drawnAt[age + D]; const pts = handAt[age];
      if (!boxes || !pts) continue;
      let n = 0;
      for (const pt of pts) { const b = inside(pt, boxes); if (b) { n++; if (b.owner === "Sal") his++; else other++; by.set(`${b.id} (${b.owner})`, (by.get(`${b.id} (${b.owner})`) ?? 0) + 1); } }
      if (n) ages.push(age);
    }
    console.log(`PT seed ${seed} LATER BY ${D} ticks (RECKONED): point-ticks inside another man's piece ${other}, inside Sal's ${his}; ages ${ages.length ? `${ages[0]} to ${ages[ages.length - 1]} (${ages.length} ticks)` : "none"}; ${[...by].map(([k, n]) => `${k} ${n}`).join(", ") || "none"}`);
  }
  off();
}, 300_000);
