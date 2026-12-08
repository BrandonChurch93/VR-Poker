// THE HAND'S SIZE AGAINST A CARD IN THE PICTURE (the lead's B3545 (3)): held up to look, how much hand the eyes see
// beside how much card. A reader of sheets m201 and m209 counted the hand's pixels over a whole card's area at 1.09
// in H5's copy and at 1.53 to 2.19 in the cells of the build.
//
// The measure, on the model, from the seat's eyes through the page's own lens
// (pipeline/look/bench/hands_tools/fan_eyes.ts): the points of the frame where the hand's clay shows (no card before
// it; the cuff and the nails of the one-mesh hand are not counted), over the points the last card's whole face covers. The card is the table's 63.5 by 89.0 mm and stays (B3523
// (4)); what this row asks is how the hand is turned and how much of it stands behind the fan.
// THE BAR, the copy's by the reader's count, written here before any mend: no more than 1.09.
import { beforeAll, describe, expect, it } from "vitest";
import { fromEyes, heldUpToLook, H, NOT_CLAY, W } from "../pipeline/look/bench/hands_tools/fan_eyes";
import { loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";

const TIERS = ["rough", "film"] as const;
const clays = {} as Record<(typeof TIERS)[number], Clay>;
beforeAll(async () => { for (const tier of TIERS) clays[tier] = await loadClay("left", tier); }, 60_000);

const HAND_OVER_CARD_MOST = 1.09;

describe("the fan held up to look, in the game's own step: the hand's size against a card in the picture (B3545 (3))", () => {
  it(`five cards, the left hand, from the seat's eyes: the hand that shows is no more than ${HAND_OVER_CARD_MOST} of a whole card's area in the picture (the copy's by a reader's count), both tiers`, () => {
    const held = heldUpToLook();
    expect(held.holds).toBe("fan.You");
    expect(held.count).toBe(5);
    const said: string[] = [], over: string[] = [];
    for (const tier of TIERS) {
      const e = fromEyes(clays[tier], held);
      let hand = 0;
      for (let k = 0; k < W * H; k++) if (e.part[k] && e.part[k] !== NOT_CLAY && e.partDepth[k]! < e.cardDepth[k]!) hand++;
      const c = e.quads[e.quads.length - 1]!.map((p) => e.toPicture(p));
      let card = 0;
      for (let i = 0; i < 4; i++) { const a = c[i]!, b = c[(i + 1) % 4]!; card += a[0] * b[1] - b[0] * a[1]; }
      card = Math.abs(card) / 2;
      const share = hand / card;
      said.push(`${tier} ${share.toFixed(2)} (the hand ${hand} points, a whole card ${card.toFixed(0)})`);
      if (share > HAND_OVER_CARD_MOST) over.push(`${tier}: ${share.toFixed(2)}`);
    }
    console.log(`[fan-handsize] five cards, the left hand, held up to look in the game's own step, from the seat's eyes: the hand that shows over a whole card's area in the picture (the copy 1.09 by a reader's count): ${said.join("; ")}`);
    expect(over, `tiers where the hand that shows is over ${HAND_OVER_CARD_MOST} of a card`).toEqual([]);
  }, 120_000);
});
