// The words in the room, drawn (kit/03-METHOD.md, Words in the world): the captions where the ui
// system hung them, the help card on the left wrist, and the name of the hand under the fan.
// Everything is posed from the world alone, on the game clock: the same world gives the same picture.
// This is the only file of src/ui with three.js in it; the system loads it from build().
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import { standIn } from "../core/parts";
import type { Ctx, FrameInfo, Stage, Vec3, World } from "../core/world";
import {
  capPxFor,
  captionCard,
  captionSize,
  handNameCard,
  helpCard,
  rankingCard,
  rankingCardInsideLeft,
  rankingCardInsideRight,
  rankingCardOutside,
  type WordCard,
  watchDialTime,
} from "./cards";
import { KINDS } from "../scenes/table/kinds";
import type { Pixels } from "./lettering/lettering";
import { handsTuning } from "../hands/tuning";
import { helpOnWrist } from "./help";
import { capMetresFor, turnedTo } from "./placer";
import { captionRows, helpFoldStateOf, playerCardsBox } from "./system";
import { ui } from "./tuning";
import { CARD_DARK_FLOOR, CARD_DARK_TINT, captionRoomTint, RoughLitWordsBatch, RoughUnlitWordsBatch } from "./roughbatch";
import { watchSeat } from "../hands/watch-seat";
import { buildWatch3D } from "./watch3d";
import { decodePngRgba, registerPortraitLoader } from "./portraits-defer";

const turnByQ = (v: Vec3, q: readonly [number, number, number, number]): Vec3 => {
  const [qx, qy, qz, qw] = q;
  const tx = 2 * (qy * v[2] - qz * v[1]);
  const ty = 2 * (qz * v[0] - qx * v[2]);
  const tz = 2 * (qx * v[1] - qy * v[0]);
  return [
    v[0] + qw * tx + (qy * tz - qz * ty),
    v[1] + qw * ty + (qz * tx - qx * tz),
    v[2] + qw * tz + (qx * ty - qy * tx),
  ];
};

const KEEP = 24;

/** Physical thickness of a caption card body (B401 1c: 6 mm, visible from side angles, casts no shadow). */
export const CAPTION_THICKNESS_M = 0.006;

/** A texture of a card of words: the bytes as they are, top row first, in sRGB. */
export const textureOf = (card: WordCard): THREE.DataTexture => {
  const t = new THREE.DataTexture(card.pixels.data, card.pixels.width, card.pixels.height, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

/**
 * The worn ranking card's face, for the table's own thing (src/scenes/table) to wear. This texture is
 * the right way up on an ordinary three.js surface (its bottom row first, as three.js reads a picture),
 * so a plain PlaneGeometry of widthM by heightM shows it as it is read. At that size every capital letter
 * on it stands at least captions.textHeightDegrees tall from the reading distance of the card.
 */
export const rankingCardTexture = (tier: Stage["tier"], c: ShowcaseConfig = config): { texture: THREE.DataTexture; card: WordCard; widthM: number; heightM: number } => {
  const [widthM, , heightM] = KINDS.ranking_card.size;
  const baseCap = capPxFor(tier, c);
  // B761: rough ranking card face capped at <= 744x1030 (~3.8 MB vs 11.90 MB); film unchanged.
  const capPx = tier === "rough" ? Math.max(24, Math.round(baseCap * (46 / 70))) : baseCap;
  const card = rankingCard(capPx, false, widthM / heightM);
  const { data, width, height } = card.pixels;
  const turned = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) turned.set(data.subarray(y * width * 4, (y + 1) * width * 4), (height - 1 - y) * width * 4);
  return { texture: textureOf({ ...card, pixels: { ...card.pixels, data: turned } }), card, widthM, heightM };
};

const uprightTextureOf = (card: WordCard): THREE.DataTexture => {
  const { data, width, height } = card.pixels;
  const turned = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) turned.set(data.subarray(y * width * 4, (y + 1) * width * 4), (height - 1 - y) * width * 4);
  return textureOf({ ...card, pixels: { ...card.pixels, data: turned } });
};

/**
 * B485 (3, 4): Three upright textures for the folded bifold ranking card, sized directly from
 * KINDS.ranking_card.size (0.105 x 0.1454 m closed, 0.210 x 0.1454 m open), zero self-light.
 */
export const rankingCardFaces = (
  tier: Stage["tier"],
  c: ShowcaseConfig = config,
): {
  insideLeft: THREE.DataTexture;
  insideRight: THREE.DataTexture;
  outside: THREE.DataTexture;
  leftCard: WordCard;
  rightCard: WordCard;
  outsideCard: WordCard;
  panelWidthM: number;
  panelHeightM: number;
  openWidthM: number;
} => {
  const [panelWidthM, , panelHeightM] = KINDS.ranking_card.size;
  const aspect = panelWidthM / panelHeightM;
  const capPx = capPxFor(tier, c);
  const leftCard = rankingCardInsideLeft(capPx, aspect);
  const rightCard = rankingCardInsideRight(capPx, aspect);
  const outsideCard = rankingCardOutside(capPx, aspect);
  return {
    insideLeft: uprightTextureOf(leftCard),
    insideRight: uprightTextureOf(rightCard),
    outside: uprightTextureOf(outsideCard),
    leftCard,
    rightCard,
    outsideCard,
    panelWidthM,
    panelHeightM,
    openWidthM: panelWidthM * 2,
  };
};

export const buildWords = (stage: Stage, ctx: Ctx) => {
  const c = ctx.config;
  const capPx = capPxFor(stage.tier, c);
  const roughBatch = stage.tier === "rough";
  const group = new THREE.Group();
  group.name = "ui.words";
  stage.root.add(group);

  // One flat square, its picture's top row at the top (used by film/preview sheets).
  const square = new THREE.PlaneGeometry(1, 1);
  const uv = square.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  uv.needsUpdate = true;

  const kept = new Map<string, { texture: THREE.DataTexture | null; card: WordCard }>();
  const cardOf = (key: string, make: () => WordCard) => {
    let have = kept.get(key);
    if (!have) {
      const card = make();
      have = { texture: roughBatch ? null : textureOf(card), card };
      kept.set(key, have);
      if (kept.size > KEEP) {
        const oldest = kept.keys().next().value as string;
        kept.get(oldest)?.texture?.dispose();
        kept.delete(oldest);
      }
    }
    return have;
  };

  const blankMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
  blankMap.colorSpace = THREE.SRGBColorSpace;
  blankMap.needsUpdate = true;
  const sheet = (name: string, overAll: boolean, roomLit = false, emissiveFloor = 0, castShadow = true): THREE.Object3D => {
    if (roughBatch) {
      // Logical pose proxy on rough tier (0 draw calls; pixels are drawn by the two batched meshes).
      const proxy = new THREE.Object3D();
      proxy.name = name;
      proxy.visible = false;
      group.add(proxy);
      return proxy;
    }
    const material = roomLit
      ? new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          emissive: emissiveFloor > 0 ? 0xffffff : 0x000000,
          emissiveIntensity: emissiveFloor,
          roughness: 1.0,
          metalness: 0.0,
          envMapIntensity: 0.0,
          specularIntensity: 0.0,
          // B4561 (2), a trial: a lit sheet holds a 1 px map from the start (never drawn: the sheet is hidden until
          // show() gives it its own), so the program it is shown with can be linked while the lobby stands.
          map: blankMap,
          emissiveMap: emissiveFloor > 0 ? blankMap : null,
          transparent: true,
          depthWrite: !overAll,
          depthTest: !overAll,
          side: THREE.FrontSide,
        })
      : new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: !overAll, toneMapped: false, side: THREE.FrontSide });
    const mesh = new THREE.Mesh(square, material);
    mesh.name = name;
    mesh.visible = false;
    mesh.frustumCulled = false;
    if (roomLit && castShadow) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    } else {
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    }
    mesh.renderOrder = overAll ? 1000 : 900;
    group.add(mesh);
    return mesh;
  };
  const show = (obj: THREE.Object3D, texture: THREE.Texture | null, card: WordCard) => {
    if (!roughBatch) {
      const m = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial | THREE.MeshStandardMaterial;
      if (m.map !== texture) {
        m.map = texture;
        if (m instanceof THREE.MeshStandardMaterial && m.emissiveIntensity > 0) {
          m.emissiveMap = texture;
        }
        m.needsUpdate = true;
      }
    } else {
      obj.userData.sheetSize = { width: card.pixels.width, height: card.pixels.height };
    }
    obj.visible = true;
  };

  // B401 1(b), 1(c): Captions are printed cards shaded by the room's lamp with a self-lit floor keeping >= 7:1 lamp-out,
  // backed by a 6 mm 3D body with lit edge faces; neither front nor body casts any shadow on hands or cards.
  const captionSheets = Object.keys(c.elevenlabs.voices).map((man) => sheet(`ui.caption.${man}`, true, true, 0.42, false));
  const captionBodyGeom = roughBatch ? null : new THREE.BoxGeometry(1, 1, 1);
  const captionBodyMat = roughBatch
    ? null
    : new THREE.MeshStandardMaterial({
        color: 0x3b281c,
        emissive: 0x1a1009,
        emissiveIntensity: 0.18,
        roughness: 0.72,
        metalness: 0.04,
        depthTest: false,
        depthWrite: false,
        side: THREE.FrontSide,
      });
  const captionBodies = roughBatch
    ? []
    : Object.keys(c.elevenlabs.voices).map((man) => {
        const body = new THREE.Mesh(captionBodyGeom!, captionBodyMat!);
        body.name = `ui.caption.${man}.body`;
        body.visible = false;
        body.frustumCulled = false;
        body.castShadow = false;
        body.receiveShadow = false;
        body.renderOrder = 999;
        group.add(body);
        return body;
      });
  // B461 (3)(ii): helpSheet has receiveShadow = false so the face never takes its own back's shadow,
  // while helpBack keeps castShadow = true so the card still casts its shadow onto the wrist, sleeve, and table.
  const helpSheet = sheet("ui.help", false, true, 0, false);
  if (!roughBatch) {
    const hm = (helpSheet as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
    hm.transparent = false;
    hm.alphaTest = 0.5;
    hm.roughness = 1.0;
    hm.envMapIntensity = 0.0;
    hm.specularIntensity = 0.0;
  }
  const helpBack = roughBatch
    ? null
    : new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 0.0012),
        new THREE.MeshStandardMaterial({ color: 0xe2d7c3, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.9, metalness: 0.0 }),
      );
  if (helpBack) {
    helpBack.name = "ui.help.back";
    helpBack.visible = false;
    helpBack.frustumCulled = false;
    helpBack.castShadow = true;
    helpBack.receiveShadow = true;
    group.add(helpBack);
  }
  // Fault 17 (B401 4c) + B690 (2)(a): neat cardstock fold tab at the help card's bottom hinge,
  // clear of the watch dial and bezel (100% of dial unobstructed).
  const helpTab = roughBatch
    ? null
    : new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.008, 0.0012),
        new THREE.MeshStandardMaterial({ color: 0xe2d7c3, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.9, metalness: 0.0 }),
      );
  if (helpTab) {
    helpTab.name = "ui.help.tab";
    helpTab.visible = false;
    helpTab.frustumCulled = false;
    helpTab.castShadow = true;
    helpTab.receiveShadow = true;
    group.add(helpTab);
  }
  const handSheet = sheet("ui.handName", false);
  // B555 (4)(a): Refusal plate is the exact same kind of plate as captions (ground, letters, brass rim, 6 mm body, room-lit).
  const refusalSheet = sheet("ui.refusal", true, true, 0.42, false);
  const refusalBody = roughBatch
    ? null
    : new THREE.Mesh(captionBodyGeom!, captionBodyMat!);
  if (refusalBody) {
    refusalBody.name = "ui.refusal.body";
    refusalBody.visible = false;
    refusalBody.frustumCulled = false;
    refusalBody.castShadow = false;
    refusalBody.receiveShadow = false;
    refusalBody.renderOrder = 999;
    group.add(refusalBody);
  }
  // Built parts (B441): no stand-in flags on captions, watch-help, refusal, or handName.

  const roughUnlit = roughBatch ? new RoughUnlitWordsBatch() : null;
  const roughLit = roughBatch ? new RoughLitWordsBatch() : null;
  if (roughUnlit && roughLit) {
    group.add(roughUnlit.mesh, roughLit.mesh, roughLit.helpMesh);
  }
  // B6414 (2), a scratch trial: at a real render of the scene the rough batch is shown once with nothing in it, so its
  // program is asked then (src/ui/roughbatch.ts, askAtRender). Chained as src/core/instances.ts chains the same hook.
  const sceneOfStage = stage.scene as THREE.Scene | undefined;
  if (roughUnlit && sceneOfStage) {
    const before = sceneOfStage.onBeforeRender;
    sceneOfStage.onBeforeRender = (...given) => {
      before.apply(sceneOfStage, given);
      roughUnlit.askAtRender();
    };
  }

  /** The speakers' round face pictures, once the heads are built; until then a caption wears a flagged disc. */
  const faces = new Map<string, Pixels>();
  const evictSpeaker = (man: string) => {
    for (const [k, v] of kept.entries()) {
      if (k.startsWith(`caption|${man}|`)) {
        v.texture?.dispose();
        kept.delete(k);
      }
    }
  };
  const setFace = (man: string, picture: Pixels) => {
    faces.set(man, picture);
    evictSpeaker(man);
  };
  // Load built-head portrait renders for all three men (Sal, Vince, Donnie) when running in a browser.
  // All three are rendered by one studio script (tools/render-portraits.mjs) with identical framing,
  // ground, and lighting and zero second grading (B401 item 2).
  // B3198 (2): In live mode, defer portrait requests until after firstDrawEnd; portraitsButtonReady()
  // still gates Sit down so all three built-head portraits are in place before any caption is drawn.
  const startPortraits = (): Promise<void> => {
    const portraitLoads: Promise<void>[] = [];
    if (typeof window !== "undefined" && typeof Image !== "undefined" && typeof document !== "undefined") {
      const loadPortrait = (man: string, url: string) =>
        new Promise<void>((resolve) => {
          const done = () => resolve();
          const loadFromSrc = (src: string, revoke?: string) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
              const cvs = document.createElement("canvas");
              cvs.width = img.naturalWidth || img.width;
              cvs.height = img.naturalHeight || img.height;
              const g = cvs.getContext("2d", { willReadFrequently: true });
              if (g && cvs.width > 0 && cvs.height > 0) {
                g.drawImage(img, 0, 0);
                const im = g.getImageData(0, 0, cvs.width, cvs.height);
                setFace(man, { width: cvs.width, height: cvs.height, data: im.data });
              }
              if (revoke) URL.revokeObjectURL(revoke);
              done();
            };
            img.onerror = () => {
              if (revoke) URL.revokeObjectURL(revoke);
              done();
            };
            img.src = src;
          };
          if (typeof fetch === "function" && typeof DecompressionStream !== "undefined") {
            fetch(url, { priority: "high" } as RequestInit)
              .then((res) => (res.ok ? res.arrayBuffer() : null))
              .then((buf) => (buf ? decodePngRgba(buf) : null))
              .then((pic) => {
                if (pic) {
                  setFace(man, pic);
                  done();
                } else {
                  loadFromSrc(url);
                }
              })
              .catch(() => loadFromSrc(url));
          } else {
            loadFromSrc(url);
          }
        });
      portraitLoads.push(loadPortrait("Sal", "/assets/ui/portrait-sal.png"));
      portraitLoads.push(loadPortrait("Vince", "/assets/ui/portrait-vince.png"));
      portraitLoads.push(loadPortrait("Donnie", "/assets/ui/portrait-donnie.png"));
    }
    return Promise.all(portraitLoads).then(() => undefined);
  };
  const ready = registerPortraitLoader(startPortraits) ? Promise.resolve() : startPortraits();

  const watch3d = roughBatch ? null : buildWatch3D(stage, ctx);

  const wristTurn = new THREE.Quaternion();
  // On the wrist the card's words run along the forearm toward the fingers and its face looks out of the back of the wrist.
  const axes = helpOnWrist(c);
  const onWrist = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...axes.right), new THREE.Vector3(...axes.up), new THREE.Vector3(...axes.facing)));
  const offset = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const sight = new THREE.Vector3();
  const down = new THREE.Vector3();
  const watchPos = new THREE.Vector3();
  const watchQuat = new THREE.Quaternion();
  const watchScale = new THREE.Vector3(1, 1, 1);
  const watchMatrix = new THREE.Matrix4();
  const helpTabMatrix = new THREE.Matrix4();
  const helpTabPos = new THREE.Vector3();
  const helpTabQuat = new THREE.Quaternion();
  const helpFoldRot = new THREE.Quaternion();
  const Z_AXIS = new THREE.Vector3(0, 0, 1);

  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    const u = world.ui;
    const eye = world.hands.head.p;

    // The 1980s wristwatch on the back of the left wrist (visible when the wrist is raised or help is open).
    if (watch3d) watch3d.draw(world, frame);
    if (roughUnlit) roughUnlit.begin();

    // Captions, where the ui system hung them. Switched off by the address in a capture (captions.captureSwitch).
    const lampLevel = world.room.lamp.on ? Math.max(0, Math.min(1, world.room.lamp.level)) : 0;
    const darkShare = 1 - lampLevel;
    let lampOn = lampLevel > 0.05;
    if (roughUnlit && lampOn) {
      let top: THREE.Object3D = stage.root;
      while (top.parent) top = top.parent;
      let sawLamp = false;
      let anyLit = false;
      top.traverse((o) => {
        if ((o as THREE.SpotLight).isSpotLight || (o as THREE.PointLight).isPointLight) {
          sawLamp = true;
          if ((o as THREE.Light).intensity > 0.01 && o.visible) anyLit = true;
        }
      });
      if (sawLamp) lampOn = anyLit;
    }
    const effectiveDark = lampOn ? darkShare : 1;
    // B912 (2): portrait on speech plate at half its lit level (~0.50x L) when lamp is out (1.0 lit).
    const portraitDim = effectiveDark > 0.001 ? 1 - (roughBatch ? 0.20 : 0.16) * effectiveDark : 1;
    captionSheets.forEach((s) => (s.visible = false));
    captionBodies.forEach((b) => (b.visible = false));
    if (frame.captions && u.captionsOn) {
      u.captions.forEach((caption, i) => {
        const s = captionSheets[i];
        if (!s || !caption.place) return;
        const face = faces.get(caption.speaker) ?? null;
        const rows = captionRows(caption);
        const minWidthCaps = caption.place.heightM > 0 ? (caption.place.widthM / caption.place.heightM) * captionSize(rows, c).heightCaps : 0;
        const faceTag = face ? "f" : "s";
        const dimTag = Math.round(portraitDim * 100);
        const capKey = `caption|${caption.speaker}|${faceTag}|${dimTag}|${caption.text}|${Math.round(minWidthCaps * 10)}`;
        const { texture, card } = cardOf(capKey, () =>
          captionCard({ rows, face, speaker: caption.speaker, capPx, minWidthCaps, portraitDim }, c),
        );
        show(s, texture, card);
        const texAspect = card.pixels.width / Math.max(1, card.pixels.height);
        const drawHeightM = caption.place.heightM;
        const drawWidthM = drawHeightM * texAspect;
        s.position.fromArray(caption.place.p);
        s.quaternion.fromArray(caption.place.q);
        s.scale.set(drawWidthM, drawHeightM, 1);
        const normal = turnByQ([0, 0, 1], caption.place.q);
        const body = captionBodies[i];
        if (body) {
          const backOff = CAPTION_THICKNESS_M * 0.5 + 0.0004;
          body.position.set(
            caption.place.p[0] - normal[0] * backOff,
            caption.place.p[1] - normal[1] * backOff,
            caption.place.p[2] - normal[2] * backOff,
          );
          body.quaternion.fromArray(caption.place.q);
          body.scale.set(drawWidthM, drawHeightM, CAPTION_THICKNESS_M);
          body.visible = true;
        }
        if (roughUnlit) {
          s.updateMatrix();
          roughUnlit.addCaptionSides(s.matrix, CAPTION_THICKNESS_M, caption.place.p, caption.place.q, lampOn);
          const tint = captionRoomTint(caption.place.p, normal, lampOn);
          roughUnlit.addQuad(i, capKey, card.pixels, s.matrix, tint);
        }
      });
    }

    // The help card: folds out of the watch on the left wrist and back in, on the game clock.
    const foldTicks = Math.max(1, Math.round(ui.watch.foldSeconds * ctx.clock.tickHz));
    const since = Math.min(1, Math.max(0, (frame.tick - u.helpSince) / foldTicks));
    const open = u.helpOpen ? since : 1 - since;
    // Fault 6 (B401 4a): when dial > 40 deg off eye, fold flat along the forearm in 0.25 s; inside 30 deg stand again in 0.25 s.
    const foldSt = helpFoldStateOf(world);
    const downTicks = Math.max(1, Math.round(0.25 * ctx.clock.tickHz));
    const downSince = Math.min(1, Math.max(0, (frame.tick - foldSt.foldSince) / downTicks));
    const downRaw = foldSt.foldedDown ? downSince : foldSt.foldSince > 0 ? 1 - downSince : 0;
    const foldDown = downRaw * downRaw * (3 - 2 * downRaw);
    helpSheet.visible = false;
    if (helpBack) helpBack.visible = false;
    if (helpTab) helpTab.visible = false;
    let roughHelpKey: string | null = null;
    let roughHelpPixels: WordCard["pixels"] | null = null;
    if (open > 0 && (u.helpOpen || u.helpSince > 0)) {
      const holdTicks = Math.max(1, Math.round(handsTuning.watchHoldSeconds * ctx.clock.tickHz));
      // The fill of a held item is drawn in a few steps, so a hold makes a handful of pictures and no more.
      const share = u.hold ? Math.min(1, Math.round(((frame.tick - u.hold.fromTick) / holdTicks) * 8) / 8) : 0;
      const helpKey = `help|${u.hold ? u.hold.item : ""}|${share}`;
      const { texture, card } = cardOf(helpKey, () => helpCard({ capPx, hold: u.hold ? { item: u.hold.item, share } : null }));
      const on = helpOnWrist(c);
      const wrist = world.hands.left.wrist;
      wristTurn.fromArray(wrist.q);
      show(helpSheet, texture, card);
      // B912 (2): dark-only warm parchment floor on held help card (0 when lamp is on; L 80-110 paper, <= 25 ink).
      if (!roughBatch && helpSheet instanceof THREE.Mesh && helpSheet.material instanceof THREE.MeshStandardMaterial) {
        const hm = helpSheet.material;
        hm.emissiveMap = hm.map;
        hm.emissive.setHex(effectiveDark > 0.001 ? CARD_DARK_TINT : 0x000000);
        hm.emissiveIntensity = CARD_DARK_FLOOR * effectiveDark;
      }
      // Standing pose rotates smoothly -86 deg around local Z (along the forearm) and folds to 22% height when foldDown = 1.
      helpFoldRot.setFromAxisAngle(Z_AXIS, -foldDown * ((86 * Math.PI) / 180));
      helpSheet.quaternion.copy(wristTurn).multiply(onWrist).multiply(helpFoldRot);
      const effHeight = on.heightM * open * (1 - 0.78 * foldDown);
      // It unfolds from its lower edge, which stays at the watch's fold tab.
      // When folded along the forearm (foldDown -> 1), slide 36 mm toward the elbow so it sits clear of the watch bezel.
      offset.set(on.foot[0] - 0.012 * foldDown, on.foot[1], on.foot[2] + 0.036 * foldDown).applyQuaternion(wristTurn);
      helpSheet.position.fromArray(wrist.p).add(offset);
      offset.set(0, effHeight / 2, 0).applyQuaternion(helpSheet.quaternion);
      helpSheet.position.add(offset);
      helpSheet.scale.set(on.widthM, effHeight, 1);

      // Fault 17 (B401 4c) + B690 (2)(a): tuck cardstock fold tab strictly above the watch bezel
      // (x = -0.020 -> -0.018 m, 8 mm tall, y = 0.0195 m under the case back) so 100% of the dial is clear.
      helpTabQuat.copy(wristTurn).multiply(onWrist);
      offset.set(on.foot[0] + 0.0015, 0.0195, on.foot[2]).applyQuaternion(wristTurn);
      helpTabPos.fromArray(wrist.p).add(offset);
      helpTabMatrix.compose(helpTabPos, helpTabQuat, watchScale);

      if (helpBack) {
        helpBack.visible = true;
        helpBack.quaternion.copy(helpSheet.quaternion);
        offset.set(0, 0, -0.0009).applyQuaternion(helpSheet.quaternion);
        helpBack.position.copy(helpSheet.position).add(offset);
        helpBack.scale.set(on.widthM, effHeight, 1);
      }
      if (helpTab) {
        helpTab.visible = true;
        helpTab.position.copy(helpTabPos);
        helpTab.quaternion.copy(helpTabQuat);
      }
      if (!helpBack) {
        helpSheet.updateMatrix();
        roughHelpKey = helpKey;
        roughHelpPixels = card.pixels;
      }
    }

    if (roughLit) {
      // B690 (2)(a): One watch at every pose — always draw ui.watch on WATCH_SEAT.
      const watchVisible = true;
      const seat = watchSeat(world.hands.left.wrist, ctx.config);
      wristTurn.fromArray(seat.q);
      watchQuat.copy(wristTurn).multiply(onWrist);
      watchPos.fromArray(seat.p);
      watchMatrix.compose(watchPos, watchQuat, watchScale);
      const { second: dialSecond } = watchDialTime(frame.tick, ctx.clock.tickHz);
      roughLit.update({
        watchVisible,
        watchMatrixWorld: watchMatrix,
        dialSecond,
        helpVisible: helpSheet.visible,
        helpMatrixWorld: helpSheet.matrix,
        helpTabMatrixWorld: helpTabMatrix,
        helpKey: roughHelpKey,
        helpPixels: roughHelpPixels,
        darkShare: effectiveDark,
      });
    }

    // B912 (2): dark-only warm parchment floor on held ranking_card face (0 when lamp is on or card lies on felt).
    const rkThing = world.things.list.find((t) => t.kind === "ranking_card");
    const rkFace = stage.root.getObjectByName("ranking_card face");
    if (rkFace instanceof THREE.Mesh && rkFace.material instanceof THREE.MeshStandardMaterial) {
      const rkHeld = Boolean(rkThing?.heldBy);
      const rkDark = rkHeld ? effectiveDark : 0;
      const rm = rkFace.material;
      if (rm.emissiveMap !== rm.map) {
        rm.emissiveMap = rm.map;
        rm.needsUpdate = true;
      }
      rm.emissive.setHex(rkDark > 0.001 ? CARD_DARK_TINT : 0x000000);
      rm.emissiveIntensity = CARD_DARK_FLOOR * rkDark;
      // B912 (3) / B934 (5): zero specular/envMap sheen over held ranking card on film; untouched when lying on table.
      if (rkHeld) {
        if (rm.userData.baseEnvMapIntensity === undefined) {
          rm.userData.baseEnvMapIntensity = rm.envMapIntensity;
          rm.userData.baseRoughness = rm.roughness;
        }
        rm.envMapIntensity = 0.0;
        rm.roughness = 1.0;
      } else if (rm.userData.baseEnvMapIntensity !== undefined) {
        rm.envMapIntensity = rm.userData.baseEnvMapIntensity;
        rm.roughness = rm.userData.baseRoughness;
      }
    }

    // B555 (4): Refusal plate uses the caption's own plate (ground, letters, brass rim, 6 mm body, room tint)
    // and hangs at `u.refusalPlace` (focus depth, >= 24 px above bottom, clear of faces, hands, held cards, captions).
    handSheet.visible = false;
    refusalSheet.visible = false;
    if (refusalBody) refusalBody.visible = false;
    const refusalText = (u as { refusalLine?: string | null }).refusalLine ?? null;
    const refusalPlace = (u as { refusalPlace?: { p: Vec3; q: readonly [number, number, number, number]; widthM: number; heightM: number } | null }).refusalPlace ?? null;
    if (refusalText && refusalPlace) {
      const refusalKey = `refusal|${refusalText}`;
      const { texture, card } = cardOf(refusalKey, () => handNameCard(refusalText, capPx));
      show(refusalSheet, texture, card);
      refusalSheet.position.fromArray(refusalPlace.p);
      refusalSheet.quaternion.fromArray(refusalPlace.q);
      refusalSheet.scale.set(refusalPlace.widthM, refusalPlace.heightM, 1);
      const normal = turnByQ([0, 0, 1], refusalPlace.q);
      if (refusalBody) {
        const backOff = CAPTION_THICKNESS_M * 0.5 + 0.0004;
        refusalBody.position.set(
          refusalPlace.p[0] - normal[0] * backOff,
          refusalPlace.p[1] - normal[1] * backOff,
          refusalPlace.p[2] - normal[2] * backOff,
        );
        refusalBody.quaternion.fromArray(refusalPlace.q);
        refusalBody.scale.set(refusalPlace.widthM, refusalPlace.heightM, CAPTION_THICKNESS_M);
        refusalBody.visible = true;
      }
      if (roughUnlit) {
        refusalSheet.updateMatrix();
        roughUnlit.addCaptionSides(refusalSheet.matrix, CAPTION_THICKNESS_M, refusalPlace.p, refusalPlace.q, lampOn);
        const tint = captionRoomTint(refusalPlace.p, normal, lampOn);
        roughUnlit.addQuad(3, refusalKey, card.pixels, refusalSheet.matrix, tint);
      }
    } else if (u.handName) {
      const fan = playerCardsBox(world);
      if (fan) {
        const handKey = `hand|${u.handName}`;
        const { texture, card } = cardOf(handKey, () => handNameCard(u.handName!, capPx));
        mid.set((fan.min[0] + fan.max[0]) / 2, (fan.min[1] + fan.max[1]) / 2, (fan.min[2] + fan.max[2]) / 2);
        sight.set(mid.x - eye[0], mid.y - eye[1], mid.z - eye[2]);
        const away = Math.max(sight.length(), 1e-6);
        sight.divideScalar(away);
        const camUp = turnByQ([0, 1, 0], world.hands.head.q);
        down.set(-camUp[0], -camUp[1], -camUp[2]);
        down.addScaledVector(sight, -down.dot(sight));
        if (down.lengthSq() < 1e-8) down.set(0, 0, 1);
        down.normalize();
        const half = [(fan.max[0] - fan.min[0]) / 2, (fan.max[1] - fan.min[1]) / 2, (fan.max[2] - fan.min[2]) / 2];
        const reachDown = Math.abs(down.x) * half[0] + Math.abs(down.y) * half[1] + Math.abs(down.z) * half[2];
        const reachNear = Math.abs(sight.x) * half[0] + Math.abs(sight.y) * half[1] + Math.abs(sight.z) * half[2];
        const near = Math.max(away - reachNear, away / 2);
        let capM = capMetresFor(card.widthCaps, card.heightCaps, near, c.captions.textHeightDegrees);
        let heightM = card.heightCaps * capM;
        let drop = ((reachDown + heightM / 2) * near) / away + heightM / 2;
        for (let i = 0; i < 3; i++) {
          capM = capMetresFor(card.widthCaps, card.heightCaps, Math.hypot(near, drop), c.captions.textHeightDegrees);
          heightM = card.heightCaps * capM;
          drop = ((reachDown + heightM / 2) * near) / away + heightM / 2;
        }
        capM = capMetresFor(card.widthCaps, card.heightCaps, Math.hypot(near, drop), c.captions.textHeightDegrees);
        heightM = card.heightCaps * capM;
        const widthM = card.widthCaps * capM;
        mid.set(eye[0], eye[1], eye[2]).addScaledVector(sight, near).addScaledVector(down, drop);
        const at: Vec3 = [mid.x, mid.y, mid.z];
        show(handSheet, texture, card);
        handSheet.position.copy(mid);
        handSheet.quaternion.fromArray(turnedTo(eye, at, camUp));
        handSheet.scale.set(widthM, heightM, 1);
        if (roughUnlit) {
          handSheet.updateMatrix();
          roughUnlit.addQuad(3, handKey, card.pixels, handSheet.matrix);
        }
      }
    }
    if (roughUnlit) roughUnlit.end();
  };

  return {
    draw,
    group,
    ready,
    /** Gives a man's round face picture, drawn from his built head. */
    setFace,
  };
};
