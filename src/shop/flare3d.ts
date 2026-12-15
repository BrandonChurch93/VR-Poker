// The struck flare as it is drawn: its glare, its sparks and its smoke (kit/13-SHOP.md, section 5:
// "Red light and smoke fill the room"). Every number of it comes from src/shop/flare.ts, which reads only
// world.shop.flare and the tick; this file turns them into flat pieces that face the lens.
//
// What it is and is not, written as it is:
// - There is NO light here. A light of the shop's own in the scene is a light the room's lamp does not rule
//   (tests/shop.pbr-and-budget, tests/shop.tier-switch: the shop's scene holds no light), and the room's walls,
//   floor and table are lit by the baked groups (src/world/materials.ts), which take nothing from a live light.
//   The flare's red on the room, the men, the hands and the loose things is the world light's to give: one live
//   light at flareTipOf(world) (the burning end of the thing world.shop.flare.thing), colour FLARE_LOOK.colour, reach FLARE_LOOK.lightReachM,
//   strength FLARE_LOOK.lightStrength times flareLight(world.shop.flare, tick), which is 0 before the strike and
//   after config shop.flareBurnSeconds. `last().light` is that level, for whoever draws it.
// - What is drawn here is a wide glare around the burning end that reddens the picture near the flare. It is
//   a glare in the lens, not light on anything.
// - The smoke is the flare's own plume and a thin hanging layer. The room's smoke (src/world/smoke.ts) is not changed.
import * as THREE from "three";
import { config, type ShowcaseConfig } from "../core/config";
import type { FrameInfo, World } from "../core/world";
import { FLARE_TIP, flareLight, flarePuffs, flareSeconds, flareSmoke, hash01, HAZE, PLUME } from "./flare";
import { LINE, TABLE } from "../scenes/table/layout";
import { groundYAt } from "../scenes/table/things";
import { buildFlatPieces } from "./pieces3d";
import { inTheRoom, workingEnd } from "./things";

/** The look of it. Starting numbers, none judged. */
export const FLARE_LOOK = {
  colour: 0xff3418,
  /** What the world's live light would be at full burn, in three.js's units for a point light, and how far it reaches. Not drawn here. */
  lightStrength: 1.6,
  lightReachM: 6,
  coreM: 0.045,
  glowM: 0.36,
  /**
   * The glow on the top the burning end lies over (the cloth): a level pool as wide as the glow, this much of the
   * glow's own strength at its middle, lifted this far off the top so that the top does not cut it (B4064).
   */
  poolAlpha: 0.5,
  poolLiftM: 0.002,
  /**
   * The glare's width. It was 3.2 m. The lead's bar (B5253 (5), B5269): from the seat the cloth round the burning
   * end rises at least 4 times as much as the far wall (tests/shop.flarewall.browser.test.ts, H1). MEASURED Dec 9,
   * 2026 at tick 950 of gag.use.flare.strike: 1.57 on rough and 1.58 on film with 3.2 m and the haze's own colour;
   * 5.95 on both with 1.6 m and `hazeShade` 0.25.
   */
  glareM: 1.6,
  glareAlpha: 0.2,
  smokeGrey: [0.5, 0.48, 0.47] as const,
  smokeLit: [1.0, 0.3, 0.16] as const,
  puffAlpha: 0.42,
  hazeAlpha: 0.075,
  /**
   * The share of its colour that a sheet of the hanging smoke is drawn with, its alpha kept (B5269, B5338 (a)).
   * MEASURED Dec 9, 2026, the same frame, the sheets alone against the same picture without them: at 1 they raised
   * the far wall's box by +18.73 (rough) and +18.86 (film) mean Lum, where the room's own smoke raises it +5.84
   * and +5.80 before the strike; at 0.25, -1.56 and -1.50. The puffs are not changed by it (H5, H8).
   */
  hazeShade: 0.25,
  sparks: 12,
  sparkLifeSeconds: 0.55,
  sparkM: 0.012,
} as const;

// three.js makes one square for all sprites the first time a sprite is made and keeps it for the life of the
// page. It is made here, when the file is read, so that it is not counted as made (and never let go of) by
// whichever build is the first to make a sprite. A build's pieces use a copy of it that the build lets go of.
const THREE_SQUARE: THREE.BufferGeometry = (() => {
  const first = new THREE.Sprite();
  first.material.dispose();
  return first.geometry;
})();

/** A soft round spot, brightest in the middle. `lumps` breaks its edge up, for smoke. */
export const spotTexture = (px: number, lumps: number, name: string): THREE.DataTexture => {
  const data = new Uint8Array(px * px * 4);
  const cell = 8;
  const value = (gx: number, gy: number) => hash01(gx + 17, gy + 91);
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      const u = (x + 0.5) / px - 0.5;
      const v = (y + 0.5) / px - 0.5;
      const r = Math.min(1, Math.hypot(u, v) * 2);
      let a = Math.pow(1 - r * r, 2);
      if (lumps > 0) {
        const fx = x / cell;
        const fy = y / cell;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const tx = fx - x0;
        const ty = fy - y0;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const n = (value(x0, y0) * (1 - sx) + value(x0 + 1, y0) * sx) * (1 - sy) + (value(x0, y0 + 1) * (1 - sx) + value(x0 + 1, y0 + 1) * sx) * sy;
        a *= 1 - lumps + lumps * 2 * n * (1 - r);
      }
      const i = (y * px + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(255 * Math.min(1, Math.max(0, a)));
    }
  }
  const t = new THREE.DataTexture(data, px, px, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.name = name;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
};

export interface FlareFx {
  readonly group: THREE.Group;
  /** Places everything from the world and the frame alone. */
  draw(world: Readonly<World>, frame: FrameInfo | undefined): void;
  /** What was drawn last: for the capture tools and the tests. */
  last(): { light: number; smoke: number; puffs: number; sparks: number; tip: [number, number, number] | null };
  /** Every piece drawn last, by its name (`shop.flare.glare`, `shop.flare.spark.3`, ...), where it is, how wide and how thin: for the tools and the tests. */
  pieces(): readonly { name: string; at: [number, number, number]; size: number; alpha: number }[];
  /** The flare's two pictures (`shop.flare.spot`, `shop.flare.smoke`), for the shop's other burning shape to wear too (src/shop/uses3d.ts). They are this build's: let go of here. */
  readonly pictures: { readonly soft: THREE.Texture; readonly lumpy: THREE.Texture };
  dispose(): void;
}

/**
 * The burning end in the room: the striking end (+x) of the flare's own thing in world.things, wherever it lies or is held
 * (the lead's ruling B357: every effect starts from the thing's pose). Null when there is no flare row, or its
 * thing is not in the room (not made yet, or put away).
 */
export const flareTipOf = (world: Readonly<World>): [number, number, number] | null => {
  const id = world.shop?.flare?.thing;
  if (typeof id !== "string" || !id || !Array.isArray(world.things?.list)) return null;
  const t = world.things.list.find((x) => x && x.id === id) ?? null;
  if (!inTheRoom(t)) return null;
  const end = workingEnd(t);
  return end ? [end.at[0], end.at[1], end.at[2]] : null;
};

export const buildFlareFx = (parent: THREE.Object3D, feltY: number, cfg: ShowcaseConfig = config): FlareFx => {
  const group = new THREE.Group();
  group.name = "shop.flare";
  parent.add(group);
  const soft = spotTexture(64, 0, "shop.flare.spot");
  const lumpy = spotTexture(64, 0.45, "shop.flare.smoke");
  // Every piece shares one square of this build's own, let go of in dispose (below).
  const square = THREE_SQUARE.clone();
  square.name = "shop.flare.square";
  // THE GLARE is a sprite of its own: it alone is drawn over everything (no depth test, after every other
  // see-through shape). Every other piece (the glow, the core, each spark, each puff, each sheet of haze) is in ONE
  // shape, src/shop/pieces3d.ts: one draw for them all, each still placed, sized, tinted and ordered by itself.
  // Before (to Dec 8, 2026) each was a sprite and a draw of its own, 52 at the worst (the lead's B4000 (2b)).
  const glareMaterial = new THREE.SpriteMaterial({ map: soft, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false });
  glareMaterial.name = "shop.flare.glare";
  const glare = new THREE.Sprite(glareMaterial);
  glare.geometry = square;
  glare.name = "shop.flare.glare";
  glare.visible = false;
  glare.frustumCulled = false;
  glare.renderOrder = 20;
  group.add(glare);
  const SPOT = 0;
  const SMOKE = 1;
  // THE TOP THE HANGING SMOKE THINS AT: the table's round at its rail's top (the rail's highest points: 0.7520 m,
  // MEASURED Dec 9, 2026). THE BAND is LINE.radius, the table's own number, BORROWED: no number of the smoke's is
  // the right width. Narrower, and the sheet's fall over the rim is itself a step over the level edge row's bar
  // (the rail's width, 0.083 m, gives 0.34 a row of px where the sheet's share is 13.5 levels; the row's own floor
  // is 0.67 to 0.78); wider, and the layer comes off the far cloth.
  // WHERE THE ROUND IS ASKED (the lead's B4991, Dec 9, 2026, a TRIAL). The built rail is a roll: its highest points
  // (0.7520 m) lie at radius 0.535 to 0.578, and its widest, the table's radius, lies lower (MEASURED from the
  // table's files: 0.7284 m rough, 0.7328 m film). Asked at the highest points' level, the round hung over the
  // roll's shoulder, and the sheets thinned in a fringe of up to 9 px OUTSIDE the table's outline from the seat.
  // The level is READ from the table's own rail in the room (the shape the table names "tablerail"): the level of
  // its point farthest from the table's axis. No number of the shop's. Where no built rail is in the room (no
  // browser: the table's plain shapes), the round is asked at the rail's top, as before.
  // THE ROUND'S OWN OUTLINE (the lead's B5014 (2), Dec 9, 2026, a TRIAL): the built rail is a ring of points joined
  // by straight chords, not a true round of the table's radius; on the rough tier a chord lies up to 0.7 mm inside
  // that round, a px from the seat. The outline is READ from the same shape: at the angle of each of its points,
  // the farthest from the table's axis that any of its edges reaches (the rail as seen from above), the points
  // taken in the order they lie around. As many points as the rail has; no number of the shop's.
  const railTop = feltY + TABLE.railRise;
  let railWidest: number | null = null;
  let railRing: Float32Array | null = null;
  const readRail = (): void => {
    let room: THREE.Object3D = parent;
    while (room.parent) room = room.parent;
    const rail = room.getObjectByName("tablerail");
    const points = rail instanceof THREE.Mesh ? (rail.geometry.getAttribute("position") as THREE.BufferAttribute | undefined) : undefined;
    if (!(rail instanceof THREE.Mesh) || !points) return;
    rail.updateWorldMatrix(true, false);
    parent.updateWorldMatrix(true, false);
    const p = new THREE.Vector3();
    const count = points.count;
    const xs = new Float64Array(count);
    const zs = new Float64Array(count);
    let far = -1;
    for (let i = 0; i < count; i++) {
      parent.worldToLocal(p.fromBufferAttribute(points, i).applyMatrix4(rail.matrixWorld));
      xs[i] = p.x;
      zs[i] = p.z;
      const out = p.x * p.x + p.z * p.z;
      if (out > far) {
        far = out;
        railWidest = p.y;
      }
    }
    // The shape's edges, three to a triangle, as the shape lists them.
    const list = rail.geometry.getIndex();
    const corners = list ? list.count : count;
    const corner = (k: number): number => (list ? list.getX(k) : k);
    const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.atan2(zs[a], xs[a]) - Math.atan2(zs[b], xs[b]));
    const ring = new Float32Array(count * 2);
    for (let n = 0; n < count; n++) {
      const i = order[n];
      let reach = Math.hypot(xs[i], zs[i]);
      if (reach > 0) {
        const c = xs[i] / reach;
        const s = zs[i] / reach;
        for (let t = 0; t + 2 < corners; t += 3) {
          for (let e = 0; e < 3; e++) {
            const a = corner(t + e);
            const b = corner(t + ((e + 1) % 3));
            // On which side of this point's line from the axis each end lies; an edge that crosses it reaches so far along it.
            const sideA = zs[a] * c - xs[a] * s;
            const sideB = zs[b] * c - xs[b] * s;
            if (sideA * sideB > 0 || sideA === sideB) continue;
            const u = sideA / (sideA - sideB);
            const along = (xs[a] + (xs[b] - xs[a]) * u) * c + (zs[a] + (zs[b] - zs[a]) * u) * s;
            if (along > reach) reach = along;
          }
        }
        ring[n * 2] = c * reach;
        ring[n * 2 + 1] = s * reach;
      }
    }
    railRing = ring;
  };
  const flat = buildFlatPieces("shop.flare.pieces", 3 + FLARE_LOOK.sparks + PLUME.puffs + HAZE.sheets, soft, lumpy, { at: [0, railTop, 0], radius: TABLE.radius, bandM: LINE.radius, roundY: () => railWidest ?? railTop, ring: () => railRing });
  group.add(flat.mesh);
  const red = new THREE.Color(FLARE_LOOK.colour);
  let drawn: ReturnType<FlareFx["last"]> = { light: 0, smoke: 0, puffs: 0, sparks: 0, tip: null };
  let glareDrawn: { name: string; at: [number, number, number]; size: number; alpha: number } | null = null;
  const putGlare = (x: number, y: number, z: number, size: number, alpha: number, r: number, g: number, b: number): void => {
    glare.visible = alpha > 0.002 && size > 0;
    glareDrawn = null;
    if (!glare.visible) return;
    glare.position.set(x, y, z);
    glare.scale.set(size, size, 1);
    glareMaterial.opacity = Math.min(1, alpha);
    glareMaterial.color.setRGB(r, g, b);
    glareDrawn = { name: "shop.flare.glare", at: [x, y, z], size, alpha: Math.min(1, alpha) };
  };
  const hideAll = (): void => {
    glare.visible = false;
    glareDrawn = null;
    flat.begin([0, 0, 0]);
    flat.end();
  };

  return {
    group,
    draw(world, frame): void {
      const flare = world.shop?.flare ?? null;
      const now = (Number.isFinite(world.tick) ? world.tick : 0) + (Number.isFinite(frame?.shutter) ? (frame as FrameInfo).shutter : 0);
      const s = flareSeconds(flare, now, cfg);
      if (!flare || !s) {
        hideAll();
        drawn = { light: 0, smoke: 0, puffs: 0, sparks: 0, tip: null };
        return;
      }
      // With its thing not in the room there is no burning end: nothing burns, glows or rises; the smoke that
      // already hangs is drawn about the middle of the table until it clears.
      const end = flareTipOf(world);
      const tip: [number, number, number] = end ?? [0, feltY, 0];
      const level = end ? flareLight(flare, now, cfg) : 0;
      const smoke = flareSmoke(flare, now, cfg);
      // How bright the room's own lamp is: the grey of the smoke is the lamp's light on it.
      const lampLevel = Math.min(1, Math.max(0, Number(world.room?.lamp?.level ?? 1)));
      const grey = 0.22 + 0.78 * lampLevel;

      if (railWidest === null && smoke > 0) readRail();
      flat.begin(tip);
      putGlare(tip[0], tip[1], tip[2], FLARE_LOOK.glareM, FLARE_LOOK.glareAlpha * level, red.r, red.g * 0.6, red.b * 0.5);
      // THE GLOW (the lead's B4064, Dec 8, 2026). It was one round sheet facing the lens, 0.36 m wide about the
      // burning end; with the flare lying on the cloth the table's top cut it along one level line (the readers of
      // sheet m281: R fell by 50 to 56 across one row). Now the sheet that faces the lens is no wider than twice
      // its middle's height over the top beneath it (the felt, the rail, the floor: the table's own groundYAt), so
      // that top never cuts it; and what the sheet has lost lies ON that top as a level pool of the same width.
      // Lifted clear (a flare in a hand), the sheet is whole and there is no pool.
      const glowWide = FLARE_LOOK.glowM * (0.85 + 0.15 * level);
      const top = groundYAt(tip[0], tip[2]);
      const over = Math.max(0, tip[1] + 0.01 - top);
      const sheetWide = Math.min(glowWide, 2 * over);
      flat.put("shop.flare.glow", tip[0], tip[1] + 0.01, tip[2], sheetWide, 0.9 * level, red.r, red.g, red.b, SPOT, true);
      flat.put("shop.flare.pool", tip[0], top + FLARE_LOOK.poolLiftM, tip[2], glowWide, FLARE_LOOK.poolAlpha * 0.9 * level * (1 - sheetWide / glowWide), red.r, red.g, red.b, SPOT, true, true);
      flat.put("shop.flare.core", tip[0], tip[1] + 0.004, tip[2], FLARE_LOOK.coreM * (0.7 + 0.5 * level), Math.min(1, 1.4 * level), 1, 0.86, 0.8, SPOT, true);

      // Sparks: each is thrown from the burning end again and again, up and away from the flare's body, and falls.
      let sparkCount = 0;
      const life = FLARE_LOOK.sparkLifeSeconds;
      for (let i = 0; i < FLARE_LOOK.sparks; i++) {
        const offset = (i / FLARE_LOOK.sparks) * life;
        const round = Math.floor((s.burnt - offset) / life);
        const age = s.burnt - offset - round * life;
        const bornBurning = round >= 0 && offset + round * life < s.burnt - Math.max(0, s.out);
        if (!bornBurning || level <= 0) continue;
        const a = hash01(i + 7, round) * Math.PI * 2;
        const out = 0.25 + 0.5 * hash01(i + 53, round);
        const up = 0.5 + 0.7 * hash01(i + 211, round);
        const part = age / life;
        if (flat.put(`shop.flare.spark.${i}`, tip[0] + Math.cos(a) * out * age, tip[1] + Math.max(0, up * age - 4.9 * age * age), tip[2] + Math.sin(a) * out * age, FLARE_LOOK.sparkM * (1 - 0.6 * part), (1 - part) * 0.95, 1, 0.75 - 0.4 * part, 0.45 - 0.35 * part, SPOT, true)) sparkCount++;
      }

      // The plume.
      const list = end ? flarePuffs(flare, now, tip[1], cfg) : [];
      let puffCount = 0;
      for (let i = 0; i < PLUME.puffs; i++) {
        const puff = list[i];
        if (!puff) continue;
        const lit = puff.lit * level;
        const drawnPuff = flat.put(
          `shop.flare.puff.${i}`,
          tip[0] + puff.x,
          tip[1] + puff.y,
          tip[2] + puff.z,
          puff.sizeM,
          FLARE_LOOK.puffAlpha * puff.alpha,
          FLARE_LOOK.smokeGrey[0] * grey * (1 - lit) + FLARE_LOOK.smokeLit[0] * lit,
          FLARE_LOOK.smokeGrey[1] * grey * (1 - lit) + FLARE_LOOK.smokeLit[1] * lit,
          FLARE_LOOK.smokeGrey[2] * grey * (1 - lit) + FLARE_LOOK.smokeLit[2] * lit,
          SMOKE,
          false,
        );
        if (drawnPuff) puffCount++;
      }

      // The hanging smoke: wide thin sheets under the ceiling that drift slowly, reddened a little while it burns.
      // A sheet faces the lens and is wide enough to reach down through the table, whose top hid the part of it
      // behind the top along one level line of px. Each sheet thins where it comes down to the table's top (see
      // where the set is built, above, and src/shop/pieces3d.ts), so the top cuts no edge in it (B4642, B4863, B4893).
      for (let i = 0; i < HAZE.sheets; i++) {
        const a = hash01(i, 401) * Math.PI * 2;
        const far = 0.25 + 0.75 * hash01(i, 409);
        const drift = s.burnt * 0.035;
        const tint = 0.35 * level;
        flat.put(
          `shop.flare.haze.${i}`,
          tip[0] * 0.5 + Math.cos(a + drift) * far,
          HAZE.lowY + ((HAZE.highY - HAZE.lowY) * (i + 0.5)) / HAZE.sheets,
          tip[2] * 0.5 - 0.3 + Math.sin(a + drift) * far,
          HAZE.acrossM * (0.75 + 0.5 * hash01(i, 419)),
          FLARE_LOOK.hazeAlpha * smoke,
          FLARE_LOOK.hazeShade * (FLARE_LOOK.smokeGrey[0] * grey * (1 - tint) + FLARE_LOOK.smokeLit[0] * tint),
          FLARE_LOOK.hazeShade * (FLARE_LOOK.smokeGrey[1] * grey * (1 - tint) + FLARE_LOOK.smokeLit[1] * tint),
          FLARE_LOOK.hazeShade * (FLARE_LOOK.smokeGrey[2] * grey * (1 - tint) + FLARE_LOOK.smokeLit[2] * tint),
          SMOKE,
          false,
          false,
          true,
        );
      }
      flat.end();
      group.updateMatrixWorld(true);
      drawn = { light: level, smoke, puffs: puffCount, sparks: sparkCount, tip: end };
    },
    last: () => drawn,
    pieces: () => (glareDrawn ? [glareDrawn, ...flat.list()] : flat.list()),
    pictures: { soft, lumpy },
    dispose(): void {
      hideAll();
      glareMaterial.dispose();
      flat.dispose();
      soft.dispose();
      lumpy.dispose();
      square.dispose();
      parent.remove(group);
    },
  };
};
