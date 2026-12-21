// THE MEN'S HAIR AS THE SHOP LEFT IT (the lead's B8061, B8117, B8136, Dec 15, 2026; kit/13-SHOP.md, section 5:
// "A strip of hair is gone where they pass: Donnie's mullet and mustache, Vince's slicked hair, the grey at the
// sides of Sal's head"; "Cut hair grows back. On Sal it grows a full head of luxurious hair").
//
// One call a draw, `applyHair(head, world.shop?.hair)`. It reads the flags and strip mask of `ShopHair`, and writes a head
// only on the draw a flag of that man changed: a night no clippers and no tonic touch writes nothing, keeps no
// copy and leaves the head as its file has it (no rest look is changed by this file). Whatever it lays it takes
// off again from the copy it kept, so the tonic and a new night give back the file's own points and colours.
//
// What is laid, on the film head and the rough head alike (STATED numbers, metres, the head's own space):
//   Vince, vinceHairCut      clipped strips through his hair (`_PART` 6), sunk and paler
//   Donnie, donnieMulletCut  his hair under the lobes of his ears taken up to the nape
//   Donnie, mustache cut     his left half of the mustache: its paint turned to skin, its rise taken down
//   Sal, salSidesCut         the hair at the sides of his head: its paint turned to skin, its rise taken down
//   Sal, grown (not bald)    a shell of hair raised from his own scalp, on his head's own material
//   Sal, salNewHairCut       the clipped strips of that shell (middle only in older nights)
// Hair with a `_PART` of its own is found by it; hair that is paint alone is found by the masks of
// hair.regions.json (hair.regions.tool.py reads them from the heads' pictures). No mesh is hidden and no point
// of a face is moved but the mustache's and the sides' own.
import * as THREE from "three";
import type { ShopHair } from "../core/world";
import type { ManName } from "../game/events";
import type { Head } from "./head";
import regionsFile from "./hair.regions.json";

/** One change to a man's hair, as drawn. */
export type HairChange = "vince.strip" | "donnie.mullet" | "donnie.mustache" | "sal.sides" | "sal.grown" | "sal.grown.strip";

/** What of a man's hair is not as his file has it tonight, in the order it is laid. None: as the file. */
export const hairOf = (man: ManName, hair: Readonly<ShopHair> | null | undefined): HairChange[] => {
  if (!hair) return [];
  if (man === "Vince") return hair.vinceHairCut ? ["vince.strip"] : [];
  if (man === "Donnie") {
    const out: HairChange[] = [];
    if (hair.donnieMulletCut === true) out.push("donnie.mullet");
    if (!hair.donnieMustacheWhole) out.push("donnie.mustache");
    return out;
  }
  if (man !== "Sal") return [];
  if (!hair.salBald) return hair.salNewHairCut ? ["sal.grown", "sal.grown.strip"] : ["sal.grown"];
  return hair.salSidesCut ? ["sal.sides"] : [];
};

/** The shop's hair of the world a man's draw is given (his draw is typed by the face's world, which names no shop). */
export const shopHairOf = (world: object): Readonly<ShopHair> | undefined => (world as { shop?: { hair?: ShopHair } }).shop?.hair;

/** STATED (metres and shares; no measure of a headset). */
export const HAIR = {
  part: { skin: 0, hair: 6 },
  vince: { halfWidth: 0.03, flatHalfWidth: 0.017, depth: 0.02, toward: [0, 0.03, -0.09] as const, aboveY: -0.05, stubble: 0.35, paler: [3, 2.6, 2.5] as const },
  donnie: { mulletUnderY: -0.045, napeBand: 0.03, napeBehindZ: -0.03, napeOff: 0.003, mustacheIn: 0.0025, mustacheShade: 0.85 },
  sal: {
    sidesIn: 0.0015, sidesShade: 0.7, tintMost: 6,
    grown: { name: "hair_grown", side: 0.012, top: 0.024, quiff: 0.012, lift: 0.35, rim: 0.012, rimLeast: 0.08, comb: 0.0015, combPerM: 400 },
    strip: { flatHalfWidth: 0.016, halfWidth: 0.03, left: 0.0015, stubble: 0.55 },
  },
} as const;

interface RegionRow { points: number; sides?: string; scalp?: string; mustacheCut?: string; mustacheCutTint?: string; tintStep?: number; skinOverHair?: number[]; hairOverSkin?: number[] }
const REGIONS = (regionsFile as unknown as { men: Record<string, Record<string, RegionRow>> }).men;
/** The masks of a man's head by the paint, or null when the json has none for him or its count is not the mesh's. */
const regionOf = (head: Head, points: number): RegionRow | null => {
  const row = REGIONS[head.man.toLowerCase()]?.[head.set];
  return row && row.points === points ? row : null;
};
const bitsOf = (b64: string | undefined, points: number): Uint8Array | null => {
  if (!b64) return null;
  const raw = atob(b64);
  const out = new Uint8Array(points);
  for (let i = 0; i < points; i++) out[i] = ((raw.charCodeAt(i >> 3) >> (i & 7)) & 1) as 0 | 1;
  return out;
};
const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

interface KeptMesh { position: Float32Array; colorWas: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | null; color: THREE.BufferAttribute | null }
interface Kept { key: string; mask: number; meshes: Map<THREE.Mesh, KeptMesh>; grown: THREE.Mesh | null; grownMask: number; unlaid: string[] }
const kept = new WeakMap<Head, Kept>();

/** What is laid on this head now ("" as the file), and what was asked for that the head could not carry. */
export const hairShown = (head: Head): { key: string; unlaid: readonly string[]; grown: THREE.Mesh | null } => {
  const k = kept.get(head);
  return { key: k?.key ?? "", unlaid: k?.unlaid ?? [], grown: k?.grown?.visible ? k.grown : null };
};

const meshNamed = (head: Head, name: string): THREE.Mesh | null => {
  const o = head.root.getObjectByName(name) as THREE.Mesh | undefined;
  return o && o.isMesh ? o : null;
};
/** The mesh that carries the shapes and the `_PART` numbers: the node `head`. */
const headMeshOf = (head: Head): THREE.Mesh | null => meshNamed(head, "head") ?? head.skins[0]?.mesh ?? null;

/** Keeps a mesh's own points and colours the first time it is written, and gives it colours that can go over 1. */
const keep = (k: Kept, mesh: THREE.Mesh, colours: boolean): KeptMesh => {
  let m = k.meshes.get(mesh);
  const g = mesh.geometry;
  if (!m) {
    const p = g.getAttribute("position");
    const position = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { position[i * 3] = p.getX(i); position[i * 3 + 1] = p.getY(i); position[i * 3 + 2] = p.getZ(i); }
    m = { position, colorWas: null, color: null };
    k.meshes.set(mesh, m);
  }
  if (colours && !m.color) {
    const was = g.getAttribute("color") as THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined;
    if (was) {
      const size = was.itemSize;
      const now = new Float32Array(was.count * size);
      for (let i = 0; i < was.count; i++) for (let c = 0; c < size; c++) now[i * size + c] = was.getComponent(i, c);
      m.colorWas = was;
      m.color = new THREE.BufferAttribute(now, size);
      g.setAttribute("color", m.color);
    }
  }
  return m;
};

/** Every kept mesh back to the points and colours of its file. */
const restore = (k: Kept): void => {
  for (const [mesh, m] of k.meshes) {
    const g = mesh.geometry;
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setXYZ(i, m.position[i * 3]!, m.position[i * 3 + 1]!, m.position[i * 3 + 2]!);
    p.needsUpdate = true;
    if (m.colorWas) { g.setAttribute("color", m.colorWas); m.color = null; m.colorWas = null; }
  }
  if (k.grown) k.grown.visible = false;
};

const tint = (m: KeptMesh, i: number, r: number, g: number, b: number): void => {
  if (!m.color) return;
  m.color.setX(i, m.color.getX(i) * r);
  m.color.setY(i, m.color.getY(i) * g);
  m.color.setZ(i, m.color.getZ(i) * b);
};

/** Vince: the clipped points sink toward the middle of his skull and pale. */
const layVinceStrip = (k: Kept, head: Head, mask: number): boolean => {
  const mesh = headMeshOf(head);
  const part = mesh?.geometry.getAttribute("_part");
  if (!mesh || !part) return false;
  const m = keep(k, mesh, true);
  const p = mesh.geometry.getAttribute("position");
  const v = HAIR.vince;
  // His hair's paint is lit to the stubbled skin of his own forehead (the json's measure), or `paler` with no measure.
  const over = regionOf(head, p.count)?.skinOverHair;
  const to = over ? [over[0]! * v.stubble, over[1]! * v.stubble, over[2]! * v.stubble] : v.paler;
  let moved = 0;
  for (let i = 0; i < p.count; i++) {
    if (Math.round(part.getX(i)) !== HAIR.part.hair) continue;
    const x = m.position[i * 3]!, y = m.position[i * 3 + 1]!, z = m.position[i * 3 + 2]!;
    if (y < v.aboveY) continue;
    // B15458: use the saved scalp, never x after a previous cut. The side on
    // this sign complements the old middle fade (half strength at 23.5 mm).
    const taper = smooth(v.flatHalfWidth, v.halfWidth, Math.abs(x));
    const side = (mask & (x < 0 ? 2 : 4)) !== 0;
    const w = mask & 1 ? (side ? 1 : 1 - taper) : (side ? taper : 0);
    if (w <= 0) continue;
    const dx = v.toward[0] - x, dy = v.toward[1] - y, dz = v.toward[2] - z;
    const len = Math.hypot(dx, dy, dz) || 1;
    const by = Math.min(v.depth * w, len * 0.5) / len;
    p.setXYZ(i, x + dx * by, y + dy * by, z + dz * by);
    tint(m, i, 1 + (to[0]! - 1) * w, 1 + (to[1]! - 1) * w, 1 + (to[2]! - 1) * w);
    moved++;
  }
  return moved > 0;
};

/** Donnie: his hair under the lobes of his ears goes up to the skin of his nape (the nearest skin at that height). */
const layDonnieMullet = (k: Kept, head: Head, mask: number): boolean => {
  const skinMesh = headMeshOf(head);
  const skinPart = skinMesh?.geometry.getAttribute("_part");
  if (!skinMesh || !skinPart) return false;
  const hairMesh = meshNamed(head, "hair");
  const mesh = hairMesh ?? skinMesh;
  const d = HAIR.donnie;
  // The skin he could be cut back to: the band of his nape and the back of his skull at the line.
  const sp = skinMesh.geometry.getAttribute("position");
  const skinKept = k.meshes.get(skinMesh)?.position;
  const nape: number[] = [];
  for (let i = 0; i < sp.count; i++) {
    if (Math.round(skinPart.getX(i)) !== HAIR.part.skin) continue;
    const y = skinKept ? skinKept[i * 3 + 1]! : sp.getY(i), z = skinKept ? skinKept[i * 3 + 2]! : sp.getZ(i);
    if (Math.abs(y - d.mulletUnderY) > d.napeBand || z > d.napeBehindZ) continue;
    nape.push(skinKept ? skinKept[i * 3]! : sp.getX(i), y, z);
  }
  if (nape.length === 0) return false;
  const m = keep(k, mesh, false);
  const p = mesh.geometry.getAttribute("position");
  let moved = 0;
  for (let i = 0; i < p.count; i++) {
    if (!hairMesh && Math.round(skinPart.getX(i)) !== HAIR.part.hair) continue;
    const x = m.position[i * 3]!, y = m.position[i * 3 + 1]!, z = m.position[i * 3 + 2]!;
    if (y >= d.mulletUnderY) continue;
    // Original node X, not the nape position left by the previous pass.
    // DONNIE_MULLET_BOX_M in shop/hears.ts: centre -0.3 mm, half-width 128.2 mm.
    const dx = x + .0003;
    const patch = Math.abs(dx) < .1282 / 3 ? 1 : dx < 0 ? 2 : 4;
    if (!(mask & patch)) continue;
    let best = Infinity, bx = 0, by = 0, bz = 0;
    for (let j = 0; j < nape.length; j += 3) {
      const ex = nape[j]! - x, ey = nape[j + 1]! - d.mulletUnderY, ez = nape[j + 2]! - z;
      const dist = ex * ex + ey * ey + ez * ez;
      if (dist < best) { best = dist; bx = nape[j]!; by = nape[j + 1]!; bz = nape[j + 2]!; }
    }
    // A little off the skin, on the side the hair was.
    const ox = x - bx, oy = d.mulletUnderY - by, oz = z - bz;
    const len = Math.hypot(ox, oy, oz) || 1;
    p.setXYZ(i, bx + (ox / len) * d.napeOff, by + (oy / len) * d.napeOff, bz + (oz / len) * d.napeOff);
    moved++;
  }
  return moved > 0;
};

/** A masked patch of painted hair turned to skin and taken down along its own normals. */
const layPaintCut = (k: Kept, head: Head, mask: "mustacheCut" | "sides", inM: number, shade: number, sides = 6): boolean => {
  const mesh = headMeshOf(head);
  if (!mesh) return false;
  const p = mesh.geometry.getAttribute("position");
  const row = regionOf(head, p.count);
  const bits = bitsOf(row?.[mask], p.count);
  const over = row?.skinOverHair;
  if (!bits || !over) return false;
  const m = keep(k, mesh, true);
  const n = mesh.geometry.getAttribute("normal");
  const most = HAIR.sal.tintMost;
  const r = Math.min(most, over[0]! * shade), g = Math.min(most, over[1]! * shade), b = Math.min(most, over[2]! * shade);
  // A point's own tint where the json states one (the mustache: its paint is not one darkness), else the patch's.
  const own = mask === "mustacheCut" && row?.mustacheCutTint && row.tintStep ? atob(row.mustacheCutTint) : null;
  const step = row?.tintStep ?? 1;
  let moved = 0;
  for (let i = 0; i < p.count; i++) {
    if (!bits[i]) continue;
    if (mask === "sides" && !(sides & (m.position[i * 3]! < 0 ? 2 : 4))) continue;
    if (n) p.setXYZ(i, m.position[i * 3]! - n.getX(i) * inM, m.position[i * 3 + 1]! - n.getY(i) * inM, m.position[i * 3 + 2]! - n.getZ(i) * inM);
    if (own && own.length >= (moved + 1) * 3) tint(m, i, (own.charCodeAt(moved * 3) / step) * shade, (own.charCodeAt(moved * 3 + 1) / step) * shade, (own.charCodeAt(moved * 3 + 2) / step) * shade);
    else tint(m, i, r, g, b);
    moved++;
  }
  return moved > 0;
};

/** Sal's new hair: his own scalp's triangles raised into a shell, thin at its rim, on his head's material. */
const laySalGrown = (k: Kept, head: Head, mask: number): boolean => {
  const mesh = headMeshOf(head);
  if (!mesh) return false;
  const g = mesh.geometry;
  const p = g.getAttribute("position");
  const row = regionOf(head, p.count);
  const scalp = bitsOf(row?.scalp, p.count);
  const sides = bitsOf(row?.sides, p.count);
  const index = g.getIndex();
  const n = g.getAttribute("normal");
  if (!row || !scalp || !index || !n || !row.hairOverSkin) return false;
  if (!k.grown || k.grownMask !== mask) {
    const rest = k.meshes.get(mesh)?.position;
    const at = (i: number, c: 0 | 1 | 2): number => (rest ? rest[i * 3 + c]! : c === 0 ? p.getX(i) : c === 1 ? p.getY(i) : p.getZ(i));
    // The shell's own points, and its triangles: those of the scalp whose three corners are all scalp.
    const own = new Int32Array(p.count).fill(-1);
    const from: number[] = [];
    const tris: number[] = [];
    const rim = new Uint8Array(p.count);
    for (let t = 0; t < index.count; t += 3) {
      const a = index.getX(t), b = index.getX(t + 1), c = index.getX(t + 2);
      if (scalp[a] && scalp[b] && scalp[c]) {
        for (const i of [a, b, c]) if (own[i]! < 0) { own[i] = from.length; from.push(i); }
        tris.push(own[a]!, own[b]!, own[c]!);
      } else {
        rim[a] = rim[b] = rim[c] = 1;
      }
    }
    if (tris.length === 0) return false;
    // How far each point of the shell is from its rim, along the shell's own edges.
    // Only as far as the rim's own width is asked: past it a point is as far as any (Infinity).
    const h = HAIR.sal.grown, s = HAIR.sal.strip;
    const base = new Float32Array(from.length * 3);
    for (let j = 0; j < from.length; j++) { base[j * 3] = at(from[j]!, 0); base[j * 3 + 1] = at(from[j]!, 1); base[j * 3 + 2] = at(from[j]!, 2); }
    const far = new Float32Array(from.length).fill(Infinity);
    for (let j = 0; j < from.length; j++) if (rim[from[j]!]) far[j] = 0;
    const edges = new Float32Array(tris.length);
    for (let t = 0; t < tris.length; t += 3) {
      for (let e = 0; e < 3; e++) {
        const a = tris[t + e]! * 3, b = tris[t + ((e + 1) % 3)]! * 3;
        edges[t + e] = Math.hypot(base[a]! - base[b]!, base[a + 1]! - base[b + 1]!, base[a + 2]! - base[b + 2]!);
      }
    }
    for (let pass = 0, changed = true; changed && pass < 96; pass++) {
      changed = false;
      for (let t = 0; t < tris.length; t += 3) {
        for (let e = 0; e < 3; e++) {
          const a = tris[t + e]!, b = tris[t + ((e + 1) % 3)]!;
          const len = edges[t + e]!;
          if (far[a]! + len < far[b]! && far[a]! < h.rim) { far[b] = far[a]! + len; changed = true; }
          if (far[b]! + len < far[a]! && far[b]! < h.rim) { far[a] = far[b]! + len; changed = true; }
        }
      }
    }
    const uv = g.getAttribute("uv");
    const colorWas = k.meshes.get(mesh)?.colorWas ?? (g.getAttribute("color") as THREE.BufferAttribute | undefined) ?? null;
    const position = new Float32Array(from.length * 3);
    const colour = new Float32Array(from.length * 3);
    const uvs = uv ? new Float32Array(from.length * 2) : null;
    const dark = row.hairOverSkin;
    for (let j = 0; j < from.length; j++) {
      const i = from[j]!;
      const x = base[j * 3]!, y = base[j * 3 + 1]!, z = base[j * 3 + 2]!;
      const up = smooth(-0.02, 0.09, y);
      const rise = Number.isFinite(far[j]!) ? Math.max(h.rimLeast, smooth(0, h.rim, far[j]!)) : 1;
      let tall = rise * (h.side + h.top * up + h.quiff * up * smooth(-0.05, 0.05, z) + h.comb * Math.sin(x * h.combPerM));
      // B15438: use the rest scalp's x, not the raised point or the turned head.
      // Each side complements the original middle taper. Adjacent cuts leave no ridge.
      const middle = (mask & 1) !== 0;
      const side = (mask & (x < 0 ? 2 : 4)) !== 0;
      const taper = smooth(s.flatHalfWidth, s.halfWidth, Math.abs(x));
      const cut = middle ? (side ? 1 : 1 - taper) : (side ? taper : 0);
      tall = tall + (Math.min(tall, s.left) - tall) * cut;
      let dx = n.getX(i), dy = n.getY(i) + h.lift * up, dz = n.getZ(i);
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len; dy /= len; dz /= len;
      position[j * 3] = x + dx * tall; position[j * 3 + 1] = y + dy * tall; position[j * 3 + 2] = z + dz * tall;
      // Skin's paint is darkened to his hair's; where the paint is his hair already it is left. The strip is stubble.
      const painted = sides?.[i] === 1;
      for (let c = 0; c < 3; c++) {
        const base = colorWas ? colorWas.getComponent(i, c) : 1;
        const hairTint = painted ? 1 : dark[c]!;
        const stubble = painted ? Math.min(HAIR.sal.tintMost, (row.skinOverHair?.[c] ?? 1) * s.stubble) : s.stubble;
        colour[j * 3 + c] = base * (hairTint + (stubble - hairTint) * cut);
      }
      if (uvs && uv) { uvs[j * 2] = uv.getX(i); uvs[j * 2 + 1] = uv.getY(i); }
    }
    const made = new THREE.BufferGeometry();
    made.setAttribute("position", new THREE.BufferAttribute(position, 3));
    made.setAttribute("color", new THREE.BufferAttribute(colour, 3));
    if (uvs) made.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    made.setIndex(tris);
    made.computeVertexNormals();
    made.computeBoundingSphere();
    made.computeBoundingBox();
    if (k.grown) {
      k.grown.geometry.dispose();
      k.grown.geometry = made;
    } else {
      k.grown = new THREE.Mesh(made, mesh.material);
      k.grown.name = h.name;
      k.grown.castShadow = mesh.castShadow;
      k.grown.receiveShadow = mesh.receiveShadow;
      k.grown.layers.mask = mesh.layers.mask;
      k.grown.renderOrder = mesh.renderOrder;
      mesh.add(k.grown);
    }
    // Which point of his head each point of the shell was raised from (a test reads it).
    k.grown.userData.fromPoints = from;
    k.grownMask = mask;
  }
  k.grown.material = mesh.material;
  k.grown.visible = true;
  return true;
};

const lay = (k: Kept, head: Head, change: HairChange, mask: number): boolean => {
  switch (change) {
    case "vince.strip": return layVinceStrip(k, head, mask);
    case "donnie.mullet": return layDonnieMullet(k, head, mask);
    case "donnie.mustache": return layPaintCut(k, head, "mustacheCut", HAIR.donnie.mustacheIn, HAIR.donnie.mustacheShade);
    case "sal.sides": return layPaintCut(k, head, "sides", HAIR.sal.sidesIn, HAIR.sal.sidesShade, mask);
    case "sal.grown":
    case "sal.grown.strip": return laySalGrown(k, head, mask);
  }
};

/**
 * Puts the shop's hair on a head. Writes only when what this man's flags ask for is not what the head shows;
 * returns whether it wrote. With no flag of his changed since his file was loaded it keeps nothing and writes nothing.
 */
export const applyHair = (head: Head, hair: Readonly<ShopHair & { vinceHairMask?: number }> | null | undefined): boolean => {
  const wanted = hairOf(head.man, hair);
  const key = wanted.join("+");
  // Keep hairShown's public key stable. Unlocated cuts retain each man's original shape.
  let mask = 0;
  const vince = key === "vince.strip";
  const mullet = wanted.includes("donnie.mullet");
  const grownStrip = wanted.includes("sal.grown.strip");
  if (key === "sal.sides") {
    const bits = hair?.salSidesMask;
    mask = bits === 2 || bits === 4 ? bits : 6;
  } else if (vince || mullet || grownStrip) {
    const legacy = mullet ? 7 : 1;
    const bits = (mullet ? hair?.donnieMulletMask : vince ? hair?.vinceHairMask : hair?.salNewHairMask) ?? legacy;
    mask = Number.isInteger(bits) && bits >= 1 && bits <= 7 ? bits : legacy;
  }
  let k = kept.get(head);
  if (!k) {
    if (key === "") return false;
    k = { key: "", mask: 0, meshes: new Map(), grown: null, grownMask: 0, unlaid: [] };
    kept.set(head, k);
  }
  if (k.key === key && k.mask === mask) {
    // His new hair wears whatever his head wears now (the marks' paint may have changed the head's material).
    if (k.grown?.visible) {
      const mesh = k.grown.parent as THREE.Mesh | null;
      if (mesh && k.grown.material !== mesh.material) k.grown.material = mesh.material;
    }
    return false;
  }
  restore(k);
  k.unlaid = [];
  // "sal.grown.strip" is the grown shell with its strip: one lay, not two.
  const steps = grownStrip ? wanted.filter((c) => c !== "sal.grown") : wanted;
  for (const change of steps) if (!lay(k, head, change, mask)) k.unlaid.push(change);
  for (const [mesh, m] of k.meshes) {
    const g = mesh.geometry;
    g.getAttribute("position").needsUpdate = true;
    if (m.color) m.color.needsUpdate = true;
    g.computeBoundingSphere();
    g.computeBoundingBox();
  }
  k.key = key;
  k.mask = mask;
  return true;
};
