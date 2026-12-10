// THE PRINT'S PICTURE, DRAWN (kit/13-SHOP.md, the camera's row; the lead's B5253 (4), B5282, B5338 (b), Dec 9, 2026).
// The bars are kit/notes/shop/PRINT-PICTURE-BARS.md on the shop's notes branch, P1 to P14; what needs no page is in
// src/shop/printpicture.ts. Here: the targets, the lens's draw and the field on each kept print's face.
//
// FORM A (the lead's B5338 (b)): one whole draw of the room through the lens on the snap's frame, and none on any
// other frame. The draw is made when the eye's own draw of that frame has ended (the scene's onAfterRender), so
// that the lamp's and the flare's shadows are that frame's own and are not drawn again, and so that the eye's draw
// is over before anything of it is touched (src/core/instances.ts fills each drawn row for the camera of the draw
// in hand: a draw inside the eye's own would leave the lens's rows in it). What the renderer held is put back: its
// target, its headset flag, its shadow flag and its counts; the lens's draws and triangles are kept apart
// (`lensCost`). A film still draws the room 16 times: the lens's draw follows the first.
// The field is one flat shape of two triangles on the print's face (`shop.print.field.N`): the paper's own
// material numbers (src/shop/props3d.ts, the plain piece: roughness 0.7, metalness 0), its colour the plain
// colour times (1 - m) plus the picture times m, m by the row's two ticks (developShare). It is laid on the
// table's thing of the print (thingOfPrint); the table draws the plain print under it (the lead's B5282).
// ON THE LENS'S OWN TICK THE FIELD IS LAID WITH m AT 0: the target is not yet drawn when the eye's draw of that
// frame is made, so the field is the plain colour in that frame however often the frame is drawn (m there would
// be 1 or 2 of 240 in a capture, up to 4 of 240 in live play); the field's program is made in that frame and not
// in a later one (bar P8). The print's own field is left out of its own lens's draw: its target is drawn into.
// THE HAND THAT HOLDS THE CAMERA IS LEFT OUT OF THE LENS'S DRAW BY ITS OWN NAME (the lead's B5561 (6)): the root
// the hands name `hands.built.<side>` (the hand, its cuff and its sleeve) of the side that holds the camera's
// thing on the tick the draw is asked for is not shown while the lens's draw is made, and is shown again as it was
// when the draw has ended. Nothing is left out by a sphere or a box: the other hand, its sleeve and every other
// thing before the lens are drawn. The shadows are the eye's frame's own (they are not drawn again), so the
// holding hand's shadow, where it falls in the lens's view, is in the picture. With the camera in no hand nothing
// is left out.
// WHAT STANDS OUTSIDE THE LENS'S VIEW IS LEFT OUT OF THE LENS'S DRAW (the lead's B5574 (5); src/shop/lensview3d.ts):
// by its sphere or its box against the lens's six planes, read once in that draw, and shown again after it.
// A row with no picture: first met late (bar P2), or met in time with no camera thing in the room, or its frame
// was never drawn by a scene this drawer stands in. Each is named in `late` and stays plain.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { FrameInfo, HandSide, Thing, World } from "../core/world";
import { KINDS } from "../scenes/table/kinds";
import { leaveOutOfView, showAgain } from "./lensview3d";
import { HAND_ROOT, PRINT_PICTURE, PictureSlots, developShare, holdingHand, lensOf, snapInTime, thingOfPrint } from "./printpicture";

export interface PrintPicturesLast {
  /** The targets alive. */
  targets: number;
  /** The lens's draws made since the drawer was put up, the world's tick of each, and the renderer's own count of the last. */
  lensDraws: number;
  lensTicks: number[];
  lensCost: { calls: number; triangles: number } | null;
  /** The shapes left out of the last lens's draw for standing outside its view, and the time that reading took here, ms. */
  lensView: { leftOut: number; ms: number } | null;
  /** What the drawer has made since it was put up. */
  made: { targets: number; textures: number; materials: number; shapes: number };
  /** The kept rows left plain because they were first met late (bar P2). */
  late: string[];
  /** Each kept row: its thing's id, whether it has its picture, how far it has come up. */
  prints: { row: string; thing: string | null; picture: boolean; share: number }[];
}

export interface PrintPictures {
  readonly group: THREE.Group;
  /** Lays the fields and asks for the lens's draw, from the world and the frame alone. */
  draw(world: Readonly<World>, frame: FrameInfo | undefined): void;
  /** What stood at the frame last drawn: for the capture tools and the tests. */
  last(): PrintPicturesLast;
  /** The px of a kept row's target, rows from the bottom, 4 bytes a px; null when it has none or no draw has been made. */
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
  const made = { targets: 0, textures: 0, materials: 0, shapes: 0 };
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
  const fields: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>[] = [];
  const shares: { value: number }[] = [];
  for (let i = 0; i < cap; i++) {
    const share = { value: 0 };
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0 });
    material.name = `shop.print.field.${i}`;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uPrintShare = share;
      shader.uniforms.uPrintPaper = { value: paper };
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uPrintShare;\nuniform vec3 uPrintPaper;")
        .replace("#include <map_fragment>", "#include <map_fragment>\n\tdiffuseColor.rgb = mix( uPrintPaper, diffuseColor.rgb, uPrintShare );");
    };
    made.materials++;
    const field = new THREE.Mesh(fieldShape, material);
    field.name = `shop.print.field.${i}`;
    field.visible = false;
    field.castShadow = false;
    field.receiveShadow = true;
    group.add(field);
    fields.push(field);
    shares.push(share);
  }
  const lensCamera = new THREE.PerspectiveCamera(PRINT_PICTURE.lensDegrees, 1, PRINT_PICTURE.nearM, 100);

  // What the drawer knows of each kept row: made when the row is first met, let go when the row is no longer kept.
  interface Known { id: string; tick: number; key: string; slot: number; late: boolean; pictured: boolean; lensTick: number }
  const known: Known[] = [];
  const lensTicks: number[] = [];
  let pending: Known | null = null;
  let pendingTick = 0;
  /** The hand that holds the camera on the tick the lens's draw is asked for, or null: left out of that draw. */
  let pendingHand: HandSide | null = null;
  let busy = false;
  let lastRenderer: THREE.WebGLRenderer | null = null;
  let lensCost: { calls: number; triangles: number } | null = null;
  let lensView: { leftOut: number; ms: number } | null = null;
  /** The shapes hidden for the lens's draw in hand; empty at every other time. */
  const outOfView: THREE.Object3D[] = [];
  // What stood at the frame last drawn, one record a kept row, used again each frame.
  const lastPrints: { row: string; thing: string | null; known: Known | null; share: number }[] = [];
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
      made.targets++;
    }
    return target;
  };

  const lensDraw = (r: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.Camera): void => {
    // Only after the eye's own draw of the room: not after a draw that gives every shape one material.
    if (busy || pending === null || scene.overrideMaterial) return;
    const job = pending;
    pending = null;
    busy = true;
    lastRenderer = r;
    const count = r.info.render;
    const keep = { target: r.getRenderTarget(), face: r.getActiveCubeFace(), level: r.getActiveMipmapLevel(), xr: r.xr.enabled, shadows: r.shadowMap.autoUpdate, reset: r.info.autoReset, calls: count.calls, triangles: count.triangles, points: count.points, lines: count.lines };
    const field = fields[job.slot];
    const shown = field.visible;
    const hand = pendingHand ? (scene.getObjectByName(HAND_ROOT[pendingHand]) ?? null) : null;
    const handShown = hand ? hand.visible : false;
    try {
      field.visible = false;
      if (hand) hand.visible = false;
      const far = (eye as THREE.PerspectiveCamera).far;
      if (Number.isFinite(far) && far > PRINT_PICTURE.nearM) lensCamera.far = far;
      lensCamera.layers.mask = eye.layers.mask;
      lensCamera.updateProjectionMatrix();
      r.xr.enabled = false;
      r.shadowMap.autoUpdate = false;
      r.info.autoReset = false;
      const from = performance.now();
      const leftOut = leaveOutOfView(scene, lensCamera, outOfView);
      lensView = { leftOut, ms: performance.now() - from };
      r.setRenderTarget(targetOf(job.slot));
      r.clear();
      r.render(scene, lensCamera);
      lensCost = { calls: count.calls - keep.calls, triangles: count.triangles - keep.triangles };
      job.pictured = true;
      lensTicks.push(pendingTick);
    } finally {
      field.visible = shown;
      showAgain(outOfView);
      if (hand) hand.visible = handShown;
      r.xr.enabled = keep.xr;
      r.shadowMap.autoUpdate = keep.shadows;
      r.setRenderTarget(keep.target, keep.face, keep.level);
      r.info.autoReset = keep.reset;
      count.calls = keep.calls;
      count.triangles = keep.triangles;
      count.points = keep.points;
      count.lines = keep.lines;
      busy = false;
    }
  };
  // The scene this drawer stands in. Its onAfterRender is taken ONLY WHILE a lens's draw waits, and given back as
  // soon as that draw is made or let go: on every frame but a snap's the scene's own is untouched. (It was taken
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
      if (pending === null && !busy && hookedOurs === ours) unhook();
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
      // A lens's draw asked for on another tick was never made on its own: that row stays plain.
      if (pending !== null && world.tick !== pendingTick) {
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
      if (pending === null) unhook();
      for (let i = 0; i < fields.length; i++) fields[i].visible = false;
      lastCount = 0;
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        let e = knownOf(row);
        if (!e) {
          // First met (this alone makes anything): in time and with a lens to draw through, or plain for good.
          e = { id: row.id, tick: row.tick, key: `${row.id}@${row.tick}`, slot: -1, late: true, pictured: false, lensTick: world.tick };
          known.push(e);
          const lens = scene && snapInTime(world.tick, row.tick, live, cfg) ? cameraOf(world) : null;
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
            // The same frame drawn again before the lens's draw is made (a still asked twice) keeps the one hook.
            if (scene) hook(scene);
          }
        }
        const thing = thingOfPrint(world, row);
        const share = developShare(world.tick, row);
        if ((e.pictured || pending === e) && e.slot >= 0 && thing) {
          const field = fields[e.slot];
          const target = targets[e.slot]!;
          field.position.set(thing.p[0], thing.p[1], thing.p[2]);
          field.quaternion.set(thing.q[0], thing.q[1], thing.q[2], thing.q[3]);
          if (field.material.map !== target.texture) {
            field.material.map = target.texture;
            field.material.needsUpdate = true;
          }
          shares[e.slot].value = world.tick > e.lensTick ? share : 0;
          field.visible = true;
        }
        let rec = lastPrints[lastCount];
        if (!rec) {
          rec = { row: "", thing: null, known: null, share: 0 };
          lastPrints[lastCount] = rec;
        }
        rec.row = row.id;
        rec.thing = thing ? thing.id : null;
        rec.known = e;
        rec.share = share;
        lastCount++;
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
        lensView: lensView ? { ...lensView } : null,
        made: { ...made },
        late: known.filter((e) => e.late).map((e) => e.id),
        prints: lastPrints.slice(0, lastCount).map((p) => ({ row: p.row, thing: p.thing, picture: p.known !== null && p.known.pictured, share: p.share })),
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
      unhook();
      for (const target of targets) target?.dispose();
      targets.length = 0;
      depth?.dispose();
      depth = null;
      for (const field of fields) field.material.dispose();
      fieldShape.dispose();
      group.removeFromParent();
    },
  };
};
