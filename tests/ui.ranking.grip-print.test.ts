// THE RANKING CARD'S PRINT UNDER THE HAND THAT HOLDS IT TO READ (the lead's B8301, Dec 16, 2026).
// The read cards' hold (src/hands/grips.ts, RANKING_CARD_HOLD, B8224) lays the thumb's pad on the card's face, and
// with the print as it was the thumb's tip stood over the last word of the footnote from the seat. An older check
// (tests/ui.ranking.held.test.ts, B397a) asked only where the hand's pinch point was against the card's middle: a
// number of the old hold, which says nothing of the drawn thumb. This file asks the thing itself.
//
// The clay of each hand, on both tiers, is read off the disk and posed at the grip's own curls, as
// tests/hands.read-cards.test.ts reads it. The wrist is put at the read pose (src/hands/poses.ts, lookPose with
// RANK_READ) and the card where the grip holds it. Every point of the skin that is on the face's side of the card
// is carried along the line from the seat's eyes onto the card's face: that is the spot of the print the point
// hides from the eyes. Those spots are laid on the print's own pixels (src/ui/cards.ts, rankingCard, the size the
// tier draws).
//   1. Not one spot is on ink, and none is nearer than CLEAR_MM to ink: the hand names, the rules and the footnote.
//   2. Every spot is inside the blank band at the foot of the print (below the last row of ink).
//   3. The thumb's pad is still on the face (B8224): some of its points are over the card.
//   4. Every letter of the card is on the print and none has run into another: the print's ink is in at least as
//      many separate parts as the card's words have letters (src/copy.ts, world.ranking).
// Sizes of words and gaps are held by tests/ui.ranking-card.test.ts and tests/ui.ranking.held.test.ts; not here.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { copy } from "../src/copy";
import { HAND_SIDES, type Quat, type Vec3 } from "../src/core/world";
import { poseClayHand } from "../src/hands/clay-pose";
import { gripFor, heldAs } from "../src/hands/grips";
import { lookPose } from "../src/hands/poses";
import { kindOf } from "../src/scenes/table/index";
import { rankingCard } from "../src/ui/cards";
import { rankingCardTexture } from "../src/ui/words3d";
import { shapeOfKind } from "../pipeline/look/bench/hands_tools/card_fit";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";

/** No spot hidden by the skin is nearer than this to ink, in millimetres on the card. */
const CLEAR_MM = 2;
/** Ink: a pixel this much darker than the paper beside it (the paper's wear is lighter than this). */
const INK_BELOW = 0.35;

const lum = (d: Uint8ClampedArray, i: number) => (0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!) / 255;

/** The spots of the card's face (x across, z down the print, metres from its middle) that the hand's skin hides from the seat's eyes. */
const hiddenSpots = async (side: (typeof HAND_SIDES)[number], tier: "rough" | "film") => {
  const [wide, thick, long] = kindOf("ranking_card").size;
  const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const grip = gripFor(side, shapeOfKind("ranking_card"));
  const pose = lookPose(side, config, grip, eye, "ranking_card");
  const held = heldAs(grip, pose.q);
  const clay = await loadClay(side, tier);
  poseClayHand(clay.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, held.curl, grip.around ?? 0);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const q4 = (q: Quat) => new THREE.Quaternion(q[0], q[1], q[2], q[3]);
  const one = new THREE.Vector3(1, 1, 1);
  const wrist = new THREE.Matrix4().compose(new THREE.Vector3(...pose.p), q4(pose.q), one);
  const card = new THREE.Matrix4().compose(new THREE.Vector3(...held.thingInHand.p), q4(held.thingInHand.q), one);
  const toCard = card.clone().invert();
  const e = new THREE.Vector3(...eye).applyMatrix4(wrist.clone().invert()).applyMatrix4(toCard);
  const face = thick / 2;
  const spots: { x: number; z: number; group: string }[] = [];
  let padOver = 0;
  const v = new THREE.Vector3();
  for (let k = 0; k < clay.index.length; k++) {
    clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld).applyMatrix4(toCard);
    const over = Math.abs(v.x) <= wide / 2 && Math.abs(v.z) <= long / 2;
    if (over && v.y > face && clay.group[k] === "thumb pad") padOver++;
    if (v.y <= face) continue; // behind the face: the card hides it, or it is past the card's outline
    const t = (e.y - face) / (e.y - v.y);
    if (!(t > 0)) continue;
    const x = e.x + (v.x - e.x) * t;
    const z = e.z + (v.z - e.z) * t;
    if (Math.abs(x) <= wide / 2 && Math.abs(z) <= long / 2) spots.push({ x, z, group: clay.group[k]! });
  }
  const mid: Vec3 = [0, 0, 0];
  const world = new THREE.Vector3(...mid).applyMatrix4(card).applyMatrix4(wrist);
  return { spots, padOver, eyeToMiddleM: world.distanceTo(new THREE.Vector3(...eye)), eyeAboveFaceM: e.y, wide, long };
};

/** The print as the tier draws it, and its ink. */
const printOf = (tier: "rough" | "film") => {
  const worn = rankingCardTexture(tier);
  const { width, height, data } = worn.card.pixels;
  worn.texture.dispose();
  const ink = new Uint8Array(width * height);
  // the paper of a row is its brightest tenth; ink is far under it (the wear of the edge, the crease and the dog-ear are not)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (lum(data, (y * width + x) * 4) < INK_BELOW) ink[y * width + x] = 1;
  const edge = Math.round(height * 0.012);
  let lastInkRow = 0;
  for (let y = edge; y < height - edge; y++) {
    let n = 0;
    for (let x = edge; x < width - edge; x++) n += ink[y * width + x]!;
    if (n > 0) lastInkRow = y;
  }
  return { width, height, ink, lastInkRow, edge };
};

/** How many separate parts the ink is in (parts that touch, corner to corner too, are one). */
const partsOf = (ink: Uint8Array, width: number, height: number): number => {
  const seen = new Uint8Array(ink.length);
  const stack: number[] = [];
  let n = 0;
  for (let i = 0; i < ink.length; i++) {
    if (!ink[i] || seen[i]) continue;
    n++;
    seen[i] = 1;
    stack.push(i);
    while (stack.length) {
      const k = stack.pop()!;
      const x = k % width, y = (k - x) / width;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= width || Y >= height) continue;
          const j = Y * width + X;
          if (ink[j] && !seen[j]) {
            seen[j] = 1;
            stack.push(j);
          }
        }
    }
  }
  return n;
};

describe("the ranking card's print under the hand that holds it to read (B8301)", () => {
  it("every letter of the card's words is on the print of both tiers, and no letter has run into another line's", () => {
    const r = copy.world.ranking;
    const words = [r.title, r.sub, ...r.rows.map(([name]) => name), r.foot];
    const letters = words.join("").replace(/\s/g, "").length;
    expect(r.rows.length).toBe(9);
    for (const tier of ["rough", "film"] as const) {
      const p = printOf(tier);
      // the rim of the card is not print: its wear is left out as it is in the hand's check below
      for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (x < p.edge || y < p.edge || x >= p.width - p.edge || y >= p.height - p.edge) p.ink[y * p.width + x] = 0;
      const parts = partsOf(p.ink, p.width, p.height);
      console.log(`ranking card's print, MEASURED (${tier}, ${p.width}x${p.height}): ${parts} separate parts of ink for ${letters} letters and 2 rules`);
      expect(parts, tier).toBeGreaterThanOrEqual(letters);
    }
  });

  it("from the seat's eyes the skin of neither hand, on either tier, hides ink or comes within 2 mm of it; it stays in the blank band at the foot; the thumb's pad is on the face", async () => {
    const rows: { who: string; spots: number; padOver: number; onInk: number; nearInk: number; upMm: number; bandMm: number; away: number }[] = [];
    for (const tier of ["rough", "film"] as const) {
      const p = printOf(tier);
      for (const side of HAND_SIDES) {
        const h = await hiddenSpots(side, tier);
        const mmPerPx = (h.long * 1000) / p.height;
        const r = Math.ceil(CLEAR_MM / mmPerPx);
        let onInk = 0, nearInk = 0, top = Infinity, left = Infinity, right = -Infinity;
        for (const s of h.spots) {
          const px = Math.min(p.width - 1, Math.max(0, Math.floor((s.x / h.wide + 0.5) * p.width)));
          const py = Math.min(p.height - 1, Math.max(0, Math.floor((s.z / h.long + 0.5) * p.height)));
          top = Math.min(top, py);
          left = Math.min(left, px);
          right = Math.max(right, px);
          if (p.ink[py * p.width + px]) onInk++;
          let near = false;
          for (let dy = -r; dy <= r && !near; dy++)
            for (let dx = -r; dx <= r && !near; dx++) {
              if (dx * dx + dy * dy > r * r) continue;
              const x = px + dx, y = py + dy;
              if (x < p.edge || y < p.edge || x >= p.width - p.edge || y >= p.height - p.edge) continue; // the card's own worn rim is not print
              if (p.ink[y * p.width + x]) near = true;
            }
          if (near) nearInk++;
        }
        const bandMm = (p.height - 1 - p.lastInkRow) * mmPerPx;
        const upMm = (p.height - top) * mmPerPx;
        console.log(
          `ranking card under the ${side} hand, MEASURED (${tier}, print ${p.width}x${p.height}, ${mmPerPx.toFixed(3)} mm a pixel): ${h.spots.length} points of the skin hide a spot of the face; ` +
            `on ink ${onInk}, within ${CLEAR_MM} mm of ink ${nearInk}; the highest ${upMm.toFixed(1)} mm up from the foot, across from ${((left / p.width - 0.5) * h.wide * 1000).toFixed(1)} to ${((right / p.width - 0.5) * h.wide * 1000).toFixed(1)} mm of the middle; ` +
            `the blank band is ${bandMm.toFixed(1)} mm; thumb's pad, points over the card ${h.padOver}; the card's middle ${h.eyeToMiddleM.toFixed(4)} m from the eyes`,
        );
        rows.push({ who: `${side} ${tier}`, spots: h.spots.length, padOver: h.padOver, onInk, nearInk, upMm, bandMm, away: h.eyeToMiddleM });
      }
    }
    // every hand and tier is measured and printed before any is judged
    for (const m of rows) {
      expect(m.spots, m.who).toBeGreaterThan(0);
      expect(m.padOver, `${m.who}: the thumb's pad is on the face (B8224)`).toBeGreaterThan(0);
      expect(m.onInk, `${m.who}: points of the skin over ink`).toBe(0);
      expect(m.nearInk, `${m.who}: points of the skin within ${CLEAR_MM} mm of ink`).toBe(0);
      expect(m.upMm, `${m.who}: the skin stays in the blank band`).toBeLessThanOrEqual(m.bandMm - CLEAR_MM);
      expect(m.away, m.who).toBeGreaterThanOrEqual(0.27);
      expect(m.away, m.who).toBeLessThanOrEqual(0.3);
    }
  }, 120_000);
});
