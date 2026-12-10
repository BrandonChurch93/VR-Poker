// THE WORLD KEPT FOR THE LENS (the lead's B5643 (2), B5656, B5672, Dec 9, 2026; kit/notes/shop/LENS-SPREAD-WORDS.md
// on the shop's notes branch). The lens's draw of a snap is made in parts over the snap's frame and the frames
// after it (src/shop/printpicture3d.ts). The picture is of ONE tick: what the room held when the first part was
// drawn is kept here, written in before each later part and handed back when that part is drawn.
//
// WHAT IS KEPT, at the first part, inside that draw: when the scene's own before-draw hook has run (the rows
// src/core/instances.ts fills for the camera of the draw in hand are then the lens's) and before three.js sends
// anything:
//   every thing of the scene (bones and the lights' targets with it): its place in the room and whether it is shown;
//   each shape still to be drawn: its material, its geometry, its draw order, how many of it are drawn; a skinned
//     shape's two bind places; a shape's weights;
//   each light: its own plain numbers and colours; its shadow's plain numbers, vectors and place; and the map of a
//     light that casts (the map itself: the light is given a spare one for the frames after, made once a light, on
//     a snap's frame);
//   the scene's own plain numbers and colours and its fog's;
//   every plain number, yes/no, colour, vector, matrix and run of numbers of each material still to be drawn, and
//     every such value the renderer holds for its shader;
//   every list of a shape still to be drawn (its points, its instances' rows and the like) WHOSE COUNT OF WRITES HAS
//     MOVED SINCE THE DRAWER FIRST SAW IT (B5672 (2)); a list first seen at a snap is copied if it has been written
//     at all or is marked as one that is written. No list of names.
// WHAT IS NOT KEPT: which picture a material holds, and what a picture holds. A list that is first written after the
// snap's frame (never written before it) is not copied; it is counted in `unkept`, and is copied from the next
// snap on.
// Nothing is made after the snap's frame: the room for the numbers is taken at the snap and used again at the next.
import * as THREE from "three";

type Shape = THREE.Mesh & { isInstancedMesh?: boolean; isSkinnedMesh?: boolean; count?: number; instanceMatrix?: THREE.InstancedBufferAttribute; instanceColor?: THREE.InstancedBufferAttribute | null; skeleton?: THREE.Skeleton; bindMatrix?: THREE.Matrix4; bindMatrixInverse?: THREE.Matrix4 };
/** A list three.js sends: an attribute, or the shared run of an interleaved one. */
type Run = THREE.TypedArray;
type List = { array: Run; version: number; usage: number; needsUpdate: boolean };
type Caster = THREE.Light & { shadow: { map: THREE.WebGLRenderTarget | null } };
type Numbers = { toArray(into: Float64Array, at: number): unknown; fromArray(from: Float64Array, at: number): unknown };

const NUMBER = 0;
const YESNO = 1;
const HELD = 2;
const RUN = 3;
interface Slot { holder: Record<string, unknown>; key: string; kind: number; at: number; n: number }
const SKIP = new Set(["id", "version"]);
/** A thing's own yes/no's that say how it is walked, not what it is: its being shown is kept with the things. */
const SKIP_OF_THINGS = new Set(["id", "visible", "matrixAutoUpdate", "matrixWorldAutoUpdate", "matrixWorldNeedsUpdate"]);

const lengthOf = (v: unknown): number => {
  const x = v as { isColor?: boolean; isVector2?: boolean; isVector3?: boolean; isVector4?: boolean; isMatrix3?: boolean; isMatrix4?: boolean };
  return x.isColor || x.isVector3 ? 3 : x.isVector2 ? 2 : x.isVector4 ? 4 : x.isMatrix3 ? 9 : x.isMatrix4 ? 16 : 0;
};

export interface LensKeepTold {
  /** The things, the materials, the lights, the casting lights' maps and the lists kept at the last snap, and the numbers written for them. */
  things: number;
  materials: number;
  lights: number;
  maps: number;
  lists: number;
  numbers: number;
  /** Lists of the shapes drawn in a later part that were written after the snap's frame and had no copy. */
  unkept: number;
  /** Spare maps made since the keeper was put up. */
  spares: number;
}

export interface LensKeep {
  /** Notes the count of writes of every list now in the scene, once: the first sight the copies are ruled by. */
  see(scene: THREE.Scene): void;
  /** Keeps the room as it stands, for the shapes still to be drawn. Called inside the first part's draw. */
  take(r: THREE.WebGLRenderer, scene: THREE.Scene, left: readonly THREE.Object3D[]): void;
  /** When the first part is drawn: the casting lights' maps are held and each such light is given its spare. */
  holdMaps(r: THREE.WebGLRenderer): void;
  /** Before a later part's draw: the kept maps are the lights'. Followed by `handBack`. */
  mapsIn(): void;
  /** Inside a later part's draw: what stands is noted and the kept room is written in, for the shapes of this part. */
  put(scene: THREE.Scene, part: ReadonlySet<THREE.Object3D>): void;
  /** When a later part is drawn, or its draw has failed: what stood is written back, as far as it was written over. */
  handBack(): void;
  told(): LensKeepTold;
  dispose(): void;
}

export const buildLensKeep = (): LensKeep => {
  // The things.
  const things: THREE.Object3D[] = [];
  let thingsN = 0;
  let places = new Float64Array(0);
  let placesNow = new Float64Array(0);
  let shown = new Uint8Array(0);
  let shownNow = new Uint8Array(0);
  const inThings = new Set<THREE.Object3D>();
  // The plain values.
  const slots: Slot[] = [];
  let slotsN = 0;
  let numbersN = 0;
  let numbers = new Float64Array(0);
  let numbersNow = new Float64Array(0);
  // The shapes still to be drawn.
  interface Rec { o: Shape; put: boolean; material: THREE.Material | THREE.Material[]; geometry: THREE.BufferGeometry; order: number; count: number; weights: number[] | null; lists: number[]; now: { material: THREE.Material | THREE.Material[]; geometry: THREE.BufferGeometry; order: number; count: number; weights: number[] | null } }
  const recs = new Map<THREE.Object3D, Rec>();
  // The lists.
  const firstSeen = new WeakMap<object, number>();
  const moves = new WeakSet<object>();
  interface Copy { list: List; kept: Run; now: Run; put: boolean }
  const copies: Copy[] = [];
  let copiesN = 0;
  const copyOf = new Map<object, number>();
  const rooms = new WeakMap<object, { kept: Run; now: Run }>();
  const watched: { list: List; version: number; told: boolean }[] = [];
  let watchedN = 0;
  // The lights and their maps.
  const lights = new Set<THREE.Object3D>();
  interface MapOf { light: Caster; kept: THREE.WebGLRenderTarget | null; now: THREE.WebGLRenderTarget | null }
  const maps: MapOf[] = [];
  let mapsN = 0;
  /** The one map more that stands for a light: the one the light does not hold now. */
  const spares = new Map<Caster, THREE.WebGLRenderTarget>();
  let sparesMade = 0;
  const hidden: THREE.Object3D[] = [];
  const materials = new Set<THREE.Material>();
  let unkept = 0;
  let taken = false;
  let seen = false;
  /** Whether the kept room is written in now, and whether the kept maps are the lights' now. */
  let isPut = false;
  let mapsAreIn = false;

  const grow = (n: number, of: Float64Array<ArrayBuffer>): Float64Array<ArrayBuffer> => (of.length >= n ? of : new Float64Array(Math.max(n, of.length * 2)));
  const addThing = (o: THREE.Object3D): void => {
    if (inThings.has(o)) return;
    inThings.add(o);
    things[thingsN++] = o;
  };
  const slot = (holder: Record<string, unknown>, key: string, kind: number, n: number): void => {
    let s = slots[slotsN];
    if (!s) slots[slotsN] = s = { holder, key, kind, at: 0, n: 0 };
    s.holder = holder;
    s.key = key;
    s.kind = kind;
    s.at = numbersN;
    s.n = n;
    slotsN++;
    numbersN += n;
  };
  /** One value of a holder, if it is plain: a number, a yes/no, a colour, a vector, a matrix or a run of numbers. */
  const slotOf = (holder: Record<string, unknown>, key: string, all: boolean): void => {
    const v = holder[key];
    if (typeof v === "number") slot(holder, key, NUMBER, 1);
    else if (typeof v === "boolean") slot(holder, key, YESNO, 1);
    else if (v && typeof v === "object") {
      const n = lengthOf(v);
      if (n > 0) {
        if (all || (v as { isColor?: boolean }).isColor) slot(holder, key, HELD, n);
      } else if (all && !(v as { isTexture?: boolean }).isTexture && typeof (v as { length?: unknown }).length === "number") {
        const run = v as ArrayLike<unknown>;
        if (run.length > 0 && typeof run[0] === "number") slot(holder, key, RUN, run.length);
      }
    }
  };
  const holder = (h: object | null | undefined, all: boolean): void => {
    if (!h) return;
    const skip = all ? SKIP : SKIP_OF_THINGS;
    const keys = Object.keys(h);
    for (let i = 0; i < keys.length; i++) if (!skip.has(keys[i])) slotOf(h as Record<string, unknown>, keys[i], all);
  };
  const read = (into: Float64Array): void => {
    for (let i = 0; i < slotsN; i++) {
      const s = slots[i];
      const v = s.holder[s.key];
      if (s.kind === NUMBER) into[s.at] = typeof v === "number" ? v : Number.NaN;
      else if (s.kind === YESNO) into[s.at] = v === true ? 1 : 0;
      else if (s.kind === HELD) {
        if (v && lengthOf(v) === s.n) (v as Numbers).toArray(into, s.at);
      } else {
        const run = v as ArrayLike<number> | null;
        if (run && run.length === s.n) for (let k = 0; k < s.n; k++) into[s.at + k] = run[k];
      }
    }
  };
  const write = (from: Float64Array): void => {
    for (let i = 0; i < slotsN; i++) {
      const s = slots[i];
      const v = s.holder[s.key];
      if (s.kind === NUMBER) {
        if (typeof v === "number" && v !== from[s.at] && !Number.isNaN(from[s.at])) s.holder[s.key] = from[s.at];
      } else if (s.kind === YESNO) {
        if (typeof v === "boolean" && v !== (from[s.at] === 1)) s.holder[s.key] = from[s.at] === 1;
      } else if (s.kind === HELD) {
        if (v && lengthOf(v) === s.n) (v as Numbers).fromArray(from, s.at);
      } else {
        const run = v as { [k: number]: number; length: number } | null;
        if (run && run.length === s.n) for (let k = 0; k < s.n; k++) run[k] = from[s.at + k];
      }
    }
  };
  const listOf = (a: unknown): List | null => {
    if (!a) return null;
    const x = a as { isInterleavedBufferAttribute?: boolean; data?: unknown; array?: unknown };
    const list = (x.isInterleavedBufferAttribute ? x.data : a) as List | undefined;
    return list && list.array && typeof list.version === "number" ? list : null;
  };
  const eachList = (o: Shape, each: (list: List) => void): void => {
    const g = o.geometry;
    if (g) {
      const index = listOf(g.index);
      if (index) each(index);
      for (const name in g.attributes) {
        const list = listOf(g.attributes[name]);
        if (list) each(list);
      }
    }
    if (o.isInstancedMesh) {
      const rows = listOf(o.instanceMatrix);
      if (rows) each(rows);
      const colours = listOf(o.instanceColor);
      if (colours) each(colours);
    }
  };
  const drawn = (o: THREE.Object3D): o is Shape => {
    const x = o as { isMesh?: boolean; isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
    return x.isMesh === true || x.isPoints === true || x.isLine === true || x.isSprite === true;
  };

  return {
    see(scene): void {
      if (seen) return;
      seen = true;
      scene.traverse((o) => {
        if (!drawn(o)) return;
        eachList(o, (list) => {
          if (firstSeen.has(list)) return;
          firstSeen.set(list, list.version);
          // As at a first sight on a snap's frame (`take`): a list written before, or one its maker says is written again, is copied.
          if (list.version > 0 || list.usage !== THREE.StaticDrawUsage) moves.add(list);
        });
      });
    },
    take(r, scene, left): void {
      taken = true;
      isPut = false;
      mapsAreIn = false;
      thingsN = 0;
      inThings.clear();
      slotsN = 0;
      numbersN = 0;
      recs.clear();
      copiesN = 0;
      copyOf.clear();
      watchedN = 0;
      lights.clear();
      mapsN = 0;
      materials.clear();
      // The things, the lights.
      scene.traverse((o) => {
        addThing(o);
        const light = o as THREE.Light & { isLight?: boolean; target?: THREE.Object3D; shadow?: THREE.LightShadow };
        if (light.isLight !== true) return;
        lights.add(o);
        if (light.target) addThing(light.target);
        holder(light, false);
        const shadow = light.shadow as (THREE.LightShadow & { map: THREE.WebGLRenderTarget | null }) | undefined;
        if (shadow) {
          holder(shadow, true);
          if (light.castShadow && shadow.map) {
            let m = maps[mapsN];
            if (!m) maps[mapsN] = m = { light: light as unknown as Caster, kept: null, now: null };
            m.light = light as unknown as Caster;
            m.kept = null;
            m.now = null;
            mapsN++;
          }
        }
      });
      holder(scene, false);
      holder(scene.fog, true);
      // The shapes still to be drawn: their own, their materials, their lists.
      for (let i = 0; i < left.length; i++) {
        const o = left[i] as Shape;
        const rec: Rec = { o, put: false, material: o.material, geometry: o.geometry, order: o.renderOrder, count: typeof o.count === "number" ? o.count : -1, weights: o.morphTargetInfluences ? o.morphTargetInfluences.slice() : null, lists: [], now: { material: o.material, geometry: o.geometry, order: o.renderOrder, count: -1, weights: o.morphTargetInfluences ? o.morphTargetInfluences.slice() : null } };
        recs.set(o, rec);
        // How much of its lists the shape draws: the run's start and count, and how many times an instanced geometry is drawn.
        if (o.geometry) {
          slotOf(o.geometry.drawRange as unknown as Record<string, unknown>, "start", true);
          slotOf(o.geometry.drawRange as unknown as Record<string, unknown>, "count", true);
          slotOf(o.geometry as unknown as Record<string, unknown>, "instanceCount", true);
        }
        if (o.isSkinnedMesh && o.skeleton) {
          for (const bone of o.skeleton.bones) addThing(bone);
          slotOf(o as unknown as Record<string, unknown>, "bindMatrix", true);
          slotOf(o as unknown as Record<string, unknown>, "bindMatrixInverse", true);
        }
        const list = Array.isArray(o.material) ? o.material : [o.material];
        for (let k = 0; k < list.length; k++) {
          const m = list[k];
          if (!m || materials.has(m)) continue;
          materials.add(m);
          holder(m, true);
          const held = (r.properties.get(m) as { uniforms?: Record<string, { value: unknown } | undefined> }).uniforms;
          if (held) for (const name in held) if (held[name]) slotOf(held[name] as unknown as Record<string, unknown>, "value", true);
        }
        eachList(o, (l) => {
          let at = copyOf.get(l);
          if (at === undefined) {
            const first = firstSeen.get(l);
            if (first === undefined) {
              firstSeen.set(l, l.version);
              if (l.version > 0 || l.usage !== THREE.StaticDrawUsage) moves.add(l);
            } else if (first !== l.version) moves.add(l);
            if (!moves.has(l)) {
              let w = watched[watchedN];
              if (!w) watched[watchedN] = w = { list: l, version: 0, told: false };
              w.list = l;
              w.version = l.version;
              w.told = false;
              watchedN++;
              at = -1;
            } else {
              let room = rooms.get(l);
              if (!room || room.kept.length !== l.array.length) {
                room = { kept: l.array.slice(), now: l.array.slice() };
                rooms.set(l, room);
              } else room.kept.set(l.array);
              let c = copies[copiesN];
              if (!c) copies[copiesN] = c = { list: l, kept: room.kept, now: room.now, put: false };
              c.list = l;
              c.kept = room.kept;
              c.now = room.now;
              c.put = false;
              at = copiesN++;
            }
            copyOf.set(l, at);
          }
          if (at >= 0) rec.lists.push(at);
        });
      }
      // The numbers themselves.
      places = grow(thingsN * 16, places);
      placesNow = grow(thingsN * 16, placesNow);
      if (shown.length < thingsN) {
        shown = new Uint8Array(Math.max(thingsN, shown.length * 2));
        shownNow = new Uint8Array(shown.length);
      }
      for (let i = 0; i < thingsN; i++) {
        things[i].matrixWorld.toArray(places, i * 16);
        shown[i] = things[i].visible ? 1 : 0;
      }
      numbers = grow(numbersN, numbers);
      numbersNow = grow(numbersN, numbersNow);
      read(numbers);
    },
    holdMaps(r): void {
      for (let i = 0; i < mapsN; i++) {
        const m = maps[i];
        const shadow = m.light.shadow;
        const map = shadow.map;
        if (!map) continue;
        let spare = spares.get(m.light);
        if (!spare || spare.width !== map.width || spare.height !== map.height) {
          spare?.dispose();
          spare = map.clone();
          r.initRenderTarget(spare);
          sparesMade++;
        }
        // The map of the snap's frame is the lens's until the last part; the other is the light's, and the kept one is the spare of the next snap.
        m.kept = map;
        shadow.map = spare;
        spares.set(m.light, map);
      }
    },
    mapsIn(): void {
      if (!taken || mapsAreIn) return;
      mapsAreIn = true;
      for (let i = 0; i < mapsN; i++) {
        const m = maps[i];
        if (!m.kept) continue;
        const shadow = m.light.shadow;
        m.now = shadow.map;
        shadow.map = m.kept;
      }
    },
    put(scene, part): void {
      if (!taken || isPut) return;
      isPut = true;
      // What stands, noted; what was kept, written in.
      for (let i = 0; i < thingsN; i++) {
        const o = things[i];
        o.matrixWorld.toArray(placesNow, i * 16);
        shownNow[i] = o.visible ? 1 : 0;
        o.matrixWorld.fromArray(places, i * 16);
        o.visible = shown[i] === 1;
      }
      read(numbersNow);
      write(numbers);
      // A light that was not in the room at the snap gives the lens no light.
      hidden.length = 0;
      scene.traverse((o) => {
        if ((o as { isLight?: boolean }).isLight === true && !lights.has(o) && o.visible) {
          o.visible = false;
          hidden.push(o);
        }
      });
      for (const o of part) {
        const rec = recs.get(o);
        if (!rec) continue;
        const s = rec.o;
        rec.put = true;
        rec.now.material = s.material;
        rec.now.geometry = s.geometry;
        rec.now.order = s.renderOrder;
        if (s.material !== rec.material) s.material = rec.material;
        if (s.geometry !== rec.geometry) s.geometry = rec.geometry;
        s.renderOrder = rec.order;
        if (rec.count >= 0 && typeof s.count === "number") {
          rec.now.count = s.count;
          s.count = rec.count;
        }
        if (rec.weights && rec.now.weights && s.morphTargetInfluences && s.morphTargetInfluences.length === rec.weights.length) {
          for (let k = 0; k < rec.weights.length; k++) {
            rec.now.weights[k] = s.morphTargetInfluences[k];
            s.morphTargetInfluences[k] = rec.weights[k];
          }
        }
        for (let k = 0; k < rec.lists.length; k++) {
          const at = rec.lists[k];
          if (at < 0) continue;
          const c = copies[at];
          if (c.put || c.list.array.length !== c.kept.length) continue;
          c.now.set(c.list.array);
          c.list.array.set(c.kept);
          c.list.needsUpdate = true;
          c.put = true;
        }
      }
      // A list that had no copy and has been written since: told, and copied from the next snap on.
      for (let i = 0; i < watchedN; i++) {
        const w = watched[i];
        if (w.told || w.list.version === w.version) continue;
        w.told = true;
        moves.add(w.list);
        unkept++;
      }
    },
    handBack(): void {
      if (mapsAreIn) {
        mapsAreIn = false;
        for (let i = 0; i < mapsN; i++) {
          const m = maps[i];
          if (!m.kept || !m.now) continue;
          m.light.shadow.map = m.now;
          m.now = null;
        }
      }
      if (!isPut) return;
      isPut = false;
      for (let i = 0; i < copiesN; i++) {
        const c = copies[i];
        if (!c.put) continue;
        c.list.array.set(c.now);
        c.list.needsUpdate = true;
        c.put = false;
      }
      for (const rec of recs.values()) {
        if (!rec.put) continue;
        rec.put = false;
        const s = rec.o;
        if (s.material !== rec.now.material) s.material = rec.now.material;
        if (s.geometry !== rec.now.geometry) s.geometry = rec.now.geometry;
        s.renderOrder = rec.now.order;
        if (rec.now.count >= 0 && typeof s.count === "number") {
          s.count = rec.now.count;
          rec.now.count = -1;
        }
        if (rec.weights && rec.now.weights && s.morphTargetInfluences && s.morphTargetInfluences.length === rec.weights.length) {
          for (let k = 0; k < rec.weights.length; k++) s.morphTargetInfluences[k] = rec.now.weights[k];
        }
      }
      for (let i = 0; i < hidden.length; i++) hidden[i].visible = true;
      hidden.length = 0;
      write(numbersNow);
      for (let i = 0; i < thingsN; i++) {
        const o = things[i];
        o.matrixWorld.fromArray(placesNow, i * 16);
        o.visible = shownNow[i] === 1;
      }
    },
    told(): LensKeepTold {
      let held = 0;
      for (let i = 0; i < mapsN; i++) if (maps[i].kept) held++;
      return { things: thingsN, materials: materials.size, lights: lights.size, maps: held, lists: copiesN, numbers: thingsN * 16 + numbersN, unkept, spares: sparesMade };
    },
    dispose(): void {
      // One map more than three.js made stands for each light a spare was made for: the one held here is let go.
      for (const spare of spares.values()) spare.dispose();
      spares.clear();
      for (let i = 0; i < mapsN; i++) maps[i].kept = null;
      mapsN = 0;
      taken = false;
    },
  };
};
