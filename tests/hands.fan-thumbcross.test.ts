// THE CARDS' LOWER ENDS UNDER THE THUMB (the lead's B3544 (2) and B3545 (1)): held up to look, the copy's five cards
// all run under the thumb; a reader of sheets m201 and m209 counted the faces the thumb crosses at 5 in H5's copy and
// 1 in every cell of the build (the last card alone), with the lower left corners of cards 1 to 4 standing bare over
// the thumb's upper edge.
//
// The measure, on the model, from the seat's eyes through the page's own lens
// (pipeline/look/bench/hands_tools/fan_eyes.ts): at each point of the picture the card that would show there (the
// nearest face) and the part of the hand before it, if any.
//   A FACE IS CROSSED when the thumb (its pad or its root) stands before 0.05 or more of what the cards before it
//   leave of that face. THE BAR: all 5 faces crossed, the copy's 5 by the reader's count.
//   A FOOT CORNER IS BARE when it shows from the eyes: the point 2 mm inside the corner along both edges is that
//   card's own face and no part of the hand stands before it. Counted on cards 1 to 4, at the foot (the end where the
//   cards run together). THE BAR: none bare, the copy's 0 by the reader's look.
// Both bars are written here before any mend; the row is red on the hold as it stands.
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { fromEyes, heldUpToLook, partNamed, H, W } from "../pipeline/look/bench/hands_tools/fan_eyes";
import { loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";

const TIERS = ["rough", "film"] as const;
const clays = {} as Record<(typeof TIERS)[number], Clay>;
beforeAll(async () => { for (const tier of TIERS) clays[tier] = await loadClay("left", tier); }, 60_000);

/** The copy's count of faces the thumb crosses (a reader's, on H5). */
const FACES_CROSSED = 5;
/** The least share of what shows of a face that the thumb hides, for the face to count as crossed. The hands' builder's own choice (B3570 (4)): no reader's count gives it. */
const CROSSED_FROM = 0.05;
/** The copy's count of bare foot corners on cards 1 to 4. */
const BARE_CORNERS_MOST = 0;
const INSIDE_M = 0.002;

const read = (clay: Clay, held: ReturnType<typeof heldUpToLook>) => {
  const e = fromEyes(clay, held);
  const n = e.quads.length;
  const shows = new Array<number>(n).fill(0), thumb = new Array<number>(n).fill(0), hand = new Array<number>(n).fill(0);
  for (let k = 0; k < W * H; k++) {
    const c = e.card[k]!;
    if (!c) continue;
    shows[c - 1]!++;
    if (!e.part[k] || e.partDepth[k]! >= e.cardDepth[k]!) continue;
    hand[c - 1]!++;
    const name = partNamed(e.part[k]!);
    if (name === "thumb pad" || name === "thumb root") thumb[c - 1]!++;
  }
  // the foot: the end of the cards where their short edges' middles lie nearest one another
  const mid = (q: THREE.Vector3[], end: 0 | 1) => (end ? q[2]!.clone().add(q[3]!) : q[0]!.clone().add(q[1]!)).multiplyScalar(0.5);
  const spread = (end: 0 | 1) => mid(e.quads[0]!, end).distanceTo(mid(e.quads[n - 1]!, end));
  const foot: 0 | 1 = spread(0) < spread(1) ? 0 : 1;
  const bare: string[] = [];
  for (let i = 0; i < n - 1; i++) {
    const q = e.quads[i]!;
    const corners = foot ? [[2, 1, 3], [3, 0, 2]] : [[0, 3, 1], [1, 2, 0]]; // the corner, its neighbour along the card, its neighbour across
    corners.forEach(([c, along, across], which) => {
      const p = q[c!]!.clone();
      p.add(q[along!]!.clone().sub(q[c!]!).setLength(INSIDE_M)).add(q[across!]!.clone().sub(q[c!]!).setLength(INSIDE_M));
      const [x, y] = e.toPicture(p);
      const k = Math.floor(y) * W + Math.floor(x);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const own = e.card[k] === i + 1, behindHand = e.part[k] !== 0 && e.partDepth[k]! < e.cardDepth[k]!;
      if (own && !behindHand) bare.push(`card ${i + 1} ${which ? "b" : "a"}`);
    });
  }
  const share = thumb.map((t, i) => (shows[i] ? t / shows[i]! : 0));
  return { crossed: share.filter((s) => s >= CROSSED_FROM).length, share, thumb, hand, shows, bare };
};

describe("the fan held up to look, in the game's own step: the cards' lower ends under the thumb (B3545 (1))", () => {
  it(`five cards, the left hand, from the seat's eyes: the thumb crosses all ${FACES_CROSSED} faces (each by ${CROSSED_FROM} or more of what shows of it; that width is the hands' builder's own choice, B3570 (4)) and no foot corner of cards 1 to 4 stands bare (the copy's by a reader's count), both tiers`, () => {
    const held = heldUpToLook();
    expect(held.holds).toBe("fan.You");
    expect(held.count).toBe(5);
    const said: string[] = [], off: string[] = [];
    for (const tier of TIERS) {
      const r = read(clays[tier], held);
      said.push(`${tier}: faces crossed ${r.crossed} of 5; the thumb's share of what shows of cards 1 to 5: ${r.share.map((s) => s.toFixed(3)).join(", ")} (points ${r.thumb.join(", ")} of ${r.shows.join(", ")}; the whole hand's ${r.hand.join(", ")}); bare foot corners of cards 1 to 4: ${r.bare.length}${r.bare.length ? ` (${r.bare.join("; ")})` : ""}`);
      if (r.crossed < FACES_CROSSED) off.push(`${tier}: faces crossed ${r.crossed}`);
      if (r.bare.length > BARE_CORNERS_MOST) off.push(`${tier}: bare foot corners ${r.bare.length}`);
    }
    console.log(`[fan-thumbcross] five cards, the left hand, held up to look in the game's own step, from the seat's eyes (the copy by a reader: 5 faces crossed, no bare foot corner). ${said.join(" | ")}`);
    expect(off, `tiers where the thumb crosses fewer than ${FACES_CROSSED} faces or a foot corner of cards 1 to 4 stands bare`).toEqual([]);
  }, 120_000);
});
