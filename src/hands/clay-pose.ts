// Shared clay-hand poser: drives the 25-joint sculpted clay hand GLB directly from the exact
// joint kinematics in `src/hands/skeleton.ts` (`HAND`, `shownCurls`, `fingerAdductAngle`,
// `thumbJointAngles`). Imported by both the game and the look bench so every bench shot is a pose
// the game itself can make, with 0.00 mm tip error on every shot (zero bench-only modes).
// Uses `import type` for Three.js so `src/hands/` stays runtime-free of Three.js outside `draw.ts`.
import type * as THREE from "three";
import type { FiveFingers, HandSide, Pose, Vec3 } from "../core/world";
import { THUMB_SIDE, fingerAdductAngle, fingerChain, fingerJointAngles, shownCurls, thumbChain, thumbJointAngles } from "./skeleton";
import { qSafe } from "./math";
import { CUFF, SLEEVE as ARM, SLEEVE_SHUTTER, SLEEVE_THIN_GLSL, SLEEVE_TILE, SLEEVE_TILE_GLSL, SLEEVE_WEAVE_GLSL, armAimDrawn, sleeveTileStretch, type ArmPose, type SleeveTileOf } from "./sleeve";
import { cuffRide } from "./watch-seat";

export const CLAY_FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;

export interface ClayHandRig {
  root: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  restQ: Record<string, THREE.Quaternion>;
  /**
   * The bone the sleeve follows (the cuff, its button, the watch): the bend of the wrist. Not one of the hand's 25
   * joints, so it is kept out of `bones`. Absent on a root with no wrist bone or no skinned mesh.
   */
  forearm?: { bone: THREE.Bone; restQ: THREE.Quaternion; restP: THREE.Vector3 };
  /**
   * The sleeve's ring at the elbow and its upper-arm piece (sleeve.ts, armAim): made with the forearm, and kept out
   * of `bones` like it.
   */
  elbow?: { bone: THREE.Bone; restQ: THREE.Quaternion; restP: THREE.Vector3 };
  upperArm?: { bone: THREE.Bone; restQ: THREE.Quaternion; restP: THREE.Vector3; restS?: THREE.Vector3 };
  /**
   * A trial (sleeve.ts, SLEEVE.weaveAgain): the stretch of the piece above the elbow as the hand's own cloth
   * materials read it, and the picture's rate along the built arm (per metre) for each material that was given the
   * rule. Set with the pose; 1 inside the arm's reach.
   */
  sleeveWeave?: { stretch: { value: number }; perM: Record<string, number> };
  /**
   * A trial (sleeve.ts, SLEEVE_TILE): the rough hand's sleeve above the elbow drawn from a tile of plain denim. The
   * stretch of that piece as the hand's own material reads it (set with the pose; 1 inside the arm's reach), the
   * sheet's place along the forearm as the mesh lays it (v = v0 + perM * metres up the arm) and the tile itself.
   */
  sleeveTile?: { stretch: { value: number }; v0: number; perM: number; tile: { value: THREE.Texture }; pull: number };
  /**
   * The cuff's band with its button, which rides back up the forearm when the watch is turned to the eyes
   * (watch-seat.ts, cuffRide): made with the forearm, and kept out of `bones` like it. It hangs on the forearm's
   * bone at no offset and no turn; `up` is one metre up the arm in that bone's own frame.
   */
  cuff?: { bone: THREE.Bone; up: THREE.Vector3 };
  /**
   * The hand's own watch case and face (the left hand's; absent on a hand with none): the meshes that are only that,
   * and the one-mesh hands whose case is the last triangles of what the main pass draws (showClayWatch).
   */
  watch?: { meshes: THREE.Object3D[]; folded: THREE.BufferGeometry[]; shown: boolean };
}

interface ClayScratch {
  axis: THREE.Vector3;
  qDeltaWorld: THREE.Quaternion;
  qParentW: THREE.Quaternion;
  qBoneW: THREE.Quaternion;
  invRoot: THREE.Matrix4;
  wp: THREE.Vector3;
}

const rigScratch = new WeakMap<ClayHandRig, ClayScratch>();

const getScratch = (rig: ClayHandRig): ClayScratch => {
  let s = rigScratch.get(rig);
  if (!s) {
    const V = rig.root.position.constructor as new () => THREE.Vector3;
    const Q = rig.root.quaternion.constructor as new () => THREE.Quaternion;
    const M = rig.root.matrixWorld.constructor as new () => THREE.Matrix4;
    s = {
      axis: new V(),
      qDeltaWorld: new Q(),
      qParentW: new Q(),
      qBoneW: new Q(),
      invRoot: new M(),
      wp: new V(),
    };
    rigScratch.set(rig, s);
  }
  return s;
};

/**
 * Captures the rest-pose bone map and quaternions of a loaded clay-hand GLB root,
 * precomputes finite geometry bounds, enables shadow casting/receiving on every mesh,
 * and disables frustum culling on every hand/watch mesh (skinned or bone-attached) so
 * bone-deformed hands, cuffs, and the left wrist watch never falsely pop out in VR.
 *
 * Whether the small parts (the nails, the cuff's button and the watch's three parts) cast a shadow is the tier's, and
 * the hand's own file says which tier it is (`isRoughHand`): a film hand's small parts cast, a rough hand's do not.
 * No caller has to say so, and none can forget to (B416, 2). `smallShadows` overrides it for a bench that asks.
 * With them off the clay and the cuff still cast, each small part costs one draw a frame, not two (it is left out of
 * the lamp's shadow map), and every mesh still receives shadow.
 */
export const SMALL_PARTS = /nail|button|watch/i;
/** The mesh a hand's file carries for the lamp's shadow pass alone (the rough tier): a coarser hand and the cuff. */
export const SHADOW_HAND = /_shadow/i;
/** What `_part` says of a vertex of the one-mesh hand (the rough tier), as `pipeline/blender/hands/build_hands.py` writes it. */
export const HAND_PART = { clay: 0, cuff: 1, nails: 2, button: 3, strap: 4, case: 5 } as const;

/**
 * The rough tier's hand is one mesh, and its file carries a second, coarser one for the lamp's shadow pass. The
 * renderer draws a mesh's own geometry in both passes, so the coarser hand is put into the first one's geometry,
 * after it: the main pass draws the first range, the shadow pass the second (`onBeforeShadow`, `onAfterShadow`).
 * The second mesh is taken out of the root. One draw in each pass. Returns whether a hand was folded so.
 * (The shadow hand has no nails, button or watch in it, so on such a hand `smallShadows` only says whether the
 * watch's face, the one part still a mesh of its own, casts.)
 * A root with no such mesh is left as it is; a pair that does not fit (other attributes, another skeleton) loses
 * the coarser mesh and the hand casts its own shadow.
 */
function foldShadowHand(root: THREE.Object3D): boolean {
  const found: THREE.SkinnedMesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh && SHADOW_HAND.test(m.name)) found.push(m);
  });
  let folded = false;
  for (const proxy of found) {
    const want = proxy.name.replace(SHADOW_HAND, "");
    let main: THREE.SkinnedMesh | undefined;
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh && m !== proxy && m.name === want) main = m;
    });
    proxy.parent?.remove(proxy);
    const pg = proxy.geometry;
    const done = (): void => {
      if (pg && typeof pg.dispose === "function") pg.dispose();
    };
    if (!main || !main.geometry || !pg) {
      done();
      continue;
    }
    const mg = main.geometry;
    if (mg.userData.shadowHand !== undefined) {
      done();
      folded = true;
      continue;
    }
    const names = Object.keys(mg.attributes);
    const mi = mg.getIndex();
    const pi = pg.getIndex();
    const fits =
      !!mi &&
      !!pi &&
      main.skeleton === proxy.skeleton &&
      names.length === Object.keys(pg.attributes).length &&
      names.every((n) => {
        const a = mg.getAttribute(n) as THREE.BufferAttribute;
        const b = pg.getAttribute(n) as THREE.BufferAttribute | undefined;
        return !!b && a.itemSize === b.itemSize && a.normalized === b.normalized && a.array.constructor === b.array.constructor && !(a as { isInterleavedBufferAttribute?: boolean }).isInterleavedBufferAttribute;
      });
    if (!fits || !mi || !pi) {
      done();
      continue;
    }
    const nMain = (mg.getAttribute("position") as THREE.BufferAttribute).count;
    const nProxy = (pg.getAttribute("position") as THREE.BufferAttribute).count;
    for (const n of names) {
      const a = mg.getAttribute(n) as THREE.BufferAttribute;
      const b = pg.getAttribute(n) as THREE.BufferAttribute;
      const Arr = a.array.constructor as new (n: number) => THREE.TypedArray;
      const all = new Arr(a.array.length + b.array.length);
      all.set(a.array, 0);
      all.set(b.array, a.array.length);
      const Attr = a.constructor as new (array: THREE.TypedArray, itemSize: number, normalized: boolean) => THREE.BufferAttribute;
      mg.setAttribute(n, new Attr(all, a.itemSize, a.normalized));
    }
    const Idx = (nMain + nProxy > 65535 ? Uint32Array : mi.array.constructor) as new (n: number) => THREE.TypedArray;
    const index = new Idx(mi.count + pi.count);
    for (let i = 0; i < mi.count; i++) index[i] = mi.getX(i);
    for (let i = 0; i < pi.count; i++) index[mi.count + i] = pi.getX(i) + nMain;
    const IdxAttr = mi.constructor as new (array: THREE.TypedArray, itemSize: number) => THREE.BufferAttribute;
    const range = { main: mi.count, shadow: pi.count };
    mg.setIndex(new IdxAttr(index, 1));
    mg.setDrawRange(0, range.main);
    mg.userData.shadowHand = range;
    mg.boundingBox = null;
    mg.boundingSphere = null;
    main.onBeforeShadow = () => mg.setDrawRange(range.main, range.shadow);
    // (the main pass's range is shorter while the hand's own watch case is left out: showClayWatch)
    main.onAfterShadow = () => mg.setDrawRange(0, (mg.userData.mainShown as number | undefined) ?? range.main);
    done();
    folded = true;
  }
  return folded;
}

/**
 * Whether a loaded hand is the rough tier's: its file is the one-mesh hand, whose vertices carry `_part`, or it brings
 * a coarser hand for the lamp's shadow pass. The film tier's file has neither (pipeline/blender/hands/build_hands.py).
 */
export function isRoughHand(root: THREE.Object3D): boolean {
  let rough = false;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (SHADOW_HAND.test(m.name) || m.geometry?.getAttribute?.("_part") !== undefined || m.geometry?.userData?.shadowHand !== undefined) rough = true;
  });
  return rough;
}

export function captureClayHandRest(root: THREE.Object3D, opts: { smallShadows?: boolean; sleeveTile?: THREE.Texture; sleeveTileOf?: SleeveTileOf } = {}): ClayHandRig {
  const rough = isRoughHand(root);
  foldShadowHand(root);
  const smallShadows = opts.smallShadows ?? !rough;
  const bones: Record<string, THREE.Bone> = {};
  const restQ: Record<string, THREE.Quaternion> = {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const bone = o as THREE.Bone;
    if (bone.isBone && bone.name !== FOREARM && bone.name !== ELBOW && bone.name !== UPPER_ARM && bone.name !== CUFF_BAND) {
      bones[bone.name] = bone;
      restQ[bone.name] = bone.quaternion.clone();
    }
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = smallShadows || !SMALL_PARTS.test(mesh.name);
      mesh.receiveShadow = true;
      const geo = mesh.geometry;
      if (geo) {
        if ((!geo.boundingBox || geo.boundingBox.isEmpty()) && typeof geo.computeBoundingBox === "function") geo.computeBoundingBox();
        if (
          (!geo.boundingSphere || !Number.isFinite(geo.boundingSphere.radius) || geo.boundingSphere.radius <= 0) &&
          typeof geo.computeBoundingSphere === "function"
        ) {
          geo.computeBoundingSphere();
        }
      }
      mesh.frustumCulled = false;
    }
  });
  const rig: ClayHandRig = { root, bones, restQ };
  splitForearm(rig);
  thinSleeveEnd(root);
  const weave = weaveAgain(root);
  if (weave) rig.sleeveWeave = weave;
  const tiled = opts.sleeveTile ? tileAgain(root, opts.sleeveTile, opts.sleeveTileOf ?? SLEEVE_TILE) : null;
  if (tiled) rig.sleeveTile = tiled;
  const watch = gatherWatch(root);
  if (watch) rig.watch = watch;
  return rig;
}

type Program = { vertexShader: string; fragmentShader: string; uniforms?: Record<string, { value: unknown }> };
type Compiled = { onBeforeCompile: (shader: Program, renderer: unknown) => void; customProgramCacheKey: () => string; userData: Record<string, unknown>; needsUpdate: boolean };
const MAIN = "void main() {";
const CLIP = "#include <clipping_planes_fragment>";

/**
 * The sleeve's end thins out to nothing (ruling B823; sleeve.ts, SLEEVE.thinM). Every material that draws a vertex
 * within thinM of the end cap is given the rule in its own programs: the lamp's shadow pass has its own material
 * and is not thinned. No shape, no file and no draw is added. A program without the two places the rule goes into
 * is an error thrown by name, not a sleeve drawn whole.
 */
function thinSleeveEnd(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const place = mesh.isMesh ? (mesh.geometry?.getAttribute?.("position") as THREE.BufferAttribute | undefined) : undefined;
    if (!place) return;
    let far = false;
    for (let i = 0; i < place.count && !far; i++) far = place.getZ(i) > ARM.endM - ARM.thinM;
    if (!far) return;
    for (const one of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const m = one as unknown as Compiled | undefined;
      if (!m || m.userData?.sleeveThin === SLEEVE_THIN_GLSL.key) continue;
      const before = m.onBeforeCompile;
      const key = m.customProgramCacheKey;
      m.onBeforeCompile = (shader, renderer) => {
        before?.call(m, shader, renderer);
        if (!shader.vertexShader.includes(MAIN) || !shader.fragmentShader.includes(MAIN) || !shader.fragmentShader.includes(CLIP)) {
          throw new Error(`hands: the sleeve's end cannot be thinned: the program of ${mesh.name || "a hand's mesh"} has no place for the rule. The arm's cut end is not drawn whole in its place.`);
        }
        // the sample's place in the shutter: one number for every material that carries the rule (sleeve.ts, SLEEVE_SHUTTER)
        (shader.uniforms ??= {})[SLEEVE_THIN_GLSL.shutterUniform] = SLEEVE_SHUTTER;
        shader.vertexShader = shader.vertexShader.replace(MAIN, `${SLEEVE_THIN_GLSL.vertexHead}\n${MAIN}\n\t${SLEEVE_THIN_GLSL.vertexBody}`);
        shader.fragmentShader = shader.fragmentShader.replace(MAIN, `${SLEEVE_THIN_GLSL.fragmentHead}\n${MAIN}`).replace(CLIP, `${CLIP}\n\t${SLEEVE_THIN_GLSL.fragmentBody}`);
      };
      m.customProgramCacheKey = () => `${key ? key.call(m) : ""}|${SLEEVE_THIN_GLSL.key}`;
      m.userData = m.userData ?? {};
      m.userData.sleeveThin = SLEEVE_THIN_GLSL.key;
      m.needsUpdate = true;
    }
  });
}

/**
 * A trial (the lead's B3882, 1; sleeve.ts, SLEEVE.weaveAgain): each material named there that draws the sleeve's
 * piece above the elbow is given the rule that lays its pictures again along that piece where it is drawn longer.
 * The picture's rate along the built arm is read from the mesh itself: the middle one of the second picture place's
 * changes over the built metres along the edges that run up the arm above the elbow's blend. Null where no material is named.
 */
function weaveAgain(root: THREE.Object3D): ClayHandRig["sleeveWeave"] | null {
  const stretch = { value: 1 };
  const perM: Record<string, number> = {};
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const place = mesh.isMesh ? (mesh.geometry?.getAttribute?.("position") as THREE.BufferAttribute | undefined) : undefined;
    const uv = mesh.isMesh ? (mesh.geometry?.getAttribute?.("uv") as THREE.BufferAttribute | undefined) : undefined;
    if (!place || !uv || SHADOW_HAND.test(mesh.name)) return;
    const from = ARM.forearmM + ARM.elbowBlendM;
    const index = mesh.geometry.getIndex?.();
    if (!index) return;
    // each triangle's edge that runs up the arm more than across it, above the elbow's blend: the picture place's
    // change over the built metres; the middle one of them all (an edge across a seam of the picture is far off it)
    const rates: number[] = [];
    for (let t = 0; t + 2 < index.count; t += 3) {
      for (let e = 0; e < 3; e++) {
        const i = index.getX(t + e), j = index.getX(t + ((e + 1) % 3));
        const dz = place.getZ(j) - place.getZ(i);
        if (!(place.getZ(i) > from) || !(place.getZ(j) > from) || Math.abs(dz) < 1e-4) continue;
        if (Math.abs(dz) < Math.hypot(place.getX(j) - place.getX(i), place.getY(j) - place.getY(i))) continue;
        rates.push((uv.getY(j) - uv.getY(i)) / dz);
      }
    }
    if (rates.length < 3) return;
    rates.sort((x, y) => x - y);
    const rate = rates[rates.length >> 1]!;
    for (const one of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const m = one as unknown as (Compiled & { name?: string }) | undefined;
      if (!m || !ARM.weaveAgain.test(m.name ?? "") || m.userData?.sleeveWeave !== undefined) continue;
      const before = m.onBeforeCompile;
      const key = m.customProgramCacheKey;
      m.onBeforeCompile = (shader, renderer) => {
        before?.call(m, shader, renderer);
        if (!shader.vertexShader.includes(MAIN) || !shader.vertexShader.includes(SLEEVE_WEAVE_GLSL.after)) {
          throw new Error(`hands: the sleeve's cloth cannot be laid again along its longer piece: the program of ${mesh.name || "a hand's mesh"} has no place for the rule.`);
        }
        (shader.uniforms ??= {})[SLEEVE_WEAVE_GLSL.uniform] = stretch;
        shader.vertexShader = shader.vertexShader
          .replace(MAIN, `${SLEEVE_WEAVE_GLSL.vertexHead}\n${MAIN}`)
          .replace(SLEEVE_WEAVE_GLSL.after, `${SLEEVE_WEAVE_GLSL.after}\n\t${SLEEVE_WEAVE_GLSL.vertexBody(rate)}`);
      };
      m.customProgramCacheKey = () => `${key ? key.call(m) : ""}|hands.sleeve-weave.${rate.toFixed(5)}`;
      m.userData = m.userData ?? {};
      m.userData.sleeveWeave = rate;
      m.needsUpdate = true;
      perM[m.name ?? ""] = rate;
    }
  });
  return Object.keys(perM).length ? { stretch, perM } : null;
}

/**
 * A trial (the lead's B3977 (4), B4001 (5); sleeve.ts, SLEEVE_TILE): the one-mesh hand's own material is given the
 * tile of plain denim and the rule that draws the sleeve above the elbow from it. The sheet's place along the arm is
 * read from the mesh itself: the straight line through the forearm's sleeve vertices (their second picture place
 * against their metres up the arm, least squares). Null where the hand is not the one-mesh hand.
 */
function tileAgain(root: THREE.Object3D, tile: THREE.Texture, of: SleeveTileOf): ClayHandRig["sleeveTile"] | null {
  const stretch = { value: 1 };
  const held = { value: tile };
  let out: ClayHandRig["sleeveTile"] | null = null;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const geo = mesh.isMesh ? mesh.geometry : undefined;
    const place = geo?.getAttribute?.("position") as THREE.BufferAttribute | undefined;
    const uv = geo?.getAttribute?.("uv") as THREE.BufferAttribute | undefined;
    const part = geo?.getAttribute?.("_part") as THREE.BufferAttribute | undefined;
    if (!place || !uv || SHADOW_HAND.test(mesh.name)) return;
    // the one-mesh hand's sleeve is the vertices of its part; a sleeve that is a mesh of its own (no part named for
    // the tile) is the mesh whose material is the cloth's (sleeve.ts, SLEEVE.weaveAgain)
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (of.part === null ? !!part || !materials.some((m) => ARM.weaveAgain.test((m as { name?: string } | undefined)?.name ?? "")) : !part) return;
    // the forearm's sleeve: above the cuff's band and below the elbow's blend
    let n = 0, sz = 0, sv = 0, szz = 0, szv = 0;
    for (let i = 0; i < place.count; i++) {
      const z = place.getZ(i);
      if ((part && Math.round(part.getX(i)) !== of.part) || !(z > SLEEVE_TILE_FOREARM[0]) || !(z < SLEEVE_TILE_FOREARM[1])) continue;
      const v = uv.getY(i);
      n++; sz += z; sv += v; szz += z * z; szv += z * v;
    }
    const spread = n * szz - sz * sz;
    if (n < 8 || !(spread > 1e-9)) return;
    const perM = (n * szv - sz * sv) / spread;
    const v0 = (sv - perM * sz) / n;
    for (const one of materials) {
      const m = one as unknown as (Compiled & { name?: string }) | undefined;
      if (!m || m.userData?.sleeveTile !== undefined) continue;
      const before = m.onBeforeCompile;
      const key = m.customProgramCacheKey;
      m.onBeforeCompile = (shader, renderer) => {
        before?.call(m, shader, renderer);
        if (!shader.vertexShader.includes(MAIN) || !shader.vertexShader.includes(SLEEVE_TILE_GLSL.after) || !shader.fragmentShader.includes(MAIN) || !shader.fragmentShader.includes(SLEEVE_TILE_GLSL.fragmentBefore)) {
          throw new Error(`hands: the sleeve's tile cannot be drawn: the program of ${mesh.name || "a hand's mesh"} has no place for the rule.`);
        }
        (shader.uniforms ??= {})[SLEEVE_TILE_GLSL.stretchUniform] = stretch;
        shader.uniforms[SLEEVE_TILE_GLSL.tileUniform] = held;
        shader.vertexShader = shader.vertexShader
          .replace(MAIN, `${SLEEVE_TILE_GLSL.vertexHead(of)}\n${MAIN}`)
          .replace(SLEEVE_TILE_GLSL.after, `${SLEEVE_TILE_GLSL.after}\n\t${SLEEVE_TILE_GLSL.vertexBody(v0, perM, of)}`);
        shader.fragmentShader = shader.fragmentShader
          .replace(MAIN, `${SLEEVE_TILE_GLSL.fragmentHead}\n${MAIN}`)
          .replace(SLEEVE_TILE_GLSL.fragmentBefore, `${SLEEVE_TILE_GLSL.fragmentBody}\n\t${SLEEVE_TILE_GLSL.fragmentBefore}`);
      };
      m.customProgramCacheKey = () => `${key ? key.call(m) : ""}|hands.sleeve-tile.${of.file}.${of.fine.toFixed(4)}.${v0.toFixed(6)}.${perM.toFixed(6)}`;
      m.userData = m.userData ?? {};
      m.userData.sleeveTile = perM;
      m.needsUpdate = true;
      out = { stretch, v0, perM, tile: held, pull: of.pull };
    }
  });
  return out;
}
/** Metres up the arm between which the forearm's sleeve vertices are read for the sheet's rate (tileAgain). */
const SLEEVE_TILE_FOREARM = [0.06, 0.25] as const;

/** The hand's own watch case and face among its meshes. The strap is not one of them: it stays (ruling B561, 3). */
const WATCH_CASE = /watch_(case|dial)/i;

/**
 * Finds the hand's own watch case and face, so that they can be left out while the page draws the one watch the
 * player reads (showClayWatch). On the film tier they are meshes of their own. On the rough tier the face is a mesh
 * and the case is vertices of the one-mesh hand (`_part` 5, HAND_PART.case): its triangles are put last in the range
 * the main pass draws, in their own order, so that a shorter range leaves them out. Still one draw; nothing a frame
 * shows changes until the range is shortened. Null where the hand has no watch.
 */
function gatherWatch(root: THREE.Object3D): ClayHandRig["watch"] | null {
  const meshes: THREE.Object3D[] = [];
  const folded: THREE.BufferGeometry[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || SHADOW_HAND.test(m.name)) return;
    if (WATCH_CASE.test(m.name)) {
      meshes.push(m);
      return;
    }
    const geo = m.geometry;
    const part = geo?.getAttribute?.("_part") as THREE.BufferAttribute | undefined;
    const index = geo?.getIndex?.();
    if (!part || !index) return;
    if (typeof geo.userData.watchCase === "number") {
      if (geo.userData.watchCase > 0) folded.push(geo);
      return;
    }
    const main = Math.min(index.count, (geo.userData.shadowHand as { main: number } | undefined)?.main ?? index.count);
    const isCase = (i: number): boolean => Math.round(part.getX(index.getX(i))) === HAND_PART.case;
    const keep: number[] = [];
    const last: number[] = [];
    for (let t = 0; t + 2 < main; t += 3) {
      const to = isCase(t) && isCase(t + 1) && isCase(t + 2) ? last : keep;
      to.push(index.getX(t), index.getX(t + 1), index.getX(t + 2));
    }
    geo.userData.watchCase = last.length;
    if (last.length === 0) return;
    const all = keep.concat(last);
    for (let i = 0; i < all.length; i++) index.setX(i, all[i]!);
    index.needsUpdate = true;
    folded.push(geo);
  });
  return meshes.length + folded.length > 0 ? { meshes, folded, shown: true } : null;
}

/**
 * Draws or leaves out the hand's own watch case and face (the strap is always drawn). One watch only (ruling B561,
 * 3): src/hands/built.ts leaves them out while the page draws its watch (watch-seat.ts, pageWatchDrawn). A hand with
 * no watch is left as it is.
 */
export function showClayWatch(rig: ClayHandRig, shown: boolean): void {
  const w = rig.watch;
  if (!w || w.shown === shown || disposedClayRigs.has(rig)) return;
  w.shown = shown;
  for (const m of w.meshes) m.visible = shown;
  for (const geo of w.folded) {
    const index = geo.getIndex();
    if (!index) continue;
    const main = Math.min(index.count, (geo.userData.shadowHand as { main: number } | undefined)?.main ?? index.count);
    const drawn = main - (shown ? 0 : (geo.userData.watchCase as number));
    geo.userData.mainShown = drawn;
    geo.setDrawRange(0, drawn);
  }
}

/** The name of the bone the sleeve follows. */
const FOREARM = "forearm";
/** The names of the bones the sleeve's elbow and its upper-arm piece follow (ruling B732, 3). */
const ELBOW = "elbow";
const UPPER_ARM = "upper-arm";
const CUFF_BAND = "cuff-band";
const smoothStep = (k: number): number => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};
/** One metre up the arm (the hand's +z), in the forearm bone's own frame at rest: the way the band rides. */
/**
 * The upper-arm bone drawn longer by `stretch` along the built arm's line (the hand's own +z at rest). The bone's rest
 * turn puts that line on one of the bone's own axes; a bone whose rest does not is an error thrown by name, not a
 * sleeve drawn short.
 */
const stretchUpTheArm = (bone: THREE.Bone, restQ: THREE.Quaternion, restS: THREE.Vector3, stretch: number): void => {
  bone.scale.copy(restS);
  if (!(stretch > 1) || !Number.isFinite(stretch)) return;
  const line = restS.clone().set(0, 0, 1).applyQuaternion(restQ.clone().invert());
  const axis = Math.abs(line.x) > 0.9999 ? 0 : Math.abs(line.y) > 0.9999 ? 1 : Math.abs(line.z) > 0.9999 ? 2 : -1;
  if (axis < 0) throw new Error(`hands: the sleeve's piece above the elbow cannot be drawn longer: the bone ${bone.name || "upper-arm"} does not carry the arm's line on one of its own axes (${line.toArray().map((x) => x.toFixed(4)).join(", ")}).`);
  bone.scale.setComponent(axis, restS.getComponent(axis) * stretch);
};
const upTheArm = (forearm: THREE.Bone): THREE.Vector3 =>
  forearm.position.clone().set(0, 0, 1).applyQuaternion(forearm.quaternion.clone().invert()).divide(forearm.scale);
/** Is this vertex the cuff's cloth or its button (not the watch, which stays on the arm)? */
const cuffVertex = (mesh: THREE.Mesh, part: THREE.BufferAttribute | undefined, i: number): "cloth" | "button" | null => {
  if (part) {
    const which = Math.round(part.getX(i));
    return which === HAND_PART.cuff ? "cloth" : which === HAND_PART.button ? "button" : null;
  }
  const name = `${mesh.name} ${mesh.geometry.name}`;
  if (/watch/i.test(name)) return null;
  return /button/i.test(name) ? "button" : /cuff/i.test(name) ? "cloth" : null;
};
/**
 * The cuff's lip as the file has it: how far up the arm from the wrist the cloth begins, by the angle round the arm
 * (0 at the back of the arm, where the built lip dips back up the arm over the watch), metres.
 */
function cuffLip(meshes: THREE.Mesh[]): { at: (x: number, y: number) => number; back: number } | null {
  const N = 24;
  const least = new Array<number>(N).fill(Infinity);
  for (const mesh of meshes) {
    const place = mesh.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!place) continue;
    const part = mesh.geometry.getAttribute("_part") as THREE.BufferAttribute | undefined;
    for (let i = 0; i < place.count; i++) {
      if (cuffVertex(mesh, part, i) !== "cloth") continue;
      const k = Math.round((Math.atan2(place.getX(i), place.getY(i)) / (2 * Math.PI)) * N + N) % N;
      least[k] = Math.min(least[k]!, place.getZ(i));
    }
  }
  // a coarse cuff has no vertex at some places round the arm: such a place takes its neighbours' lip, by the angle
  const known = least.map((z, k) => (Number.isFinite(z) ? k : -1)).filter((k) => k >= 0);
  if (known.length < 6) return null;
  for (let k = 0; k < N; k++) {
    if (Number.isFinite(least[k]!)) continue;
    let before = 1, after = 1;
    while (!known.includes((k - before + N) % N)) before++;
    while (!known.includes((k + after) % N)) after++;
    least[k] = (least[(k - before + N) % N]! * after + least[(k + after) % N]! * before) / (before + after);
  }
  const at = (x: number, y: number): number => {
    const f = ((Math.atan2(x, y) / (2 * Math.PI)) * N + N) % N;
    const a = Math.floor(f) % N;
    const k = f - Math.floor(f);
    return least[a]! * (1 - k) + least[(a + 1) % N]! * k;
  };
  return { at, back: Math.max(least[N - 1]!, least[0]!, least[1]!) };
}

/**
 * The cuff's button onto the cloth as it is drawn. The file sets the button by the cuff's round, and the cloth under
 * it is not that round: it is creased, its hem is rolled, and at the back of a hand with a watch the page has just
 * drawn the wider sleeve forward over the place (MEASURED Dec 7, 2026, left rough hand: the cloth 35.8 mm from the
 * arm's line where the button's top stood at 33.9, so the button was under the cloth and not seen from the seat).
 * The button is moved along the cloth's own way out, whole, until its underside lies CUFF.buttonSinkM under the
 * cloth's face. Only the geometries made ready in this call are moved (`fresh`): a hand made ready twice is not
 * moved twice. Done once as a hand is made ready, in no tick. tests/hands.cuff-button.test.ts reads it.
 */
function seatCuffButton(meshes: THREE.Mesh[], fresh: Set<THREE.BufferGeometry>): void {
  type V = [number, number, number];
  const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cloth: { p: V; n: V }[] = [];
  for (const mesh of meshes) {
    if (/shadow/i.test(mesh.name) || /shadow/i.test(mesh.geometry.name)) continue;
    const place = mesh.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    const normal = mesh.geometry.getAttribute("normal") as THREE.BufferAttribute | undefined;
    if (!place || !normal) continue;
    const part = mesh.geometry.getAttribute("_part") as THREE.BufferAttribute | undefined;
    for (let i = 0; i < place.count; i++) {
      if (cuffVertex(mesh, part, i) !== "cloth") continue;
      cloth.push({ p: [place.getX(i), place.getY(i), place.getZ(i)], n: [normal.getX(i), normal.getY(i), normal.getZ(i)] });
    }
  }
  if (cloth.length === 0) return;
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    if (!fresh.has(geo)) continue;
    const place = geo.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!place) continue;
    const part = geo.getAttribute("_part") as THREE.BufferAttribute | undefined;
    const own: number[] = [];
    for (let i = 0; i < place.count; i++) if (cuffVertex(mesh, part, i) === "button") own.push(i);
    if (own.length === 0) continue;
    const points = own.map((i): V => [place.getX(i), place.getY(i), place.getZ(i)]);
    const middle: V = [0, 0, 0];
    for (const q of points) for (let c = 0; c < 3; c++) middle[c]! += q[c]! / points.length;
    /** How high a point stands over the button's middle along a way, and how far to the side of that line. */
    const over = (q: V, way: V): number => dot([q[0] - middle[0], q[1] - middle[1], q[2] - middle[2]], way);
    const aside = (q: V, way: V): number => {
      const h = over(q, way);
      return Math.hypot(q[0] - middle[0] - way[0] * h, q[1] - middle[1] - way[1] * h, q[2] - middle[2] - way[2] * h);
    };
    // the way out of the arm at the button: first by the arm's line, then by the cloth's own normals under it
    const round = Math.hypot(middle[0], middle[1]) || 1;
    const out: V = [middle[0] / round, middle[1] / round, 0];
    const reach = Math.max(...points.map((q) => aside(q, out))) * CUFF.buttonReach;
    const way: V = [0, 0, 0];
    for (const c of cloth) {
      if (dot(c.n, out) <= 0.5 || dot(c.p, out) <= 0 || aside(c.p, out) > reach) continue;
      for (let k = 0; k < 3; k++) way[k]! += c.n[k]!;
    }
    const long = Math.hypot(way[0], way[1], way[2]);
    if (long < 1e-9) continue;
    for (let k = 0; k < 3; k++) way[k]! /= long;
    // the cloth's face under the button: its outer layer (within CUFF.buttonFaceM of its highest point there)
    const heights: number[] = [];
    for (const c of cloth) if (dot(c.n, way) > 0.5 && dot(c.p, out) > 0 && aside(c.p, way) <= reach) heights.push(over(c.p, way));
    if (heights.length === 0) continue;
    const top = Math.max(...heights);
    const face = heights.filter((h) => h >= top - CUFF.buttonFaceM);
    const level = face.reduce((sum, h) => sum + h, 0) / face.length;
    const under = Math.min(...points.map((q) => over(q, way)));
    const lift = level - CUFF.buttonSinkM - under;
    for (const i of own) place.setXYZ(i, place.getX(i) + way[0] * lift, place.getY(i) + way[1] * lift, place.getZ(i) + way[2] * lift);
    place.needsUpdate = true;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  }
}

/** Where along the hand's z (wrist 0, fingers at minus, the arm at plus) the clay passes from the hand to the forearm, metres. */
const FOREARM_BLEND = { from: -0.004, to: 0.03 } as const;
/** The meshes that are the sleeve's and go with the forearm whole: they are stiff, or they are cloth round the arm. */
const SLEEVE = /cuff|button|watch/i;

/**
 * Gives the rig a `forearm` bone at the wrist, so the sleeve can stand at an angle to the hand (the bend of the wrist).
 * The cuff, its button and the watch follow the forearm alone, whole. The clay follows the hand, and passes over to the forearm along
 * FOREARM_BLEND, inside the cuff. At rest the forearm is where the wrist is, so nothing moves until it is turned.
 * A root with no wrist bone or no skinned mesh is left as it is.
 */
function splitForearm(rig: ClayHandRig): void {
  const wrist = rig.bones["wrist"];
  if (!wrist || !wrist.parent) return;
  const had = wrist.parent.children.find((o) => (o as THREE.Bone).isBone && o.name === FOREARM) as THREE.Bone | undefined;
  if (had) {
    // this root's rest was taken before: the bones and the weights are already made
    const again = (bone: THREE.Bone) => {
      bone.position.copy(wrist.position);
      bone.quaternion.copy(wrist.quaternion);
      return { bone, restQ: bone.quaternion.clone(), restP: bone.position.clone() };
    };
    rig.forearm = again(had);
    const hadElbow = wrist.parent.children.find((o) => (o as THREE.Bone).isBone && o.name === ELBOW) as THREE.Bone | undefined;
    const hadUpper = wrist.parent.children.find((o) => (o as THREE.Bone).isBone && o.name === UPPER_ARM) as THREE.Bone | undefined;
    if (hadElbow && hadUpper) {
      rig.elbow = again(hadElbow);
      hadUpper.scale.copy(wrist.scale);
      rig.upperArm = { ...again(hadUpper), restS: hadUpper.scale.clone() };
    }
    const hadCuff = had.children.find((o) => (o as THREE.Bone).isBone && o.name === CUFF_BAND) as THREE.Bone | undefined;
    if (hadCuff) {
      hadCuff.position.set(0, 0, 0);
      hadCuff.quaternion.set(0, 0, 0, 1);
      rig.cuff = { bone: hadCuff, up: upTheArm(had) };
    }
    return;
  }
  const meshes: THREE.SkinnedMesh[] = [];
  rig.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh && m.skeleton && m.skeleton.bones.includes(wrist)) meshes.push(m);
  });
  if (meshes.length === 0) return;
  const forearm = new (wrist.constructor as new () => THREE.Bone)();
  forearm.name = FOREARM;
  forearm.position.copy(wrist.position);
  forearm.quaternion.copy(wrist.quaternion);
  forearm.scale.copy(wrist.scale);
  wrist.parent.add(forearm);
  forearm.updateMatrixWorld(true);
  // the elbow's ring and the upper-arm piece: at rest where the wrist is too, so the sleeve is straight until they are turned
  const like = (name: string): THREE.Bone => {
    const bone = new (wrist.constructor as new () => THREE.Bone)();
    bone.name = name;
    bone.position.copy(wrist.position);
    bone.quaternion.copy(wrist.quaternion);
    bone.scale.copy(wrist.scale);
    wrist.parent!.add(bone);
    bone.updateMatrixWorld(true);
    return bone;
  };
  const elbow = like(ELBOW);
  const upperArm = like(UPPER_ARM);
  // the cuff's band hangs on the forearm's bone, at no offset and no turn until it rides
  const cuff = new (wrist.constructor as new () => THREE.Bone)();
  cuff.name = CUFF_BAND;
  forearm.add(cuff);
  cuff.updateMatrixWorld(true);
  const lip = cuffLip(meshes);
  const fresh = new Set<THREE.BufferGeometry>();
  const made = new Map<THREE.Skeleton, THREE.Skeleton>();
  for (const mesh of meshes) {
    const old = mesh.skeleton;
    const at = old.bones.indexOf(wrist);
    const to = old.bones.length;
    let next = made.get(old);
    if (!next) {
      const Skeleton = old.constructor as new (bones: THREE.Bone[], inverses: THREE.Matrix4[]) => THREE.Skeleton;
      next = new Skeleton(
        [...old.bones, forearm, elbow, upperArm, cuff],
        [...old.boneInverses.map((m) => m.clone()), old.boneInverses[at]!.clone(), old.boneInverses[at]!.clone(), old.boneInverses[at]!.clone(), old.boneInverses[at]!.clone()],
      );
      made.set(old, next);
    }
    const geo = mesh.geometry;
    const index = geo.getAttribute("skinIndex") as THREE.BufferAttribute | undefined;
    const weight = geo.getAttribute("skinWeight") as THREE.BufferAttribute | undefined;
    const place = geo.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (index && weight && place && geo.userData.clayForearm === undefined) {
      const whole = SLEEVE.test(mesh.name) || SLEEVE.test(geo.name);
      // the one-mesh hand says of each vertex which part it is: the cuff, its button and the watch are the sleeve's
      const part = geo.getAttribute("_part") as THREE.BufferAttribute | undefined;
      for (let i = 0; i < index.count; i++) {
        const which = part ? Math.round(part.getX(i)) : -1;
        const sleeve = whole || which === HAND_PART.cuff || which === HAND_PART.button || which === HAND_PART.strap || which === HAND_PART.case;
        let share = 1;
        if (!sleeve) {
          const k = (place.getZ(i) - FOREARM_BLEND.from) / (FOREARM_BLEND.to - FOREARM_BLEND.from);
          const c = Math.max(0, Math.min(1, k));
          share = c * c * (3 - 2 * c);
        }
        if (share <= 0) continue;
        for (let c = 0; c < 4; c++) {
          if (index.getComponent(i, c) !== at) continue;
          const w = weight.getComponent(i, c);
          if (w <= 0) continue;
          if (share >= 1) {
            index.setComponent(i, c, to);
            continue;
          }
          let free = -1;
          for (let f = 0; f < 4; f++) if (f !== c && weight.getComponent(i, f) <= 1e-5) free = f;
          if (free < 0) continue;
          weight.setComponent(i, c, w * (1 - share));
          index.setComponent(i, free, to);
          weight.setComponent(i, free, w * share);
        }
      }
      // past the elbow the forearm's share goes over to the elbow's ring and from it to the upper-arm piece
      const smooth = (k: number): number => {
        const c = Math.max(0, Math.min(1, k));
        return c * c * (3 - 2 * c);
      };
      for (let i = 0; i < index.count; i++) {
        const z = place.getZ(i);
        if (z <= ARM.forearmM - ARM.elbowBlendM) continue;
        // below the elbow: forearm to ring; above it: ring to upper arm
        const below = z < ARM.forearmM;
        const first = below ? to : to + 1;
        const second = below ? to + 1 : to + 2;
        const share = below ? smooth((z - (ARM.forearmM - ARM.elbowBlendM)) / ARM.elbowBlendM) : smooth((z - ARM.forearmM) / ARM.elbowBlendM);
        for (let c = 0; c < 4; c++) {
          if (index.getComponent(i, c) !== to) continue;
          const w = weight.getComponent(i, c);
          if (w <= 0) continue;
          if (share >= 1) {
            index.setComponent(i, c, second);
            continue;
          }
          index.setComponent(i, c, first);
          if (share <= 0) continue;
          let free = -1;
          for (let f = 0; f < 4; f++) if (f !== c && weight.getComponent(i, f) <= 1e-5) free = f;
          if (free < 0) continue;
          weight.setComponent(i, c, w * (1 - share));
          index.setComponent(i, free, second);
          weight.setComponent(i, free, w * share);
        }
      }
      // the cuff (rulings B561 and B732, 4). The built lip dips back up the arm over the watch: the cloth is drawn
      // forward there to one level round the arm, so the watch lies under it at rest; and the band with its button
      // goes over to the cuff's own bone, which rides back up the arm when the watch is turned to the eyes
      if (lip) {
        const fill = lip.back - CUFF.lipRestM;
        const dip = Math.max(1e-6, lip.back - CUFF.lipSideM);
        for (let i = 0; i < index.count; i++) {
          const what = cuffVertex(mesh, part, i);
          if (!what) continue;
          let z = place.getZ(i);
          if (what === "cloth") {
            const here = lip.at(place.getX(i), place.getY(i));
            const share = Math.max(0, Math.min(1, (here - CUFF.lipSideM) / dip)) * (1 - smoothStep((z - here) / CUFF.blendM));
            if (share > 0) {
              z -= share * fill;
              place.setZ(i, z);
            }
          }
          const rides = what === "button" ? 1 : 1 - smoothStep((z - CUFF.bandM) / CUFF.blendM);
          if (rides <= 0) continue;
          for (let c = 0; c < 4; c++) {
            if (index.getComponent(i, c) !== to) continue;
            const w = weight.getComponent(i, c);
            if (w <= 0) continue;
            if (rides >= 1) {
              index.setComponent(i, c, to + 3);
              continue;
            }
            let free = -1;
            for (let f = 0; f < 4; f++) if (f !== c && weight.getComponent(i, f) <= 1e-5) free = f;
            if (free < 0) continue;
            weight.setComponent(i, c, w * (1 - rides));
            index.setComponent(i, free, to + 3);
            weight.setComponent(i, free, w * rides);
          }
        }
        place.needsUpdate = true;
        geo.computeBoundingBox();
        geo.computeBoundingSphere();
      }
      index.needsUpdate = true;
      weight.needsUpdate = true;
      geo.userData.clayForearm = to;
      fresh.add(geo);
    }
    mesh.bind(next, mesh.bindMatrix);
  }
  seatCuffButton(meshes, fresh);
  for (const old of made.keys()) old.dispose();
  rig.forearm = { bone: forearm, restQ: forearm.quaternion.clone(), restP: forearm.position.clone() };
  rig.elbow = { bone: elbow, restQ: elbow.quaternion.clone(), restP: elbow.position.clone() };
  rig.upperArm = { bone: upperArm, restQ: upperArm.quaternion.clone(), restP: upperArm.position.clone(), restS: upperArm.scale.clone() };
  rig.cuff = { bone: cuff, up: upTheArm(forearm) };
}

/**
 * Poses a clay hand GLB rig to match `skeleton.ts` for `(side, wrist, pinch, curl)` and returns
 * the per-tip position error in millimetres across all five tips (never skipped).
 */
export function poseClayHand(
  rig: ClayHandRig,
  side: HandSide,
  wrist: Pose,
  pinch: number,
  curl: FiveFingers,
  /** 0 to 1: the thumb carried over into its hold round a thing across the palm (skeleton.ts, HAND.thumbAround). */
  around = 0,
  /**
   * Where the forearm (the sleeve) is, in the hand's own frame: the bend of the wrist. Left out, the sleeve is aimed
   * at the player's elbow by his seat (sleeve.ts, sleeveAim), so that its end stays out of his view; SLEEVE_STRAIGHT
   * runs it straight on from the hand.
   */
  forearm?: Pose,
  /** This hand's wrist on the ticks before this one, the nearest first (FrameInfo.wristsBefore): the sleeve is drawn on the mean line of these ticks (sleeve.ts, SLEEVE.easeTicks). Left out: on this tick's line alone. */
  before?: readonly Pose[],
): Record<string, number> {
  if (disposedClayRigs.has(rig)) return {};
  const { root, bones, restQ } = rig;
  const t = THUMB_SIDE(side);
  const c = shownCurls(pinch, curl);

  for (const [name, b] of Object.entries(bones)) {
    b.quaternion.copy(restQ[name]);
  }
  const safeCoord = (v: number | undefined): number => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e6 ? v : 0);
  const safeQ = wrist?.q ? qSafe(wrist.q) : ([0, 0, 0, 1] as const);
  root.position.set(safeCoord(wrist?.p?.[0]), safeCoord(wrist?.p?.[1]), safeCoord(wrist?.p?.[2]));
  root.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
  const sleeve = rig.forearm;
  if (sleeve) {
    // the forearm's rest is the wrist's: the hand's frame turned onto the bone's own axes
    // a forearm that is not all numbers counts as left out
    const whole = !!forearm && Array.isArray(forearm.p) && Array.isArray(forearm.q) && forearm.p.length === 3 && forearm.q.length === 4 && forearm.p.every(Number.isFinite) && forearm.q.every(Number.isFinite);
    // a forearm given is the whole sleeve's line, straight to its end, as a study asks for it; left out, the sleeve is
    // aimed at the solved elbow and the upper-arm piece is turned there toward the shoulder (ruling B732, 3)
    // (the head's lean, when the wrist carries one: ./reach.ts, on its flag)
    // (and the men's heads as drawn, when the wrist carries them: the sleeve goes round them, ./sleeve.ts, clearOfHeads)
    const lean = (wrist as ArmPose | undefined)?.lean;
    const heads = (wrist as ArmPose | undefined)?.heads;
    const arm = whole ? null : armAimDrawn(side, { p: [root.position.x, root.position.y, root.position.z], q: [safeQ[0], safeQ[1], safeQ[2], safeQ[3]], lean, heads }, before);
    if (arm) forearm = arm.forearm;
    const put = (part: { bone: THREE.Bone; restQ: THREE.Quaternion; restP: THREE.Vector3 } | undefined, pose: Pose | undefined) => {
      if (!part) return;
      const q = pose?.q ? qSafe(pose.q) : ([0, 0, 0, 1] as const);
      part.bone.quaternion.set(q[0], q[1], q[2], q[3]).multiply(part.restQ);
      part.bone.position.set(safeCoord(pose?.p?.[0]), safeCoord(pose?.p?.[1]), safeCoord(pose?.p?.[2])).add(part.restP);
    };
    put(sleeve, forearm);
    put(rig.elbow, arm ? arm.elbow : forearm);
    put(rig.upperArm, arm ? arm.upper : forearm);
    // past the arm's reach the piece above the elbow is drawn longer along the arm's line (sleeve.ts, SLEEVE.farShortM)
    if (rig.upperArm?.restS) stretchUpTheArm(rig.upperArm.bone, rig.upperArm.restQ, rig.upperArm.restS, arm ? arm.stretch : 1);
    if (rig.sleeveWeave) rig.sleeveWeave.stretch.value = arm && arm.stretch > 1 && Number.isFinite(arm.stretch) ? arm.stretch : 1;
    if (rig.sleeveTile) rig.sleeveTile.stretch.value = arm ? sleeveTileStretch(arm.stretch, rig.sleeveTile.pull) : 1;
    // the cuff's band hangs on the forearm's bone, ridden back up it by how far the watch is turned to the eyes
    if (rig.cuff) {
      const up = side === "left" ? cuffRide({ p: [root.position.x, root.position.y, root.position.z], q: [safeQ[0], safeQ[1], safeQ[2], safeQ[3]] }, undefined, forearm) : 0;
      rig.cuff.bone.position.copy(rig.cuff.up).multiplyScalar(up);
    }
  }
  root.updateMatrixWorld(true);

  const scratch = getScratch(rig);

  const rotateBoneWristAxis = (boneName: string, wristAxis: Vec3, angleRad: number) => {
    const b = bones[boneName];
    if (!b || !b.parent || !Number.isFinite(angleRad) || Math.abs(angleRad) < 1e-6) return;
    scratch.axis.set(wristAxis[0], wristAxis[1], wristAxis[2]).normalize().applyQuaternion(root.quaternion);
    scratch.qDeltaWorld.setFromAxisAngle(scratch.axis, angleRad);
    b.parent.updateMatrixWorld(true);
    b.parent.getWorldQuaternion(scratch.qParentW);
    b.getWorldQuaternion(scratch.qBoneW);
    scratch.qBoneW.premultiply(scratch.qDeltaWorld);
    b.quaternion.copy(scratch.qParentW.invert().multiply(scratch.qBoneW));
    b.updateMatrixWorld(true);
  };

  for (let fi = 0; fi < 4; fi++) {
    const fname = CLAY_FINGERS[fi];
    const fc = c[fi + 1];
    const adduct = fingerAdductAngle(fi + 1, fc);
    if (Math.abs(adduct) > 1e-6) {
      rotateBoneWristAxis(`${fname}-phalanx-proximal`, [0, t, 0], adduct);
    }
    const [j1a, j2a, j3a] = fingerJointAngles(fi + 1, fc);
    rotateBoneWristAxis(`${fname}-phalanx-proximal`, [-1, 0, 0], j1a);
    rotateBoneWristAxis(`${fname}-phalanx-intermediate`, [-1, 0, 0], j2a);
    rotateBoneWristAxis(`${fname}-phalanx-distal`, [-1, 0, 0], j3a);
  }

  const tc = c[0];
  const ta = thumbJointAngles(tc, around);
  rotateBoneWristAxis("thumb-metacarpal", [0, t, 0], ta.cmcY);
  rotateBoneWristAxis("thumb-metacarpal", [-1, 0, 0], ta.cmcX);
  rotateBoneWristAxis("thumb-phalanx-proximal", [0, t, 0], ta.mcpY);
  rotateBoneWristAxis("thumb-phalanx-proximal", [-1, 0, 0], ta.mcpX);
  rotateBoneWristAxis("thumb-phalanx-distal", [0, t, 0], ta.ipY);
  rotateBoneWristAxis("thumb-phalanx-distal", [-1, 0, 0], ta.ipX);

  root.updateMatrixWorld(true);

  scratch.invRoot.copy(root.matrixWorld).invert();
  const tipErrorsMm: Record<string, number> = {};
  const checkTip = (boneName: string, expectedLocal: Vec3) => {
    const b = bones[boneName];
    if (!b) return;
    b.getWorldPosition(scratch.wp);
    scratch.wp.applyMatrix4(scratch.invRoot);
    const err = Math.hypot(scratch.wp.x - expectedLocal[0], scratch.wp.y - expectedLocal[1], scratch.wp.z - expectedLocal[2]) * 1000;
    tipErrorsMm[boneName] = Number(err.toFixed(2));
  };
  checkTip("thumb-tip", thumbChain(side, tc, around)[3]);
  for (let fi = 0; fi < 4; fi++) {
    checkTip(`${CLAY_FINGERS[fi]}-tip`, fingerChain(side, fi + 1, c[fi + 1])[3]);
  }
  return tipErrorsMm;
}

const disposedClayRigs = new WeakSet<ClayHandRig>();

/**
 * Cleanly disposes all unique geometries, materials, textures, and SkinnedMesh skeletons (including
 * GPU boneTextures) owned by a clay-hand GLB rig, removes `rig.root` from its parent, and clears
 * cached bone references. Idempotent across repeat calls.
 */
export function disposeClayHandRig(rig: ClayHandRig): void {
  if (disposedClayRigs.has(rig)) return;
  disposedClayRigs.add(rig);

  const geometries = new Set<{ dispose(): void }>();
  const materials = new Set<Record<string, unknown> & { dispose(): void }>();
  const textures = new Set<{ dispose(): void }>();
  const skeletons = new Set<{ dispose(): void }>();

  rig.root.traverse((o) => {
    const skinned = o as THREE.SkinnedMesh;
    if (skinned.isSkinnedMesh && skinned.skeleton && typeof skinned.skeleton.dispose === "function") {
      skeletons.add(skinned.skeleton);
    }
    const mesh = o as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
      geometries.add(mesh.geometry);
    }
    const mat = mesh.material;
    const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
    for (const m of list) {
      if (!m || typeof m.dispose !== "function") continue;
      const rec = m as unknown as Record<string, unknown> & { dispose(): void };
      materials.add(rec);
      for (const value of Object.values(rec)) {
        if (value && typeof value === "object" && (value as { isTexture?: boolean }).isTexture && typeof (value as { dispose?: () => void }).dispose === "function") {
          textures.add(value as { dispose(): void });
        }
      }
    }
  });

  for (const skel of skeletons) skel.dispose();
  for (const tex of textures) tex.dispose();
  for (const mat of materials) mat.dispose();
  for (const geo of geometries) geo.dispose();

  rig.root.parent?.remove(rig.root);
  rigScratch.delete(rig);
  for (const key of Object.keys(rig.bones)) delete rig.bones[key];
  for (const key of Object.keys(rig.restQ)) delete rig.restQ[key];
  delete rig.forearm;
  delete rig.elbow;
  delete rig.upperArm;
  delete rig.cuff;
}
