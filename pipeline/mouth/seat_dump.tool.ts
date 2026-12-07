// `npx tsx pipeline/mouth/seat_parts.tool.ts [--tier rough|film] [--faces aaWidest,laugh] [--down DEG] [--neck]`
// What of Donnie stands nearest the player's eye at each px of the seat's cut, part by part of the mouth's piece,
// counted in Node with three.js and no drawing: his body and head joined by the game's own joiner and posed by the
// game's own drawAt on the world of pipeline/mouth/fit/donnie.at-his-cards.json (the page's preset
// hand.before-draw, seed 1987, frame 33), with a face of pipeline/mouth/fit/donnie.json. The camera is the seat's of
// the lead's picture (place 0, 1.25, 0.898; aim 0.827, 1.260, 0; 26.3 degrees; 1280 x 720), the cut x 500, y 450,
// 220 x 160. It is the count of tests/scene.donnie.mouth-neck.test.ts with the parts told apart.
//   --down DEG   stands his head DEG degrees below level (the whole pitch, body and head) in place of the frame's own
//   --wall DEG   tries, in the count only, a sheet standing --wall-mm (3) before the neck as the neck stands in the
//                head's frame with the head DEG degrees down; nothing is built
//   --neck       also prints the neck's front in the head's own frame at that pose, height by height (mm)
// It measures and prints; it judges nothing.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../src/scenes/donnie/built/man";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const flag = (n: string, d: string | null = null): string | null => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? (process.argv[i + 1] ?? d) : d;
};
const PLACE = [0, 1.25, 0.898] as const;
const AIM = [0.827, 1.26, 0.0] as const;
const FOV = 26.3;
const W = 1280;
const H = 720;
const CUT = { x: 500, y: 450, w: 220, h: 160 };
const BODY = 6;
const WALL = 7;
const NAMES = ["skin", "upper teeth", "lower teeth", "tongue", "gums", "hollow", "body", "wall (tried, not built)"] as const;

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no);
  });
};

const downDegOf = (mount: THREE.Object3D): number => {
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(mount.getWorldQuaternion(new THREE.Quaternion()));
  return (Math.asin(-f.y) * 180) / Math.PI;
};

const count = async (tier: "rough" | "film", faceName: string, down: number | null, neck: boolean, wallDeg: number | null, wallMm: number): Promise<Record<string, unknown>> => {
  const fit = JSON.parse(readFileSync(join(here, "fit", "donnie.json"), "utf8")) as { faces: Record<string, Record<string, number>> };
  const at = JSON.parse(readFileSync(join(here, "fit", "donnie.at-his-cards.json"), "utf8")) as { seed: number; tick: number; man: unknown };
  const mix = faceName === "rest" ? {} : fit.faces[faceName];
  if (!mix) throw new Error(`no face ${faceName} in pipeline/mouth/fit/donnie.json`);
  const [body, headFile] = await Promise.all([parseGlb(join(repo, `public/assets/men/donnie-body.${tier}.glb`)), parseGlb(join(repo, `public/assets/men/donnie-head.${tier}.glb`))]);
  const head = headOf("Donnie", tier, headFile.scene);
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  const world = emptyWorld(config, at.seed);
  world.tick = at.tick;
  (world.men as unknown as Record<string, unknown>).Donnie = JSON.parse(JSON.stringify(at.man));
  const face = m.drawAt(world, at.tick).face;
  const shapes: Record<string, number> = {};
  for (const k of Object.keys(face.shapes)) shapes[k] = mix[k] ?? 0;
  let pitch = face.head.pitch;
  m.drawAt(world, at.tick, { face: { ...face, shapes, head: { ...face.head, pitch } } });
  m.root.updateMatrixWorld(true);
  const framesOwnDown = downDegOf(m.body.mount);
  if (down !== null) {
    for (let k = 0; k < 6; k++) {
      pitch += ((down - downDegOf(m.body.mount)) * Math.PI) / 180;
      m.drawAt(world, at.tick, { face: { ...face, shapes, head: { ...face.head, pitch } } });
      m.root.updateMatrixWorld(true);
    }
  }
  const pose = (deg: number | null): void => {
    let p = face.head.pitch;
    m.drawAt(world, at.tick, { face: { ...face, shapes, head: { ...face.head, pitch: p } } });
    m.root.updateMatrixWorld(true);
    if (deg === null) return;
    for (let k = 0; k < 6; k++) {
      p += ((deg - downDegOf(m.body.mount)) * Math.PI) / 180;
      m.drawAt(world, at.tick, { face: { ...face, shapes, head: { ...face.head, pitch: p } } });
      m.root.updateMatrixWorld(true);
    }
  };
  const findHead = (): THREE.Mesh => {
    let h: THREE.Mesh | null = null;
    m.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && mesh.name === "head" && mesh.geometry.attributes._part) h = mesh;
    });
    if (!h) throw new Error("no draw named head with the piece's parts marked (_PART)");
    return h;
  };
  // --wall DEG: the body's skin as it stands in the head's own frame with the head DEG degrees down, moved MM
  // towards the face: a sheet tried in the count only, to say what a wall there would hide. Nothing is built.
  const wall: number[] = [];
  if (wallDeg !== null) {
    pose(wallDeg);
    const hm = findHead();
    const inv = new THREE.Matrix4().copy(hm.matrixWorld).invert();
    const unit = 1 / new THREE.Vector3().setFromMatrixScale(hm.matrixWorld).x; // head units per metre
    const q = new THREE.Vector3();
    m.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
      for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) return;
      const np = mesh.geometry.attributes.position.count;
      const loc = new Float64Array(np * 3);
      for (let i = 0; i < np; i++) {
        mesh.getVertexPosition(i, q);
        q.applyMatrix4(mesh.matrixWorld).applyMatrix4(inv);
        loc[i * 3] = q.x; loc[i * 3 + 1] = q.y; loc[i * 3 + 2] = q.z + (wallMm / 1000) * unit;
      }
      const index = mesh.geometry.index;
      const cnt = index ? index.count : np;
      for (let t = 0; t < cnt; t += 3) {
        const tri = [0, 1, 2].map((k) => (index ? index.getX(t + k) : t + k));
        if (tri.every((i) => Math.abs(loc[i * 3]!) < 0.075 * unit && loc[i * 3 + 1]! > -0.24 * unit)) for (const i of tri) wall.push(loc[i * 3]!, loc[i * 3 + 1]!, loc[i * 3 + 2]!);
      }
    });
    pose(down);
  }
  const headDownDeg = downDegOf(m.body.mount);

  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 50);
  camera.position.set(PLACE[0], PLACE[1], PLACE[2]);
  camera.lookAt(AIM[0], AIM[1], AIM[2]);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  const n = CUT.w * CUT.h;
  const kind = new Int8Array(n).fill(-1);
  const depth = new Float32Array(n).fill(Infinity);
  const bodyDepth = new Float32Array(n).fill(Infinity);
  const v = new THREE.Vector3();
  const piecePoints: { part: number; x: number; y: number; z: number }[] = [];
  const neckPoints: number[] = [];
  const headMesh = findHead();
  const toHead = new THREE.Matrix4().copy(headMesh.matrixWorld).invert();
  const perMetre = 1 / new THREE.Vector3().setFromMatrixScale(headMesh.matrixWorld).x;
  const mm = 1000 / perMetre;
  const paint = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, k: number, side: THREE.Side): void => {
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area === 0) return;
    if (side === THREE.FrontSide && area > 0) return;
    if (side === THREE.BackSide && area < 0) return;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(CUT.w - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(CUT.h - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
      const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * az + w1 * bz + w2 * cz;
      const i = y * CUT.w + x;
      if (k === BODY && z < bodyDepth[i]!) bodyDepth[i] = z;
      if (z < depth[i]!) { depth[i] = z; kind[i] = k; }
    }
  };
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
    let underHead = false;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) underHead = true;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const parts = mesh.geometry.attributes._part;
    const np = mesh.geometry.attributes.position.count;
    const sx = new Float64Array(np), sy = new Float64Array(np), sz = new Float64Array(np);
    const wx = new Float64Array(np), wy = new Float64Array(np), wz = new Float64Array(np);
    for (let i = 0; i < np; i++) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld);
      wx[i] = v.x; wy[i] = v.y; wz[i] = v.z;
      v.project(camera);
      sx[i] = ((v.x + 1) / 2) * W - CUT.x;
      sy[i] = ((1 - v.y) / 2) * H - CUT.y;
      sz[i] = v.z;
      if (underHead && parts && Math.round(parts.getX(i)) >= 1 && Math.round(parts.getX(i)) <= 5) piecePoints.push({ part: Math.round(parts.getX(i)), x: sx[i]!, y: sy[i]!, z: sz[i]! });
    }
    const index = mesh.geometry.index;
    const cnt = index ? index.count : np;
    const ix = (k: number): number => (index ? index.getX(k) : k);
    for (let t = 0; t < cnt; t += 3) {
      const a = ix(t), b = ix(t + 1), c = ix(t + 2);
      const pk = parts ? Math.max(Math.round(parts.getX(a)), Math.round(parts.getX(b)), Math.round(parts.getX(c))) : 0;
      const k = underHead ? (pk >= 1 && pk <= 5 ? pk : 0) : BODY;
      if (!underHead && neck) {
        // the body's skin in the head's frame, sampled over each triangle (mm)
        for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8 - i; j++) {
          const u = i / 8, w2 = j / 8, w0 = 1 - u - w2;
          v.set(w0 * wx[a]! + u * wx[b]! + w2 * wx[c]!, w0 * wy[a]! + u * wy[b]! + w2 * wy[c]!, w0 * wz[a]! + u * wz[b]! + w2 * wz[c]!).applyMatrix4(toHead);
          if (v.y * mm > -240 && Math.abs(v.x * mm) < 75) neckPoints.push(v.x * mm, v.y * mm, v.z * mm);
        }
      }
      paint(sx[a]!, sy[a]!, sz[a]!, sx[b]!, sy[b]!, sz[b]!, sx[c]!, sy[c]!, sz[c]!, k, material.side);
    }
  });

  for (let t = 0; t < wall.length; t += 9) {
    const s3: number[] = [];
    for (let k = 0; k < 3; k++) {
      v.set(wall[t + k * 3]!, wall[t + k * 3 + 1]!, wall[t + k * 3 + 2]!).applyMatrix4(headMesh.matrixWorld).project(camera);
      s3.push(((v.x + 1) / 2) * W - CUT.x, ((1 - v.y) / 2) * H - CUT.y, v.z);
    }
    paint(s3[0]!, s3[1]!, s3[2]!, s3[3]!, s3[4]!, s3[5]!, s3[6]!, s3[7]!, s3[8]!, WALL, THREE.DoubleSide);
  }
  // the body's px that no px of the body joins to the cut's edge
  const seen = new Uint8Array(n);
  const todo: number[] = [];
  const push = (x: number, y: number): void => {
    if (x < 0 || y < 0 || x >= CUT.w || y >= CUT.h) return;
    const i = y * CUT.w + x;
    if (kind[i] !== BODY || seen[i]) return;
    seen[i] = 1; todo.push(i);
  };
  for (let x = 0; x < CUT.w; x++) { push(x, 0); push(x, CUT.h - 1); }
  for (let y = 0; y < CUT.h; y++) { push(0, y); push(CUT.w - 1, y); }
  while (todo.length) { const i = todo.pop()!; const x = i % CUT.w, y = (i - x) / CUT.w; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
  let inside = 0;
  for (let i = 0; i < n; i++) if (kind[i] === BODY && !seen[i]) inside++;

  const dump: Record<string, unknown> = {};
  if (process.argv.includes("--dump")) {
    const hit: number[][] = [];
    for (let i = 0; i < n; i++) if (kind[i] === BODY && !seen[i]) {
      const x = i % CUT.w, y = (i - x) / CUT.w;
      v.set(((x + 0.5 + CUT.x) / W) * 2 - 1, 1 - ((y + 0.5 + CUT.y) / H) * 2, depth[i]!).unproject(camera).applyMatrix4(toHead);
      hit.push([x + CUT.x, y + CUT.y, +(v.x * mm).toFixed(1), +(v.y * mm).toFixed(1), +(v.z * mm).toFixed(1)]);
    }
    dump.bodyHits = hit;
    // every triangle of the head's draws that covers a body px inside the opening, culled or not
    const crossed: unknown[] = [];
    m.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
      let under = false;
      for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) under = true;
      if (!under) return;
      const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
      const parts = mesh.geometry.attributes._part;
      const np = mesh.geometry.attributes.position.count;
      const sx = new Float64Array(np), sy = new Float64Array(np), sz = new Float64Array(np);
      for (let i = 0; i < np; i++) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld).project(camera); sx[i] = ((v.x + 1) / 2) * W - CUT.x; sy[i] = ((1 - v.y) / 2) * H - CUT.y; sz[i] = v.z; }
      const index = mesh.geometry.index!;
      for (let t = 0; t < index.count; t += 3) {
        const a = index.getX(t), b = index.getX(t + 1), c = index.getX(t + 2);
        const area = (sx[b]! - sx[a]!) * (sy[c]! - sy[a]!) - (sy[b]! - sy[a]!) * (sx[c]! - sx[a]!);
        if (area === 0) continue;
        for (const h of hit) {
          const px = h[0]! - CUT.x + 0.5, py = h[1]! - CUT.y + 0.5;
          const w0 = ((sx[b]! - px) * (sy[c]! - py) - (sy[b]! - py) * (sx[c]! - px)) / area;
          const w1 = ((sx[c]! - px) * (sy[a]! - py) - (sy[c]! - py) * (sx[a]! - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const pk = parts ? Math.max(Math.round(parts.getX(a)), Math.round(parts.getX(b)), Math.round(parts.getX(c))) : 0;
          crossed.push({ px: [h[0], h[1]], draw: mesh.name, tri: t / 3, pts: [a, b, c], part: pk, facesEye: area < 0, side: material.side, z: +(w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!).toFixed(5), bodyZ: +depth[(h[1]! - CUT.y) * CUT.w + h[0]! - CUT.x]!.toFixed(5) });
        }
      }
    });
    dump.crossed = crossed;
    const scr: number[][] = [];
    for (let i = 0; i < headMesh.geometry.attributes.position!.count; i++) { headMesh.getVertexPosition(i, v); v.applyMatrix4(headMesh.matrixWorld).project(camera); scr.push([+(((v.x + 1) / 2) * W).toFixed(2), +(((1 - v.y) / 2) * H).toFixed(2), +v.z.toFixed(5)]); }
    dump.screen = scr;
    const rowsK: string[] = [];
    for (let y = 0; y < CUT.h; y++) { let r = ""; for (let x = 0; x < CUT.w; x++) { const k = kind[y * CUT.w + x]!; r += k < 0 ? " " : k === BODY ? (seen[y * CUT.w + x] ? "b" : "B") : String(k); } rowsK.push(r); }
    dump.kinds = rowsK;
    const eye = new THREE.Vector3(PLACE[0], PLACE[1], PLACE[2]).applyMatrix4(toHead);
    dump.eyeInHeadMm = [eye.x * mm, eye.y * mm, eye.z * mm].map((q) => +q.toFixed(1));
    const pts: number[][] = [];
    const pa = headMesh.geometry.attributes._part!;
    for (let i = 0; i < pa.count; i++) { const k = Math.round(pa.getX(i)); if (k >= 1 && k <= 5) { headMesh.getVertexPosition(i, v); pts.push([k, +(v.x * mm).toFixed(1), +(v.y * mm).toFixed(1), +(v.z * mm).toFixed(1)]); } }
    dump.piece = pts;
  }
  const px: Record<string, number> = {};
  for (let k = 0; k < NAMES.length; k++) px[NAMES[k]!] = 0;
  for (let i = 0; i < n; i++) if (kind[i]! >= 0) px[NAMES[kind[i]!]!]!++;
  // each point of the piece: does the body stand nearer the eye on the point's own line of sight
  const behind: Record<string, { points: number; inTheCut: number; behindTheBody: number }> = {};
  for (const p of piecePoints) {
    const row = (behind[NAMES[p.part]!] ??= { points: 0, inTheCut: 0, behindTheBody: 0 });
    row.points++;
    const x = Math.floor(p.x), y = Math.floor(p.y);
    if (x < 0 || y < 0 || x >= CUT.w || y >= CUT.h) continue;
    row.inTheCut++;
    if (bodyDepth[y * CUT.w + x]! < p.z) row.behindTheBody++;
  }
  const out: Record<string, unknown> = { tier, face: faceName, mix, headDownDeg: +headDownDeg.toFixed(2), theFramesOwnHeadDownDeg: +framesOwnDown.toFixed(2), wallTried: wallDeg === null ? null : { atHeadDownDeg: wallDeg, beforeTheNeckMm: wallMm, triangles: wall.length / 9 }, pxNearestTheEyeInTheCut: px, bodyPxInsideTheOpening: inside, piecePointsBehindTheBodyFromTheSeat: behind };
  if (process.argv.includes("--dump")) out.dump = dump;
  if (neck) {
    const rows: [number, [number, number][]][] = [];
    let top = -Infinity;
    for (let i = 0; i < neckPoints.length; i += 3) if (Math.abs(neckPoints[i]!) < 40 && neckPoints[i + 2]! > -80) top = Math.max(top, neckPoints[i + 1]!);
    for (let y = -60; y >= -180; y -= 10) {
      const row: [number, number][] = [];
      for (let x = 0; x <= 60; x += 10) {
        let z = -Infinity;
        for (let i = 0; i < neckPoints.length; i += 3) if (Math.abs(neckPoints[i + 1]! - y) < 5 && Math.abs(Math.abs(neckPoints[i]!) - x) < 2) z = Math.max(z, neckPoints[i + 2]!);
        if (z > -Infinity) row.push([x, +z.toFixed(1)]);
      }
      rows.push([y, row]);
    }
    out.neckInTheHeadsFrame = { topMm: +top.toFixed(1), frontByYMm: rows };
  }
  return out;
};

const tiers = (flag("tier", "rough,film") as string).split(",") as ("rough" | "film")[];
const faces = (flag("faces", "aaWidest") as string).split(",");
const down = flag("down") === null ? null : Number(flag("down"));
const wallDeg = flag("wall") === null ? null : Number(flag("wall"));
for (const tier of tiers) for (const f of faces) console.log(JSON.stringify(await count(tier, f, down, process.argv.includes("--neck"), wallDeg, Number(flag("wall-mm", "3")))));
