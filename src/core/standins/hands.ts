// STAND-IN for src/hands (slot "hands"). The real system makes the drawn fingers, the grips and the grab.
// This one only copies the tick's inputs into world.hands, and holds what a script says a hand holds.
import { standIn } from "../parts";
import { HAND_SIDES, type System } from "../world";

export const handsStandIn = (): System => ({
  name: "hands",
  slot: "hands",
  init() {
    standIn("hands.scripted-hands");
  },
  step(world, inputs) {
    world.hands.head = inputs.head;
    for (const side of HAND_SIDES) {
      const given = inputs.hands[side];
      const hand = world.hands[side];
      hand.tracked = given.tracked;
      if (!given.tracked) continue;
      hand.wrist = given.wrist;
      hand.pinch = given.pinch;
      hand.curl = given.curl;
      if (given.holds !== undefined) {
        hand.holds = given.holds;
        hand.grip = given.holds === null ? null : "pinch";
        hand.gripBlend = given.holds === null ? 0 : 1;
      }
    }
  },
});
