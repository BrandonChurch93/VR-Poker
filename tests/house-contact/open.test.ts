// B14184: a pad that can open the paper must never pay. Put it over the
// actual BUY rectangle and use a separate index stroke as a positive control.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { add, qMul, rot, sub } from "../../src/hands/math";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, createCardTouchReader, TOUCH } from "../../src/shop/touch";

for (const held of [false, true]) it("only the index may buy on an open " + (held ? "held" : "table") + " card", () => {
  const w = startNight({ mode: "live", seed: 1987, byHands: true }).engine.world;
  const card = w.things.list.find(t => t.kind === "house_card")!;
  if (held) {
    card.where = "hand";
    card.heldBy = "left";
    w.hands.left.holds = card.id;
    card.p[1] += 0.18;
  }
  w.shop.cardOpen = true;
  w.hands.more.bodyWithHead = true;
  const pose = cardPoseOfWorld(w)!;
  const state = { ...cardStateOfWorld(w), view: "detail" as const, selectedItemId: "lighter" as const };
  const [x, y, a, b] = getHouseCardLayout(state).regions.find(r => r.kind === "buy")!.uv;
  const point = cardPointOfUv(pose, (x + a) / 2, (y + b) / 2);
  const h = w.hands.right;
  h.pinch = 0;
  h.curl = [0.3, 0.25, 0.3, 0.3, 0.3];
  const q = qMul(pose.q, tapPose("right", point, [0, 1, 0], 0).q);
  const tips = handPoints("right", { p: [0, 0, 0], q }, h.pinch, h.curl).tips;
  const tap = (finger: number) => {
    const reader = createCardTouchReader();
    const at = (gap: number, tick: number) => {
      h.wrist = { p: sub(add(point, rot(pose.q, [0, HAND.tipRadius + gap, 0])), tips[finger]), q };
      return reader.read(w, tick, state);
    };
    expect(at(0.065, 0)).toEqual([]);
    const answer = at(-0.0022, 1);
    if (finger === 2) expect(reader.last().fingers.find(f => f.side === "right")!.gapM).toBeGreaterThan(TOUCH.touchM);
    return answer;
  };
  expect(tap(2)).toEqual([]);
  expect(tap(1)).toEqual(["shop.buy"]);
});
