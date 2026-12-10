// THE PRINT'S PICTURE, DRAWN (kit/13-SHOP.md, the camera's row; the lead's B5253 (4), B5282, B5338 (b), Dec 9, 2026).
// The bars are kit/notes/shop/PRINT-PICTURE-BARS.md on the shop's notes branch, P1 to P14; what needs no page is in
// src/shop/printpicture.ts. Here: the targets, the lens's draw and the field on each kept print's face.
//
// FORM A (the lead's B5338 (b)), AS THE COUNT: each shape the lens sees is drawn once, one whole draw of the room
// through the lens in sum, begun on the snap's frame, of the room as it stood on the snap's tick.
// THE SPREAD (the lead's B5656, B5672; kit/notes/shop/LENS-SPREAD-WORDS.md): on the rough tier that one draw is
// made in PARTS, whole shapes each, on the snap's frame and the frames after it. A frame's part is what fits the
// room left under budgets.rough: the bars less the larger of what this frame has drawn when the eye's draw ends
// and what the frame before drew in all (the lens's own part not counted). The shapes left are LAID over frames
// with that room for each: the simple way first (a frame at a time, the solid shapes by triangles, largest
// first), then, if fewer frames could hold the sums, each solid shape into the emptiest share it fits, the
// fullest or the first; the lay of the fewest frames stands, and the simple one where none is fewer. A frame draws the
// first share of the lay that fits its own room; where none does the shapes left are laid anew for that room.
// The shapes that are seen through, that write or test no depth, or that carry a draw order of their own go
// together in the last share, after every solid one, so that three.js orders them among themselves as in one draw.
// Where nothing left fits a frame's room, the solid shape of the fewest triangles (or, with no solid one left,
// the others together) is drawn all the same and the part is told as `over`: the snap's frame always holds a
// part, and a picture is not left unmade. The first part clears the target; the later ones draw onto it.
// The room is kept at the first part and written in for each later one (src/shop/lenskeep3d.ts): the picture is
// of one tick. The same tick drawn again holds no part. A film or preview still has no such bar: its whole draw
// is one part, on the snap's frame.
// Each part is made when the eye's own draw of that frame has ended (the scene's onAfterRender), so that the
// lamp's and the flare's shadows are the snap's frame's own and are not drawn again, and so that the eye's draw
// is over before anything of it is touched (src/core/instances.ts fills each drawn row for the camera of the draw
// in hand: a draw inside the eye's own would leave the lens's rows in it). What the renderer held is put back: its
// target, its headset flag, its shadow flag and its counts; the lens's draws and triangles are kept apart
// (`lensCost`, `parts`). A film still draws the room 16 times: the lens's draw follows the first.
// THE FIELDS ARE ONE SHAPE AND ONE DRAW (the lead's B5896 (2), a trial): `shop.print.field.all`, a list of up to
// `printsKept` squares, each of two triangles on its print's face, with one material that reads the six targets
// and takes from each square's corners which target it reads and the share it is laid with. A square is in the
// list only while its picture is whole; the corners are placed here, in the drawer's own space, from the thing's
// place and turn. While the lens draws into a target the material does not read that target.
// Each square is what the field was: the paper's own
// material numbers (src/shop/props3d.ts, the plain piece: roughness 0.7, metalness 0), its colour the plain
// colour times (1 - m) plus the picture times m, m by the row's two ticks (developShare). It is laid on the
// table's thing of the print (thingOfPrint); the table draws the plain print under it (the lead's B5282).
// UNTIL THE PICTURE IS WHOLE THE FIELD IS LAID WITH m AT 0, through the frame of the last part, however often
// that frame is drawn: the target is not whole when the eye's draw of that frame is made. From the next frame it
// is laid with the row's own m (`prints[].drawn` tells the m it is laid with). The field's program is made in the
// snap's frame and not in a later one (bar P8). The print's own field is left out of its own lens's draw: its
// target is drawn into.
// THE HAND THAT HOLDS THE CAMERA IS LEFT OUT OF THE LENS'S DRAW BY ITS OWN NAME (the lead's B5561 (6)): the root
// the hands name `hands.built.<side>` (the hand, its cuff and its sleeve) of the side that holds the camera's
// thing on the tick the draw is asked for is not shown while the lens's draw is made, and is shown again as it was
// when the draw has ended. Nothing is left out by a sphere or a box: the other hand, its sleeve and every other
// thing before the lens are drawn. The shadows are the eye's frame's own (they are not drawn again), so the
// holding hand's shadow, where it falls in the lens's view, is in the picture. With the camera in no hand nothing
// is left out.
// WHAT STANDS OUTSIDE THE LENS'S VIEW IS LEFT OUT OF THE LENS'S DRAW (the lead's B5574 (5); src/shop/lensview3d.ts):
// by its sphere or its box against the lens's six planes, read once in that draw, and shown again after it.
// A row with no picture: first met late (bar P2), or met in time with no camera thing in the room, or met while
// another row's draw is still in parts, or its frame was never drawn by a scene this drawer stands in. Each is
// named in `late` and stays plain.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { FrameInfo, HandSide, Thing, World } from "../core/world";
import { KINDS } from "../scenes/table/kinds";
import { buildLensKeep, type LensKeepTold } from "./lenskeep3d";
import { leaveOutOfView, showAgain } from "./lensview3d";
import { HAND_ROOT, PRINT_PICTURE, PictureSlots, developShare, holdingHand, lensOf, snapInTime, thingOfPrint } from "./printpicture";

export interface PrintPicturesLast {
  /** The targets alive. */
  targets: number;
  /** The lens's whole draws begun since the drawer was put up, the world's tick each began on, and the renderer's own count of the last, its parts summed. */
  lensDraws: number;
  lensTicks: number[];
  lensCost: { calls: number; triangles: number } | null;
  /**
   * Every part drawn since the drawer was put up: its row, the tick it was drawn on, the renderer's own count of it,
   * its shapes, its time here with the keeping and the handing back (ms), the room it was chosen for (null: no bar
   * on this tier) and whether it was drawn over that room.
   */
  parts: { row: string; tick: number; calls: number; triangles: number; shapes: number; ms: number; room: { calls: number; triangles: number } | null; over: boolean }[];
  /** What was kept at the last snap whose draw took more than one part; null when none has. */
  kept: LensKeepTold | null;
  /** Shapes that left the scene before their part came. */
  lensGone: number;
  /** The shapes left out of the last lens's draw for standing outside its view, and the time that reading took here, ms. */
  lensView: { leftOut: number; ms: number } | null;
  /** What the drawer has made since it was put up. */
  made: { targets: number; textures: number; materials: number; shapes: number; maps: number };
  /** The kept rows left plain because they were first met late (bar P2). */
  late: string[];
  /** Each kept row: its thing's id, whether its picture is whole, how far it has come up, and the share its field is laid with. */
  prints: { row: string; thing: string | null; picture: boolean; share: number; drawn: number }[];
}

export interface PrintPictures {
  readonly group: THREE.Group;
  /** Lays the fields and asks for the lens's draw, from the world and the frame alone. */
  draw(world: Readonly<World>, frame: FrameInfo | undefined): void;
  /** What stood at the frame last drawn: for the capture tools and the tests. */
  last(): PrintPicturesLast;
  /** The px of a kept row's target, rows from the bottom, 4 bytes a px; null when it has none or its picture is not whole. */
  px(row: string): { w: number; h: number; rgba: Uint8Array } | null;
  dispose(): void;
}

export const buildPrintPictures = (parent: THREE.Object3D, cfg: ShowcaseConfig = config): PrintPictures => {
  const group = new THREE.Group();
  group.name = "shop.print.pictures";
  parent.add(group);
  const cap = Math.max(0, Math.floor(cfg.shop.printsKept));
  const N = PRINT_PICTURE.px;
  const kind = KINDS.print;
  const paper = new THREE.Color(kind.colour);
  const made = { targets: 0, textures: 0, materials: 0, shapes: 0, maps: 0 };
  const bars = cfg.budgets.rough;
  const keeper = buildLensKeep();
  const slots = new PictureSlots(cap);
  const targets: (THREE.WebGLRenderTarget | null)[] = [];
  let depth: THREE.DepthTexture | null = null;
  // The field: a square in the face's plane (the thing's x and z), its middle off the face's middle toward the
  // narrow short border by half the two borders' difference; lifted off the face so the face does not cut it.
  const LIFT_M = 0.0002;
  const fieldShape = new THREE.PlaneGeometry(PRINT_PICTURE.fieldM, PRINT_PICTURE.fieldM);
  fieldShape.rotateX(-Math.PI / 2);
  fieldShape.translate(0, kind.size[1] / 2 + LIFT_M, -(PRINT_PICTURE.wideBorderM - PRINT_PICTURE.borderM) / 2);
  // Its box and sphere are made here, once, and not on the first frame that sees it (tests/shop.vr-and-culling.test.ts).
  fieldShape.computeBoundingBox();
  fieldShape.computeBoundingSphere();
  made.shapes++;
  // The one shape of the fields. `fieldShape` is one square as it was made for a field alone; its corners, turned
  // and put where each print lies, are written into the one list. The list's index never changes: the range drawn
  // is the squares laid.
  const FIELD_NAME = "shop.print.field.all";
  const squareAt = fieldShape.attributes.position.array as ArrayLike<number>;
  const squareUp = fieldShape.attributes.normal.array as ArrayLike<number>;
  const squareUv = fieldShape.attributes.uv.array as ArrayLike<number>;
  const squareIndex = fieldShape.index!.array as ArrayLike<number>;
  const CORNERS = squareAt.length / 3;
  const fieldsShape = new THREE.BufferGeometry();
  const fieldAt = new THREE.BufferAttribute(new Float32Array(Math.max(1, cap) * CORNERS * 3), 3);
  const fieldUp = new THREE.BufferAttribute(new Float32Array(Math.max(1, cap) * CORNERS * 3), 3);
  const fieldUv = new THREE.BufferAttribute(new Float32Array(Math.max(1, cap) * CORNERS * 2), 2);
  const fieldShare = new THREE.BufferAttribute(new Float32Array(Math.max(1, cap) * CORNERS), 1);
  const fieldSlot = new THREE.BufferAttribute(new Float32Array(Math.max(1, cap) * CORNERS), 1);
  fieldAt.setUsage(THREE.DynamicDrawUsage);
  fieldUp.setUsage(THREE.DynamicDrawUsage);
  fieldShare.setUsage(THREE.DynamicDrawUsage);
  fieldSlot.setUsage(THREE.DynamicDrawUsage);
  const fieldIndex = new Uint16Array(Math.max(1, cap) * squareIndex.length);
  for (let k = 0; k < Math.max(1, cap); k++) {
    for (let i = 0; i < squareIndex.length; i++) fieldIndex[k * squareIndex.length + i] = k * CORNERS + squareIndex[i];
    for (let i = 0; i < squareUv.length; i++) (fieldUv.array as Float32Array)[k * squareUv.length + i] = squareUv[i];
    // Before a square is laid every corner lies where one square lies at the drawer's own middle: the box is never empty.
    for (let i = 0; i < squareAt.length; i++) {
      (fieldAt.array as Float32Array)[k * squareAt.length + i] = squareAt[i];
      (fieldUp.array as Float32Array)[k * squareUp.length + i] = squareUp[i];
    }
  }
  fieldsShape.setAttribute("position", fieldAt);
  fieldsShape.setAttribute("normal", fieldUp);
  fieldsShape.setAttribute("aPrintUv", fieldUv);
  fieldsShape.setAttribute("aPrintShare", fieldShare);
  fieldsShape.setAttribute("aPrintSlot", fieldSlot);
  fieldsShape.setIndex(new THREE.BufferAttribute(fieldIndex, 1));
  fieldsShape.setDrawRange(0, 0);
  // Its box and sphere are made here, once, and set anew with the corners: they hold every corner of the list.
  const fieldsBox = new THREE.Box3().setFromBufferAttribute(fieldAt);
  fieldsShape.boundingBox = fieldsBox;
  fieldsShape.boundingSphere = fieldsBox.getBoundingSphere(new THREE.Sphere());
  made.shapes++;
  /** The picture each slot's squares read: the slot's target once it is made; null while the lens draws into it. */
  const pictures: { value: THREE.Texture | null }[] = [];
  for (let i = 0; i < cap; i++) pictures.push({ value: null });
  const fieldMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0 });
  fieldMaterial.name = FIELD_NAME;
  fieldMaterial.onBeforeCompile = (shader) => {
    let samplers = "";
    let pick = "\tvec4 printPicture = vec4( 1.0 );\n";
    for (let i = 0; i < cap; i++) {
      shader.uniforms[`uPrintPicture${i}`] = pictures[i];
      samplers += `uniform sampler2D uPrintPicture${i};\n`;
      // Every picture is read at every px and one is taken: a read inside a branch has no smaller copies to choose from.
      pick += `\tvec4 printPicture${i} = texture2D( uPrintPicture${i}, vPrintUv );\n\tif ( vPrintSlot > ${(i - 0.5).toFixed(1)} ) printPicture = printPicture${i};\n`;
    }
    shader.uniforms.uPrintPaper = { value: paper };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aPrintUv;\nattribute float aPrintShare;\nattribute float aPrintSlot;\nvarying vec2 vPrintUv;\nvarying float vPrintShare;\nvarying float vPrintSlot;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n\tvPrintUv = aPrintUv;\n\tvPrintShare = aPrintShare;\n\tvPrintSlot = aPrintSlot;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${samplers}uniform vec3 uPrintPaper;\nvarying vec2 vPrintUv;\nvarying float vPrintShare;\nvarying float vPrintSlot;`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${pick}\tdiffuseColor *= printPicture;\n\tdiffuseColor.rgb = mix( uPrintPaper, diffuseColor.rgb, vPrintShare );`);
  };
  made.materials++;
  const fieldMesh = new THREE.Mesh(fieldsShape, fieldMaterial);
  fieldMesh.name = FIELD_NAME;
  fieldMesh.visible = false;
  fieldMesh.castShadow = false;
  fieldMesh.receiveShadow = true;
  group.add(fieldMesh);
  /** Whether the one shape holds only the square of the row whose lens's draw is asked for, drawn to make its program. */
  let making = false;
  let squares = 0;
  let squaresDirty = false;
  const squareMatrix = new THREE.Matrix4();
  const squarePlace = new THREE.Vector3();
  const squareTurn = new THREE.Quaternion();
  const squareOne = new THREE.Vector3(1, 1, 1);
  const squareCorner = new THREE.Vector3();
  const put = (list: Float32Array, at: number, value: number): void => {
    const v = Math.fround(value);
    if (list[at] === v) return;
    list[at] = v;
    squaresDirty = true;
  };
  /** Writes the next square: where the thing lies, the slot whose target it reads and the share it is laid with. */
  const putSquare = (thing: Readonly<Thing>, slot: number, share: number): void => {
    if (squares >= cap) return;
    const k = squares++;
    squarePlace.set(thing.p[0], thing.p[1], thing.p[2]);
    squareTurn.set(thing.q[0], thing.q[1], thing.q[2], thing.q[3]);
    squareMatrix.compose(squarePlace, squareTurn, squareOne);
    const at = fieldAt.array as Float32Array;
    const up = fieldUp.array as Float32Array;
    for (let c = 0; c < CORNERS; c++) {
      squareCorner.set(squareAt[c * 3], squareAt[c * 3 + 1], squareAt[c * 3 + 2]).applyMatrix4(squareMatrix);
      const i = (k * CORNERS + c) * 3;
      put(at, i, squareCorner.x);
      put(at, i + 1, squareCorner.y);
      put(at, i + 2, squareCorner.z);
      squareCorner.set(squareUp[c * 3], squareUp[c * 3 + 1], squareUp[c * 3 + 2]).applyQuaternion(squareTurn);
      put(up, i, squareCorner.x);
      put(up, i + 1, squareCorner.y);
      put(up, i + 2, squareCorner.z);
      put(fieldShare.array as Float32Array, k * CORNERS + c, share);
      put(fieldSlot.array as Float32Array, k * CORNERS + c, slot);
    }
  };
  /** Sets what the one shape draws from the squares written this frame. */
  const endSquares = (): void => {
    const n = squares * squareIndex.length;
    // The corners past the squares laid lie on the first corner laid: the box holds the squares laid and no more.
    if (squares > 0) {
      const at = fieldAt.array as Float32Array;
      for (let i = squares * CORNERS; i < Math.max(1, cap) * CORNERS; i++) for (let a = 0; a < 3; a++) put(at, i * 3 + a, at[a]);
    }
    if (fieldsShape.drawRange.count !== n) {
      fieldsShape.setDrawRange(0, n);
      squaresDirty = true;
    }
    if (squaresDirty) {
      squaresDirty = false;
      fieldAt.needsUpdate = true;
      fieldUp.needsUpdate = true;
      fieldShare.needsUpdate = true;
      fieldSlot.needsUpdate = true;
      fieldsBox.setFromBufferAttribute(fieldAt);
      fieldsBox.getBoundingSphere(fieldsShape.boundingSphere!);
    }
    fieldMaterial.colorWrite = !making;
    fieldMaterial.depthWrite = !making;
    fieldMesh.visible = squares > 0;
  };
  const lensCamera = new THREE.PerspectiveCamera(PRINT_PICTURE.lensDegrees, 1, PRINT_PICTURE.nearM, 100);

  // What the drawer knows of each kept row: made when the row is first met, let go when the row is no longer kept.
  interface Known { id: string; tick: number; key: string; slot: number; late: boolean; pictured: boolean; lensTick: number; wholeTick: number }
  const known: Known[] = [];
  const lensTicks: number[] = [];
  /** The row whose lens's draw is asked for or is in parts; null at every other time. */
  let pending: Known | null = null;
  let pendingTick = 0;
  /** The hand that holds the camera on the tick the lens's draw is asked for, or null: left out of that draw. */
  let pendingHand: HandSide | null = null;
  /** Whether the first part is drawn; the tick of the part last drawn; whether the frame in hand may hold a part. */
  let begun = false;
  let partTick = -1;
  let armed = false;
  let drawTick = 0;
  let limited = true;
  let keptAny = false;
  let gone = 0;
  /** What the frame before drew in all, read before the page resets its counts. */
  const before = { calls: 0, triangles: 0 };
  /** The shapes still to be drawn: the solid ones first, by triangles, largest first. */
  interface Left { o: THREE.Object3D; calls: number; triangles: number; solid: boolean; share: number }
  const left: Left[] = [];
  /** The lay standing for the shapes left: how many frames' shares it holds (0: none), and each share's sums while it is made. */
  let layCount = 0;
  const shareCalls: number[] = [];
  const shareTriangles: number[] = [];
  const part = new Set<THREE.Object3D>();
  const rest: THREE.Object3D[] = [];
  const masked: THREE.Object3D[] = [];
  const masks: number[] = [];
  const parts: PrintPicturesLast["parts"] = [];
  let sighted = false;
  let busy = false;
  let lastRenderer: THREE.WebGLRenderer | null = null;
  let lensCost: { calls: number; triangles: number } | null = null;
  let lensView: { leftOut: number; ms: number } | null = null;
  /** The shapes hidden for the lens's draw in hand; empty at every other time. */
  const outOfView: THREE.Object3D[] = [];
  // What stood at the frame last drawn, one record a kept row, used again each frame.
  const lastPrints: { row: string; thing: string | null; known: Known | null; share: number; drawn: number }[] = [];
  let lastCount = 0;
  const knownOf = (row: Readonly<{ id: string; tick: number }>): Known | null => {
    for (let k = 0; k < known.length; k++) if (known[k].id === row.id && known[k].tick === row.tick) return known[k];
    return null;
  };

  const targetOf = (slot: number): THREE.WebGLRenderTarget => {
    let target = targets[slot] ?? null;
    if (!target) {
      if (!depth) {
        depth = new THREE.DepthTexture(N, N);
        made.textures++;
      }
      target = new THREE.WebGLRenderTarget(N, N, { depthTexture: depth, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace });
      target.texture.name = `shop.print.picture.${slot}`;
      targets[slot] = target;
      pictures[slot].value = target.texture;
      made.targets++;
    }
    return target;
  };

  const lensFrustum = new THREE.Frustum();
  const lensScreen = new THREE.Matrix4();
  type Drawn = THREE.Mesh & { isInstancedMesh?: boolean; count?: number; isSprite?: boolean; isPoints?: boolean; isLine?: boolean };
  const isDrawn = (o: THREE.Object3D): o is Drawn => {
    const x = o as { isMesh?: boolean; isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
    return x.isMesh === true || x.isPoints === true || x.isLine === true || x.isSprite === true;
  };
  /**
   * What one shape costs the renderer, as three.js counts it (WebGLRenderer.renderBufferDirect, WebGLInfo.update):
   * a draw for each shown material's run of the geometry, twice for a material seen through from both sides; the
   * triangles of a run are its count over 3, times the instances drawn. Puts the shape into `left` if it draws.
   */
  const cost = (o: Drawn): void => {
    const g = o.geometry as (THREE.BufferGeometry & { isInstancedBufferGeometry?: boolean; instanceCount?: number; _maxInstanceCount?: number }) | undefined;
    if (!g) return;
    const index = g.index;
    const position = g.attributes.position as THREE.BufferAttribute | undefined;
    if (!index && (!position || position.count === 0)) return;
    const total = index ? index.count : position!.count;
    const many = o.isInstancedMesh ? (o.count ?? 0) : g.isInstancedBufferGeometry ? Math.min(g.instanceCount ?? 0, g._maxInstanceCount ?? Infinity) : 1;
    if (many <= 0) return;
    let calls = 0;
    let triangles = 0;
    let solid = o.renderOrder === 0 && (o as { isMesh?: boolean }).isMesh === true;
    const run = (m: THREE.Material | undefined, start: number, count: number): void => {
      if (!m || !m.visible) return;
      const from = Math.max(g.drawRange.start, start, 0);
      const to = Math.min(g.drawRange.start + g.drawRange.count, start + count, total);
      const n = to - from;
      if (n < 0 || !Number.isFinite(n)) return;
      const wire = (m as { wireframe?: boolean }).wireframe === true;
      const twice = m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass ? 2 : 1;
      calls += twice;
      if ((o as { isMesh?: boolean }).isMesh === true && !wire) triangles += twice * many * (n / 3);
      else if (o.isSprite) triangles += twice * (n / 3);
      if (m.transparent || !m.depthWrite || !m.depthTest || m.depthFunc !== THREE.LessEqualDepth || !m.colorWrite || m.stencilWrite || wire) solid = false;
    };
    if (Array.isArray(o.material)) {
      for (let i = 0; i < g.groups.length; i++) run(o.material[g.groups[i].materialIndex ?? 0], g.groups[i].start, g.groups[i].count);
    } else run(o.material, 0, Infinity);
    if (calls === 0) return;
    left.push({ o, calls, triangles, solid, share: -1 });
  };
  /** three.js's own test of a shape against the lens's view (WebGLRenderer.projectObject): what it leaves out is not counted. */
  const inLensView = (o: Drawn): boolean => !o.frustumCulled || (o.isSprite ? lensFrustum.intersectsSprite(o as unknown as THREE.Sprite) : lensFrustum.intersectsObject(o));
  const walkShown = (o: THREE.Object3D): void => {
    if (!o.visible) return;
    if (isDrawn(o) && o.layers.test(lensCamera.layers) && inLensView(o)) cost(o);
    const kids = o.children;
    for (let i = 0; i < kids.length; i++) walkShown(kids[i]);
  };
  const inScene = (o: THREE.Object3D, scene: THREE.Scene): boolean => {
    let root: THREE.Object3D = o;
    while (root.parent) root = root.parent;
    return root === scene;
  };
  /**
   * The simple lay, one room for every frame: a frame at a time, each solid shape left that still fits, largest
   * first; the others with the last share if they fit it, else in a share of their own. Returns the shares, or 0
   * where a shape alone (or the others together) is over the room.
   */
  const layInTurn = (roomCalls: number, roomTriangles: number): number => {
    let solids = 0;
    let otherCalls = 0;
    let otherTriangles = 0;
    for (let i = 0; i < left.length; i++) {
      const s = left[i];
      s.share = -1;
      if (s.solid) solids++;
      else {
        otherCalls += s.calls;
        otherTriangles += s.triangles;
      }
    }
    let n = 0;
    let placed = 0;
    while (placed < solids) {
      let calls = 0;
      let triangles = 0;
      let took = 0;
      for (let i = 0; i < left.length; i++) {
        const s = left[i];
        if (!s.solid || s.share >= 0 || calls + s.calls > roomCalls || triangles + s.triangles > roomTriangles) continue;
        s.share = n;
        calls += s.calls;
        triangles += s.triangles;
        took++;
      }
      if (took === 0) return 0;
      placed += took;
      shareCalls[n] = calls;
      shareTriangles[n] = triangles;
      n++;
    }
    if (solids < left.length) {
      if (n === 0 || shareCalls[n - 1] + otherCalls > roomCalls || shareTriangles[n - 1] + otherTriangles > roomTriangles) {
        if (otherCalls > roomCalls || otherTriangles > roomTriangles) return 0;
        n++;
      }
      for (let i = 0; i < left.length; i++) if (!left[i].solid) left[i].share = n - 1;
    }
    return n;
  };
  /**
   * A lay of `k` shares, the others in the last: each solid shape, largest first, into the emptiest share it fits
   * (`way` 0), the fullest (1) or the first (2), by triangles. Returns whether every shape found a share.
   */
  const layInto = (k: number, roomCalls: number, roomTriangles: number, way: 0 | 1 | 2): boolean => {
    for (let b = 0; b < k; b++) {
      shareCalls[b] = 0;
      shareTriangles[b] = 0;
    }
    for (let i = 0; i < left.length; i++) {
      const s = left[i];
      if (s.solid) continue;
      s.share = k - 1;
      shareCalls[k - 1] += s.calls;
      shareTriangles[k - 1] += s.triangles;
    }
    if (shareCalls[k - 1] > roomCalls || shareTriangles[k - 1] > roomTriangles) return false;
    for (let i = 0; i < left.length; i++) {
      const s = left[i];
      if (!s.solid) continue;
      let at = -1;
      for (let b = 0; b < k; b++) {
        if (shareCalls[b] + s.calls > roomCalls || shareTriangles[b] + s.triangles > roomTriangles) continue;
        if (at < 0 || (way === 0 && shareTriangles[b] < shareTriangles[at]) || (way === 1 && shareTriangles[b] > shareTriangles[at])) at = b;
        if (way === 2) break;
      }
      if (at < 0) return false;
      s.share = at;
      shareCalls[at] += s.calls;
      shareTriangles[at] += s.triangles;
    }
    return true;
  };
  /** Lays the shapes left over the fewest frames found for this room; `layCount` is 0 where no lay holds the room. */
  const lay = (roomCalls: number, roomTriangles: number): void => {
    const turn = layInTurn(roomCalls, roomTriangles);
    layCount = turn;
    if (turn === 0) return;
    let calls = 0;
    let triangles = 0;
    for (let i = 0; i < left.length; i++) {
      calls += left[i].calls;
      triangles += left[i].triangles;
    }
    const least = Math.max(1, Math.ceil(calls / roomCalls), Math.ceil(triangles / roomTriangles));
    if (least >= turn) return;
    for (let k = least; k < turn; k++) {
      if (layInto(k, roomCalls, roomTriangles, 0) || layInto(k, roomCalls, roomTriangles, 1) || layInto(k, roomCalls, roomTriangles, 2)) {
        layCount = k;
        return;
      }
    }
    layInTurn(roomCalls, roomTriangles);
  };
  /** Chooses this frame's part from what is left, by the room; returns whether it is drawn over the room. */
  const choose = (roomCalls: number, roomTriangles: number): boolean => {
    part.clear();
    if (left.length === 0) return false;
    if (Number.isFinite(roomCalls) && Number.isFinite(roomTriangles)) {
      // The standing lay's first share that fits this frame's room; if none fits, the shapes left are laid anew for it.
      for (let again = 0; again < 2; again++) {
        if (layCount === 0 || again === 1) lay(roomCalls, roomTriangles);
        if (layCount === 0) break;
        // The last share holds the others: it is drawn only when no shape is left outside it.
        let outside = false;
        for (let i = 0; i < left.length; i++) if (left[i].share !== layCount - 1) outside = true;
        for (let b = 0; b < layCount; b++) {
          if (b === layCount - 1 && outside) continue;
          let calls = 0;
          let triangles = 0;
          let any = false;
          for (let i = 0; i < left.length; i++) {
            if (left[i].share !== b) continue;
            calls += left[i].calls;
            triangles += left[i].triangles;
            any = true;
          }
          if (!any || calls > roomCalls || triangles > roomTriangles) continue;
          for (let i = 0; i < left.length; i++) if (left[i].share === b) part.add(left[i].o);
          return false;
        }
      }
      layCount = 0;
    }
    let calls = 0;
    let triangles = 0;
    let solids = 0;
    let last = -1;
    let otherCalls = 0;
    let otherTriangles = 0;
    for (let i = 0; i < left.length; i++) {
      const s = left[i];
      if (!s.solid) {
        otherCalls += s.calls;
        otherTriangles += s.triangles;
        continue;
      }
      solids++;
      last = i;
      if (calls + s.calls > roomCalls || triangles + s.triangles > roomTriangles) continue;
      part.add(s.o);
      calls += s.calls;
      triangles += s.triangles;
    }
    if (part.size === solids && solids < left.length && calls + otherCalls <= roomCalls && triangles + otherTriangles <= roomTriangles) {
      for (let i = 0; i < left.length; i++) if (!left[i].solid) part.add(left[i].o);
    }
    if (part.size > 0 || left.length === 0) return false;
    // Nothing left fits this frame's room: the solid shape of the fewest triangles, or the others together.
    if (last >= 0) part.add(left[last].o);
    else for (let i = 0; i < left.length; i++) part.add(left[i].o);
    return true;
  };

  const lensDraw = (r: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.Camera): void => {
    // Only after the eye's own draw of the room: not after a draw that gives every shape one material.
    if (busy || pending === null || !armed || scene.overrideMaterial) return;
    const job = pending;
    const first = !begun;
    armed = false;
    busy = true;
    lastRenderer = r;
    const from = performance.now();
    const count = r.info.render;
    const keep = { target: r.getRenderTarget(), face: r.getActiveCubeFace(), level: r.getActiveMipmapLevel(), xr: r.xr.enabled, shadows: r.shadowMap.autoUpdate, reset: r.info.autoReset, calls: count.calls, triangles: count.triangles, points: count.points, lines: count.lines, clear: r.autoClear, back: scene.background, walk: scene.matrixWorldAutoUpdate, hook: scene.onBeforeRender };
    // The one shape of the fields does not read the target the lens draws into; and where it holds only this row's
    // square (drawn for its program) it is left out of the first part, as that row's field was.
    const shown = fieldMesh.visible;
    const read = pictures[job.slot].value;
    const hand = first && pendingHand ? (scene.getObjectByName(HAND_ROOT[pendingHand]) ?? null) : null;
    const handShown = hand ? hand.visible : false;
    let told: PrintPicturesLast["parts"][number] | null = null;
    try {
      r.xr.enabled = false;
      r.shadowMap.autoUpdate = false;
      r.info.autoReset = false;
      pictures[job.slot].value = null;
      if (first) {
        if (making) fieldMesh.visible = false;
        if (hand) hand.visible = false;
        const far = (eye as THREE.PerspectiveCamera).far;
        if (Number.isFinite(far) && far > PRINT_PICTURE.nearM) lensCamera.far = far;
        lensCamera.layers.mask = eye.layers.mask;
        lensCamera.updateProjectionMatrix();
        const at = performance.now();
        const leftOut = leaveOutOfView(scene, lensCamera, outOfView);
        lensView = { leftOut, ms: performance.now() - at };
        // The shapes the lens draws, as they stand now: the solid ones first, by triangles, largest first.
        left.length = 0;
        layCount = 0;
        lensScreen.multiplyMatrices(lensCamera.projectionMatrix, lensCamera.matrixWorldInverse);
        lensFrustum.setFromProjectionMatrix(lensScreen, THREE.WebGLCoordinateSystem, lensCamera.reversedDepth);
        walkShown(scene);
        left.sort((a, b) => (a.solid === b.solid ? b.triangles - a.triangles : a.solid ? -1 : 1));
        begun = true;
        lensTicks.push(pendingTick);
        lensCost = { calls: 0, triangles: 0 };
      } else {
        for (let i = left.length - 1; i >= 0; i--) {
          if (inScene(left[i].o, scene)) continue;
          left.splice(i, 1);
          gone++;
        }
      }
      const roomCalls = limited ? bars.drawCalls - Math.max(keep.calls, before.calls) : Infinity;
      const roomTriangles = limited ? bars.triangles - Math.max(keep.triangles, before.triangles) : Infinity;
      const over = choose(roomCalls, roomTriangles);
      // A lens that sees no shape at all still makes its one draw on the snap's frame: the target is the room's empty ground.
      if (part.size > 0 || first) {
        const whole = first && part.size === left.length;
        if (!whole) {
          // Every shape that is not of this part is given no layer for this draw (a hidden parent would hide its children).
          rest.length = 0;
          for (let i = 0; i < left.length; i++) if (!part.has(left[i].o)) rest.push(left[i].o);
          masked.length = 0;
          masks.length = 0;
          scene.traverse((o) => {
            if (!isDrawn(o) || part.has(o) || o.layers.mask === 0) return;
            masked.push(o);
            masks.push(o.layers.mask);
            o.layers.mask = 0;
          });
          // Inside the draw, when the scene's own before-draw hook has run: the room is kept (the first part) or the kept room is written in.
          const was = scene.onBeforeRender;
          scene.onBeforeRender = (...given) => {
            was.apply(scene, given);
            if (first) {
              keeper.take(r, scene, rest);
              keptAny = true;
            } else keeper.put(scene, part);
          };
          if (!first) {
            // three.js refreshes a skeleton's bones, a shape's lists and an instanced row once for each frame number
            // (WebGLObjects.update), and steps the number only after it has listed a draw's shapes; the eye's shadow
            // pass has refreshed them under the number this draw would list with, so the kept bones, lists and rows
            // written in here would not be sent. The number is three.js's own count of draws; it is stepped once more.
            count.frame++;
            keeper.mapsIn();
            scene.matrixWorldAutoUpdate = false;
            r.autoClear = false;
            scene.background = null;
          }
        }
        r.setRenderTarget(targetOf(job.slot));
        if (first) r.clear();
        r.render(scene, lensCamera);
        const calls = count.calls - keep.calls;
        const triangles = count.triangles - keep.triangles;
        lensCost!.calls += calls;
        lensCost!.triangles += triangles;
        told = { row: job.id, tick: drawTick, calls, triangles, shapes: part.size, ms: 0, room: limited ? { calls: roomCalls, triangles: roomTriangles } : null, over };
        parts.push(told);
        for (let i = left.length - 1; i >= 0; i--) if (part.has(left[i].o)) left.splice(i, 1);
        if (first && !whole) {
          const spares = keeper.told().spares;
          keeper.holdMaps(r);
          made.maps += keeper.told().spares - spares;
        }
      }
      partTick = drawTick;
      if (left.length === 0) {
        job.pictured = true;
        job.wholeTick = drawTick;
        pending = null;
      }
    } finally {
      scene.onBeforeRender = keep.hook;
      for (let i = 0; i < masked.length; i++) masked[i].layers.mask = masks[i];
      masked.length = 0;
      masks.length = 0;
      if (!first) keeper.handBack();
      scene.matrixWorldAutoUpdate = keep.walk;
      r.autoClear = keep.clear;
      scene.background = keep.back;
      part.clear();
      pictures[job.slot].value = read;
      if (first) {
        fieldMesh.visible = shown;
        showAgain(outOfView);
        if (hand) hand.visible = handShown;
      }
      r.xr.enabled = keep.xr;
      r.shadowMap.autoUpdate = keep.shadows;
      r.setRenderTarget(keep.target, keep.face, keep.level);
      r.info.autoReset = keep.reset;
      count.calls = keep.calls;
      count.triangles = keep.triangles;
      count.points = keep.points;
      count.lines = keep.lines;
      busy = false;
      if (told) told.ms = performance.now() - from;
    }
  };
  // The scene this drawer stands in. Its onAfterRender is taken ONLY WHILE a part of a lens's draw waits, and given
  // back as soon as that part is drawn or let go: on every frame that holds no part the scene's own is untouched. (It was taken
  // once, the first time a frame was laid, and kept. MEASURED Dec 9, 2026, tests/shop.printpicture.browser.test.ts,
  // rough tier: a tool that puts its own function there for one still and puts the old one back, as that file's
  // stills do, took this drawer's with it: after the still of tick 400 no lens's draw was made, 0 of 8.)
  const sceneOf = (): THREE.Scene | null => {
    let root: THREE.Object3D = group;
    while (root.parent) root = root.parent;
    return (root as THREE.Scene).isScene ? (root as THREE.Scene) : null;
  };
  let hooked: THREE.Scene | null = null;
  let hookedBefore: THREE.Scene["onAfterRender"] | null = null;
  let hookedOurs: THREE.Scene["onAfterRender"] | null = null;
  const unhook = (): void => {
    // Given back only if it is still ours: if another has laid its own over ours since, ours stays under it and does nothing.
    if (hooked && hookedBefore && hooked.onAfterRender === hookedOurs) hooked.onAfterRender = hookedBefore;
    hooked = null;
    hookedBefore = null;
    hookedOurs = null;
  };
  const hook = (scene: THREE.Scene): void => {
    if (hooked === scene && scene.onAfterRender === hookedOurs) return;
    unhook();
    const before = scene.onAfterRender;
    const ours: THREE.Scene["onAfterRender"] = (...given) => {
      before.apply(scene, given);
      lensDraw(given[0] as THREE.WebGLRenderer, scene, given[2]);
      if (!armed && !busy && hookedOurs === ours) unhook();
    };
    scene.onAfterRender = ours;
    hooked = scene;
    hookedBefore = before;
    hookedOurs = ours;
  };

  const cameraOf = (world: Readonly<World>): Thing | null => {
    const list = world.things?.list;
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (t && t.kind === "camera" && t.where !== "away") return t;
    }
    return null;
  };

  return {
    group,
    draw(world, frame): void {
      const rows = Array.isArray(world.shop?.prints) ? world.shop.prints : [];
      const live = !frame || frame.frame < 0;
      const scene = sceneOf();
      drawTick = world.tick;
      limited = !frame || frame.tier === "rough";
      // What the frame before drew in all: read here, before the page that draws resets its counts for this frame.
      if (lastRenderer) {
        before.calls = lastRenderer.info.render.calls;
        before.triangles = lastRenderer.info.render.triangles;
      }
      // A lens's draw asked for on another tick was never begun on its own: that row stays plain.
      if (pending !== null && !begun && world.tick !== pendingTick) {
        pending.late = true;
        pending.slot = -1;
        pending = null;
      }
      // A row no longer kept is forgotten; its target goes to the next print met in time.
      for (let k = known.length - 1; k >= 0; k--) {
        const e = known[k];
        let kept = false;
        for (let i = 0; i < rows.length; i++) if (rows[i].id === e.id && rows[i].tick === e.tick) { kept = true; break; }
        if (kept) continue;
        if (pending === e) pending = null;
        known.splice(k, 1);
      }
      squares = 0;
      making = false;
      let makingThing: Readonly<Thing> | null = null;
      let makingSlot = -1;
      lastCount = 0;
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        let e = knownOf(row);
        if (!e) {
          // First met (this alone makes anything): in time and with a lens to draw through, or plain for good.
          e = { id: row.id, tick: row.tick, key: `${row.id}@${row.tick}`, slot: -1, late: true, pictured: false, lensTick: world.tick, wholeTick: Infinity };
          known.push(e);
          // One lens's draw at a time: a row met while another's is still in parts stays plain.
          const lens = scene && pending === null && snapInTime(world.tick, row.tick, live, cfg) ? cameraOf(world) : null;
          const at = lens ? lensOf(lens) : null;
          const took = at ? slots.take(e.key, known.filter((k) => k.slot >= 0).map((k) => k.key)) : null;
          if (at && took) {
            e.slot = took.slot;
            e.late = false;
            targetOf(e.slot);
            lensCamera.position.set(at.p[0], at.p[1], at.p[2]);
            lensCamera.quaternion.set(at.q[0], at.q[1], at.q[2], at.q[3]);
            pending = e;
            pendingTick = world.tick;
            pendingHand = lens ? holdingHand(world, lens) : null;
            begun = false;
            partTick = -1;
          }
        }
        const thing = thingOfPrint(world, row);
        const share = developShare(world.tick, row);
        let laid = 0;
        if ((e.pictured || pending === e) && e.slot >= 0 && thing) {
          // Until the frame after the target is whole the paper is the plain paper: no square is laid over it. On the
          // frame the row is met, before the lens's first part, with no square whole, the one shape is drawn once with
          // that row's square alone and writes no colour and no depth: three.js makes its program and sends its lists
          // on the snap's frame, not on the frame it is first seen.
          const whole = e.pictured && world.tick > e.wholeTick;
          laid = whole ? share : 0;
          if (whole) putSquare(thing, e.slot, laid);
          else if (pending === e && !begun) {
            makingThing = thing;
            makingSlot = e.slot;
          }
        }
        let rec = lastPrints[lastCount];
        if (!rec) {
          rec = { row: "", thing: null, known: null, share: 0, drawn: 0 };
          lastPrints[lastCount] = rec;
        }
        rec.row = row.id;
        rec.thing = thing ? thing.id : null;
        rec.known = e;
        rec.share = share;
        rec.drawn = laid;
        lastCount++;
      }
      if (squares === 0 && makingThing !== null) {
        making = true;
        putSquare(makingThing, makingSlot, 0);
      }
      endSquares();
      // A part waits for this frame: the first of a draw asked for on this tick (the same frame drawn again before it
      // is made keeps the one hook), or the next of a draw in parts on a tick that holds none yet.
      armed = pending !== null && scene !== null && (!begun || world.tick !== partTick);
      if (armed && scene) hook(scene);
      else unhook();
      // The first sight of the room's lists, once, when the camera is first in it (src/shop/lenskeep3d.ts).
      if (limited && scene && !sighted && cameraOf(world)) {
        sighted = true;
        keeper.see(scene);
      }
    },
    last(): PrintPicturesLast {
      let alive = 0;
      for (let i = 0; i < targets.length; i++) if (targets[i]) alive++;
      return {
        targets: alive,
        lensDraws: lensTicks.length,
        lensTicks: [...lensTicks],
        lensCost: lensCost ? { ...lensCost } : null,
        parts: parts.map((p) => ({ ...p, room: p.room ? { ...p.room } : null })),
        kept: keptAny ? keeper.told() : null,
        lensGone: gone,
        lensView: lensView ? { ...lensView } : null,
        made: { ...made },
        late: known.filter((e) => e.late).map((e) => e.id),
        prints: lastPrints.slice(0, lastCount).map((p) => ({ row: p.row, thing: p.thing, picture: p.known !== null && p.known.pictured, share: p.share, drawn: p.drawn })),
      };
    },
    px(row): { w: number; h: number; rgba: Uint8Array } | null {
      if (!lastRenderer) return null;
      for (let k = 0; k < known.length; k++) {
        const e = known[k];
        if (e.id !== row || !e.pictured || e.slot < 0) continue;
        const target = targets[e.slot];
        if (!target) return null;
        const rgba = new Uint8Array(N * N * 4);
        lastRenderer.readRenderTargetPixels(target, 0, 0, N, N, rgba);
        return { w: N, h: N, rgba };
      }
      return null;
    },
    dispose(): void {
      pending = null;
      armed = false;
      unhook();
      keeper.dispose();
      for (const target of targets) target?.dispose();
      targets.length = 0;
      depth?.dispose();
      depth = null;
      fieldMaterial.dispose();
      fieldsShape.dispose();
      fieldShape.dispose();
      group.removeFromParent();
    },
  };
};
