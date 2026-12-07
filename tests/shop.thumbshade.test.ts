/**
 * THE THUMB'S SHADE ON THE HELD CARD HAS A DIRECTION (the lead's B2068, 3).
 *
 * The readers of the trial read the shade as wide to the left, to the right and past the tip of the thumb, "a dark
 * glow round the thumb" that "gives no direction of light", and the border line beside the thumb fell under 3 to 1.
 * The lead's row: the shade's reach on the lamp's side of the thumb and past its tip is at most half its reach on
 * the side away from the lamp, and the border line beside the thumb keeps 3.0 to 1 or more; the lamp's side is
 * read from the room's lamp and not by guess.
 *
 * What these rows are and are not: they read the material's own sum (cardThumbShadeAt, the shader's steps in
 * TypeScript) on the printed face in metres. They do not open a browser and they read no pixel. The same two
 * measures on the close cut's pixels are in the proofs' record beside the pictures.
 */
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { lamp } from "../src/scenes/room/layout";
import { CARD_THUMB_SHADE, cardThumbShadeAt, cardThumbShadeThrow } from "../src/shop/draw3d";
import { cardLocal, cardPoseOfWorld } from "../src/shop/touch";

type Shade = { strength: number; softM: number; a: readonly [number, number]; b: readonly [number, number]; radiusM: number };

/** The trial both readers saw (B2068, 1 and 2): the same shade on every side of the bar, nothing thrown. */
const TRIAL: Shade = { strength: 0.35, softM: 0.009, a: CARD_THUMB_SHADE.a, b: CARD_THUMB_SHADE.b, radiusM: CARD_THUMB_SHADE.radiusM };
const NOT_THROWN = [0, 0] as const;

/** A shade under this share of the ground's light is not counted as reach: 3 levels of the paper's 163, the cut's own floor. */
const SEEN = 3 / 163;
/** The height on the face the sideways reach is read at: 3.5 mm over the foot, the border's inner line, as on the cut. */
const READ_Y = 0.0035;
const STEP = 0.0001;

/** Is the point under the thumb's own skin (the bar itself, not thrown)? The shade there is never seen. */
const underTheSkin = (x: number, y: number, s: Shade): boolean => cardThumbShadeAt(x, y, { ...s, strength: 1, softM: 1e-9 }, NOT_THROWN) > 0.5;

/** How far outside the skin, along one direction from a start on the bar's own line, the shade is still seen. Metres. */
const reach = (from: readonly [number, number], dir: readonly [number, number], s: Shade, thrown: readonly [number, number]): number => {
  let far = 0;
  let edge = -1;
  for (let i = 0; i < 600; i++) {
    const x = from[0] + dir[0] * i * STEP;
    const y = from[1] + dir[1] * i * STEP;
    if (underTheSkin(x, y, s)) continue;
    if (edge < 0) edge = i;
    if (cardThumbShadeAt(x, y, s, thrown) >= SEEN) far = (i - edge + 1) * STEP;
  }
  return far;
};
const reaches = (s: Shade, thrown: readonly [number, number]) => {
  const midX = s.a[0] + ((s.b[0] - s.a[0]) * (READ_Y - s.a[1])) / (s.b[1] - s.a[1]);
  return {
    away: reach([midX, READ_Y], [-1, 0], s, thrown),
    lampSide: reach([midX, READ_Y], [1, 0], s, thrown),
    pastTip: reach(s.b, [0, 1], s, thrown),
  };
};

/** sRGB level to light. */
const lin = (v: number): number => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (rgb: readonly [number, number, number], share: number): number => share * (0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]));
/**
 * The border line against the paper beside it, with the shade's share taken from both. The two colours are the
 * rough close still's own without the shade (paper 163, 125, 84; line 95, 8, 8: 3.68 to 1, the readers' number).
 * The shade multiplies the ground before the tone curve, so this sum is the plan's and not the pixel's; the
 * pixel's is in the proofs' record.
 */
const PAPER = [163, 125, 84] as const;
const LINE = [95, 8, 8] as const;
const borderContrast = (shade: number): number => (lum(PAPER, 1 - shade) + 0.05) / (lum(LINE, 1 - shade) + 0.05);
/** The worst contrast of the border's two lines (3.5 and 6 mm over the foot) within 1.5 mm outside the skin, each side. */
const worstBorder = (s: Shade, thrown: readonly [number, number]): number => {
  let worst = Infinity;
  for (const y of [0.0035, 0.006]) {
    const midX = s.a[0] + ((s.b[0] - s.a[0]) * (y - s.a[1])) / (s.b[1] - s.a[1]);
    for (const side of [-1, 1]) {
      let out = 0;
      for (let i = 0; i < 400 && out < 15; i++) {
        const x = midX + side * i * STEP;
        if (underTheSkin(x, y, s)) continue;
        out++;
        worst = Math.min(worst, borderContrast(cardThumbShadeAt(x, y, s, thrown)));
      }
    }
  }
  return worst;
};

describe("the thumb's shade on the held card has a direction (B2068, 3)", () => {
  it("the lamp's side is read from the room's lamp: 11.9 degrees to the right of straight up the page, seen from the held card", () => {
    const night = startNight({ preset: "shop.card.held" });
    const world = night.engine.world;
    for (let n = 0; n < 900 && cardPoseOfWorld(world)?.how !== "held"; n++) night.engine.step(1);
    expect(cardPoseOfWorld(world)?.how).toBe("held");
    for (let i = 0; i < 120; i++) night.engine.step(1);
    const pose = cardPoseOfWorld(world);
    if (!pose) throw new Error("no card in the world");
    expect(pose.how).toBe("held");
    expect(pose.heldBy).toBe("left");
    // The bulb at rest: the lamp's rim and the bulb over it (1.61 m over the floor, over the table's middle).
    const bulb: [number, number, number] = [0, lamp.rimY + lamp.bulbAboveRim, 0];
    // In the card's own frame: x across to the right, y out of the face, z toward the foot.
    const l = cardLocal(pose, bulb);
    const onTheFace = (Math.atan2(l[0], -l[2]) * 180) / Math.PI;
    const overTheFace = (Math.asin(l[1] / Math.hypot(l[0], l[1], l[2])) * 180) / Math.PI;
    expect(onTheFace).toBeGreaterThan(0); // the lamp stands to the thumb's right
    expect(Math.abs(onTheFace - CARD_THUMB_SHADE.lampDeg)).toBeLessThan(0.5);
    // And it stands behind the face's own plane, not over it: the shade is drawn by its direction, not cast by it.
    expect(Math.abs(overTheFace - -16.0)).toBeLessThan(0.5);
    // So the shade is thrown down the page and to the left.
    const thrown = cardThumbShadeThrow();
    expect(thrown[0]).toBeLessThan(0);
    expect(thrown[1]).toBeLessThan(0);
    expect(Math.hypot(thrown[0], thrown[1])).toBeCloseTo(CARD_THUMB_SHADE.throwM, 9);
  });

  it("the reach on the lamp's side and past the tip is at most half the reach on the side away from the lamp", () => {
    const r = reaches(CARD_THUMB_SHADE, cardThumbShadeThrow());
    expect(r.away).toBeGreaterThan(0.003); // there is a shade to read, 3 mm or more
    expect(r.lampSide).toBeLessThanOrEqual(r.away / 2);
    expect(r.pastTip).toBeLessThanOrEqual(r.away / 2);
  });

  it("the border line beside the thumb keeps 3.0 to 1 or more", () => {
    expect(borderContrast(0)).toBeCloseTo(3.68, 1);
    expect(worstBorder(CARD_THUMB_SHADE, cardThumbShadeThrow())).toBeGreaterThanOrEqual(3.0);
  });

  it("the trial the readers saw breaks both by the same measures (so the rows can fail)", () => {
    const r = reaches(TRIAL, NOT_THROWN);
    expect(r.lampSide).toBeGreaterThan(r.away / 2);
    expect(r.pastTip).toBeGreaterThan(r.away / 2);
    expect(worstBorder(TRIAL, NOT_THROWN)).toBeLessThan(3.0);
  });

  it("there is none where the bar is not: a thumb's width to the right of it and over the card's middle", () => {
    const thrown = cardThumbShadeThrow();
    expect(cardThumbShadeAt(CARD_THUMB_SHADE.b[0] + 0.03, READ_Y, CARD_THUMB_SHADE, thrown)).toBe(0);
    expect(cardThumbShadeAt(0.12, 0.08, CARD_THUMB_SHADE, thrown)).toBe(0);
    expect(cardThumbShadeAt(CARD_THUMB_SHADE.b[0], CARD_THUMB_SHADE.b[1] + CARD_THUMB_SHADE.radiusM + 0.001, CARD_THUMB_SHADE, thrown)).toBe(0);
  });
});
