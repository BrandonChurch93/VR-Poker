// PROBE (the lead's B5399 (3), Dec 9, 2026): no file of the game is changed. night.first seed 2, rough, the list read.
// Over Donnie's fold (ticks 27,695 to 27,710, the strip's rows 5, 7, 8, 9): each finger of his LEFT hand as drawn against
// the bottle's model (public/models/table/table_props.rough.glb) set on the bottle's place in the world, and against
// the cards of his fold as the table draws them. Numbers only. Removed after the read.
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const OUT = process.env.B_OUT ?? "/tmp/gen/wr/bottle/out.txt";
const FROM = Number(process.env.B_FROM ?? 27695), TO = Number(process.env.B_TO ?? 27710);
const MAN = (process.env.B_MAN ?? "Donnie") as "Donnie" | "Vince";
const SIDE = process.env.B_SIDE ?? "L";
const FINGER = new RegExp(`^(thumb|index|middle|ring|little|pinky)_[0-9]_${SIDE}$`);
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

test("the left hand's fingers against the bottle and the fold's cards", async () => {
  await readTheList();
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const off = [registerReach(rv), registerReach(rd)];
  const men = { Vince: vince, Donnie: donnie } as unknown as Record<string, { root: THREE.Object3D; drawAt(w: World, t: number): { now?: { name?: string; step?: number } } }>;
  const man = men[MAN]!;
  // The fingers' vertices of the left hand (a vertex is its heaviest bone's).
  const verts: { s: THREE.SkinnedMesh; i: number; finger: string; bone: string }[] = [];
  man.root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < si.count; i++) {
      let b = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
      const name = s.skeleton.bones[si.getComponent(i, b)]!.name;
      if (FINGER.test(name)) verts.push({ s, i, finger: name.split("_")[0]!, bone: name });
    }
  });
  const fingers = [...new Set(verts.map((q) => q.finger))].sort();
  // The bottles' models, each about the middle of its own box.
  const buf = readFileSync(repoPath("public", "models", "table", "table_props.rough.glb"));
  const gl = await new Promise<{ scene: THREE.Group }>((res, rej) => new GLTFLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), "", (g) => res({ scene: g.scene }), rej));
  gl.scene.updateMatrixWorld(true);
  const out: string[] = [];
  const modelOf = (letters: string) => {
    const tris: THREE.Triangle[] = [];
    const box = new THREE.Box3();
    const names: string[] = [];
    gl.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      let top: THREE.Object3D = o;
      let hit = false;
      for (let a: THREE.Object3D | null = o; a; a = a.parent) if (a.name.replace(/[^a-z]/g, "").startsWith(letters)) { hit = true; top = a; }
      if (!hit) return;
      names.push(`${o.name} (under ${top.name})`);
      const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
      const p = g.getAttribute("position"), ix = g.getIndex();
      const n = ix ? ix.count : p.count;
      for (let k = 0; k < n; k += 3) {
        const a = ix ? ix.getX(k) : k, b = ix ? ix.getX(k + 1) : k + 1, c = ix ? ix.getX(k + 2) : k + 2;
        tris.push(new THREE.Triangle(new THREE.Vector3().fromBufferAttribute(p, a), new THREE.Vector3().fromBufferAttribute(p, b), new THREE.Vector3().fromBufferAttribute(p, c)));
      }
      g.computeBoundingBox();
      box.union(g.boundingBox!);
    });
    const mid = box.getCenter(new THREE.Vector3());
    for (const t of tris) { t.a.sub(mid); t.b.sub(mid); t.c.sub(mid); }
    const size = box.getSize(new THREE.Vector3());
    return { tris, size, box: `x ${(box.min.x * 1000).toFixed(1)} to ${(box.max.x * 1000).toFixed(1)}, y ${(box.min.y * 1000).toFixed(1)} to ${(box.max.y * 1000).toFixed(1)}, z ${(box.min.z * 1000).toFixed(1)} to ${(box.max.z * 1000).toFixed(1)} mm in the file`, names };
  };
  const models: Record<string, ReturnType<typeof modelOf>> = { whiskey_bottle: modelOf("tablethingwhiskeybottle"), beer_bottle: modelOf("tablethingbeerbottle") };
  for (const [k, m] of Object.entries(models)) out.push(`MODEL ${k}: meshes ${m.names.join("; ")}; triangles ${m.tris.length}; box ${m.box}; size ${(m.size.x * 1000).toFixed(1)} x ${(m.size.y * 1000).toFixed(1)} x ${(m.size.z * 1000).toFixed(1)} mm; the kind's box ${kindOf(k).size.map((x: number) => (x * 1000).toFixed(1)).join(" x ")} mm. Set here: the middle of the model's box on the thing's place, turned by the thing's turn.`);
  out.push(`${MAN}: fingers' vertices of the left hand ${verts.length} (${fingers.map((f) => `${f} ${verts.filter((q) => q.finger === f).length}`).join(", ")})`);
  const CARD = kindOf("card").size as readonly number[];
  out.push(`a card's box ${CARD.map((x) => (x * 1000).toFixed(2)).join(" x ")} mm`);
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const v = new THREE.Vector3(), l = new THREE.Vector3(), c = new THREE.Vector3(), qi = new THREE.Quaternion(), hit = new THREE.Vector3();
  const ray = new THREE.Ray();
  const mm = (x: number) => (x * 1000).toFixed(2);
  const p3 = (p: readonly number[]) => `[${p.slice(0, 3).map((x) => (x * 1000).toFixed(1)).join(",")}]`;
  const total: Record<string, { least: number; at: string; inTicks: Set<number>; inFirst: number; mostIn: number; deep: number; deepAt: string }> = {};
  const tot = (key: string) => (total[key] ??= { least: Infinity, at: "", inTicks: new Set(), inFirst: -1, mostIn: 0, deep: 0, deepAt: "" });
  while (world.tick < TO && !world.game.over) {
    night.engine.step(1);
    const shown = man.drawAt(world, world.tick);
    const T = world.tick;
    if (T < FROM) continue;
    man.root.updateMatrixWorld(true);
    const sl = (world.men as unknown as Record<string, { action: string; variant: number; actionSince: number }>)[MAN]!;
    out.push(`TICK ${T} ${sl.action}.${sl.variant} since ${sl.actionSince} drawn ${shown.now?.name} step ${shown.now?.step}`);
    {
      const w: string[] = [];
      man.root.traverse((o) => { if ((o as THREE.Bone).isBone && (o.name === "hand_L" || o.name === "hand_R")) { o.getWorldPosition(v); w.push(`${o.name} ${p3(v.toArray())}`); } });
      const holds = (man as unknown as { body?: { holds?: Record<string, THREE.Object3D> } }).body?.holds;
      if (holds) for (const [k, h] of Object.entries(holds)) if (h) { h.getWorldPosition(v); w.push(`hold ${k} ${p3(v.toArray())}`); }
      out.push(`  WRISTS ${w.join("; ")}`);
    }
    const seen = new Set<THREE.Skeleton>();
    const pts: { finger: string; bone: string; p: THREE.Vector3 }[] = [];
    for (const q of verts) {
      if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
      q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
      pts.push({ finger: q.finger, bone: q.bone, p: v.clone() });
    }
    // Bottles.
    for (const t of world.things.list as Thing[]) {
      if (!t || !(t.kind in models)) continue;
      const m = models[t.kind]!;
      const near = Math.min(...pts.map((q) => Math.hypot(q.p.x - t.p[0]!, q.p.z - t.p[2]!)));
      if (near > 0.4) continue;
      qi.set(t.q[0]!, t.q[1]!, t.q[2]!, t.q[3]!).invert();
      const per: Record<string, { least: number; bone: string; inside: number; deep: number }> = {};
      for (const q of pts) {
        l.set(q.p.x - t.p[0]!, q.p.y - t.p[1]!, q.p.z - t.p[2]!).applyQuaternion(qi);
        let least = Infinity;
        for (const tri of m.tris) { tri.closestPointToPoint(l, c); const d = c.distanceTo(l); if (d < least) least = d; }
        // Inside the solid: the model's outside lies beyond the vertex, level, away from the upright axis.
        const r = Math.hypot(l.x, l.z);
        ray.origin.copy(l);
        ray.direction.set(r > 1e-9 ? l.x / r : 1, 0, r > 1e-9 ? l.z / r : 0);
        let beyond = 0;
        for (const tri of m.tris) if (ray.intersectTriangle(tri.a, tri.b, tri.c, false, hit)) beyond++;
        const inside = beyond > 0 && Math.abs(l.y) < m.size.y / 2;
        const f = (per[q.finger] ??= { least: Infinity, bone: "", inside: 0, deep: 0 });
        if (least < f.least) { f.least = least; f.bone = q.bone; }
        if (inside) { f.inside++; if (least > f.deep) f.deep = least; }
      }
      if (process.env.B_EYE && T >= Number(process.env.B_EYE)) {
        // From the seat's eye (the strip's camera): each finger vertex whose line of sight crosses the bottle's model, and on which side of its surface it lies.
        const eye = new THREE.Vector3(0, 1.2, 0.9);
        const cam = new THREE.PerspectiveCamera(70, 16 / 9, 0.05, 30);
        cam.position.copy(eye);
        cam.lookAt(new THREE.Vector3(0, -0.17539952554492513, -0.9844973369383055).add(eye));
        cam.updateMatrixWorld(true);
        cam.updateProjectionMatrix();
        const le = new THREE.Vector3(eye.x - t.p[0]!, eye.y - t.p[1]!, eye.z - t.p[2]!).applyQuaternion(qi);
        const px = (w: THREE.Vector3): [number, number] => { const q = w.clone().project(cam); return [((q.x + 1) / 2) * 1920, ((1 - q.y) / 2) * 1080]; };
        const list: { f: string; x: number; y: number; side: string; before: number; after: number; mm: number }[] = [];
        for (const q of pts) {
          l.set(q.p.x - t.p[0]!, q.p.y - t.p[1]!, q.p.z - t.p[2]!).applyQuaternion(qi);
          const far = l.distanceTo(le);
          ray.origin.copy(le);
          ray.direction.copy(l).sub(le).normalize();
          let before = 0, after = 0, first = Infinity;
          for (const tri of m.tris) {
            if (!ray.intersectTriangle(tri.a, tri.b, tri.c, false, hit)) continue;
            const d = hit.distanceTo(le);
            if (d < far) before++; else after++;
            if (d < first) first = d;
          }
          const [x, y] = px(q.p);
          list.push({ f: q.finger, x, y, side: before + after === 0 ? "off" : before > 0 ? "behind" : "before", before, after, mm: before + after === 0 ? 0 : (far - first) * 1000 });
        }
        const on = list.filter((r) => r.side !== "off");
        const bx = (rs: typeof list) => (rs.length ? `x ${Math.min(...rs.map((r) => r.x)).toFixed(1)} to ${Math.max(...rs.map((r) => r.x)).toFixed(1)}, y ${Math.min(...rs.map((r) => r.y)).toFixed(1)} to ${Math.max(...rs.map((r) => r.y)).toFixed(1)} page px` : "-");
        const corners: [number, number][] = [];
        for (const tri of m.tris) for (const c3 of [tri.a, tri.b, tri.c]) corners.push(px(c3.clone().applyQuaternion(new THREE.Quaternion(t.q[0]!, t.q[1]!, t.q[2]!, t.q[3]!)).add(new THREE.Vector3(t.p[0]!, t.p[1]!, t.p[2]!))));
        out.push(`  EYE ${T}: the bottle's model on the page x ${Math.min(...corners.map((c2) => c2[0])).toFixed(1)} to ${Math.max(...corners.map((c2) => c2[0])).toFixed(1)}, y ${Math.min(...corners.map((c2) => c2[1])).toFixed(1)} to ${Math.max(...corners.map((c2) => c2[1])).toFixed(1)} px; the bottle's middle ${(new THREE.Vector3(t.p[0]!, t.p[1]!, t.p[2]!).distanceTo(eye) * 1000).toFixed(1)} mm from the eye; finger vertices ${list.length}, their box ${bx(list)}, from the eye ${(Math.min(...pts.map((q) => q.p.distanceTo(eye))) * 1000).toFixed(1)} to ${(Math.max(...pts.map((q) => q.p.distanceTo(eye))) * 1000).toFixed(1)} mm; of them with the bottle on their line of sight ${on.length} (box ${bx(on)}): BEHIND its surface (a wall of the model nearer the eye than the vertex) ${on.filter((r) => r.side === "behind").length} (walls nearer: ${[...new Set(on.filter((r) => r.side === "behind").map((r) => r.before))].sort().join(",")}; behind the first wall by ${on.filter((r) => r.side === "behind").length ? `${Math.min(...on.filter((r) => r.side === "behind").map((r) => r.mm)).toFixed(1)} to ${Math.max(...on.filter((r) => r.side === "behind").map((r) => r.mm)).toFixed(1)}` : "-"} mm), BEFORE it (no wall nearer) ${on.filter((r) => r.side === "before").length}; by finger: ${fingers.map((f) => `${f} ${on.filter((r) => r.f === f && r.side === "behind").length} behind, ${on.filter((r) => r.f === f && r.side === "before").length} before, ${list.filter((r) => r.f === f && r.side === "off").length} off`).join("; ")}`);
        for (const r of list) out.push(`  PX\t${T}\t${r.f}\t${r.x.toFixed(2)}\t${r.y.toFixed(2)}\t${r.side}`);
      }
      out.push(`  BOTTLE ${t.id} kind ${t.kind} place ${p3(t.p)} turn [${t.q.map((x: number) => x.toFixed(4)).join(",")}] held by ${String(t.heldBy)}; foot at y ${mm(t.p[1]! - m.size.y / 2)} mm`);
      for (const f of fingers) {
        const g = per[f]!;
        out.push(`    ${f}: least ${mm(g.least)} mm to the surface (${g.bone}); vertices inside the solid ${g.inside}${g.inside ? `, the deepest ${mm(g.deep)} mm under the surface` : ""}`);
        const a = tot(`${t.id} ${f}`);
        if (g.least < a.least) { a.least = g.least; a.at = `tick ${T}`; }
        if (g.inside) { a.inTicks.add(T); if (a.inFirst < 0) a.inFirst = T; a.mostIn = Math.max(a.mostIn, g.inside); if (g.deep > a.deep) { a.deep = g.deep; a.deepAt = `tick ${T}`; } }
      }
      const any = fingers.reduce((s, f) => s + per[f]!.inside, 0);
      const a = tot(`${t.id} ANY`);
      if (any) { a.inTicks.add(T); if (a.inFirst < 0) a.inFirst = T; a.mostIn = Math.max(a.mostIn, any); }
    }
    // The fold's cards as the table draws them.
    for (const t of world.things.list as Thing[]) {
      if (!t || t.kind !== "card" || t.data.mvKind !== "fold" || t.data.mvSeat !== MAN) continue;
      const d = drawnOnMove(world, t, T);
      const p = d ? d.p : t.p, q4 = d ? d.q : t.q;
      qi.set(q4[0]!, q4[1]!, q4[2]!, q4[3]!).invert();
      const hx = CARD[0]! / 2, hy = CARD[1]! / 2, hz = CARD[2]! / 2;
      const per: Record<string, { least: number; corner: number; inside: number; over: number }> = {};
      for (const q of pts) {
        l.set(q.p.x - p[0]!, q.p.y - p[1]!, q.p.z - p[2]!).applyQuaternion(qi);
        const dx = Math.max(Math.abs(l.x) - hx, 0), dy = Math.max(Math.abs(l.y) - hy, 0), dz = Math.max(Math.abs(l.z) - hz, 0);
        const dist = Math.hypot(dx, dy, dz);
        const corner = Math.hypot(Math.abs(l.x) - hx, l.y, Math.abs(l.z) - hz);
        const f = (per[q.finger] ??= { least: Infinity, corner: Infinity, inside: 0, over: 0 });
        if (dist < f.least) f.least = dist;
        if (corner < f.corner) f.corner = corner;
        if (dist === 0) f.inside++;
        if (dx === 0 && dz === 0) f.over++;
      }
      out.push(`  CARD ${t.id} part ${d ? d.part : "world (not on a move)"}${d?.hidden ? " hidden" : ""} place ${p3(p)} first ${String(t.data.mvFirst)} nth ${String(t.data.mvNth)}`);
      for (const f of fingers) {
        const g = per[f]!;
        out.push(`    ${f}: least ${mm(g.least)} mm to the card's box; least ${mm(g.corner)} mm to a corner of it; vertices inside the box ${g.inside}; vertices over or under its outline (square to its face) ${g.over}`);
        const a = tot(`CARD ${t.id} ${f}`);
        if (g.least < a.least) { a.least = g.least; a.at = `tick ${T}`; }
        if (g.inside) { a.inTicks.add(T); if (a.inFirst < 0) a.inFirst = T; a.mostIn = Math.max(a.mostIn, g.inside); }
      }
    }
  }
  out.push("TOTALS over the ticks read:");
  for (const [k, a] of Object.entries(total)) out.push(`  ${k}: least ${Number.isFinite(a.least) ? mm(a.least) : "-"} mm (${a.at}); ticks with a vertex inside ${a.inTicks.size}${a.inTicks.size ? ` (first ${a.inFirst}; ${[...a.inTicks].join(",")}; most vertices ${a.mostIn}${a.deep ? `; deepest ${mm(a.deep)} mm ${a.deepAt}` : ""})` : ""}`);
  off.forEach((f) => f());
  writeFileSync(OUT, out.join("\n") + "\n");
  expect(out.length).toBeGreaterThan(10);
}, 600_000);
