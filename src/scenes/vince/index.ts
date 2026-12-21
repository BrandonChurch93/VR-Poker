// Vince's system: slot "men" (src/core/CONTRACT.md, G).
// Loads the built Vince body + skeleton + actions (with clay stand-in head on vince_head_mount) when shipped;
// otherwise draws the stand-in puppet cleanly without requesting missing files.
import { VINCE } from "./character";
import { incomingAtPick } from "../../shop/dartApproach";
import { withHeadDrawn } from "../sal/puppet/drawnhead";
import { cutByHisOwnLine, makeManSystem } from "../sal/puppet/system";
import { businessGate } from "../men/known";
import { builtVince } from "./built";
import { HEAD_DRAWN_SIZE, headDrawnAt, headDrawnNextAt } from "./built/headdrawn";
import ownTable from "./built/own.json";
import { clipSteps, longestSteps, ownDrawnAt } from "./built/played";
import { ownGiver, type OwnTable } from "../men/own";
import { standsStill } from "../sal/puppet/respond";
import { forgetStill, noteStill, vinceHeldStill } from "./still";
import { pickHit, resetPick, stepPick } from "../men/toothpick";

// What is drawn decides the length (the lead's ruling B520 (2)): each action lasts as long as the performance
// of the body's file that is drawn for it, and a business he picks himself begins only if it can end before
// his next action that is already known. The game's own waits (`busyUntil`) are not moved.
//
// world.men.Vince.headDrawn (where his built head is drawn: ./built/headdrawn.ts, src/scenes/men/headsum.ts; the lead's
// B2943 (2), B2948, B3338 (1), B3369) is not written: Sal's second's wrapper (../sal/puppet/drawnhead.ts) lays a read
// on his row, summed the first time something reads it in a tick, with the face smooth as the game's page draws it.
// world.men.Vince.own (the lead's B8064): where his own things are on this step, for the shop (../men/own.ts).
// A business of his own is not begun while he is to sit as he sat (./still.ts; B8183).
const gate = businessGate("Vince", longestSteps, cutByHisOwnLine);
const puppet = makeManSystem(VINCE, {
  drawer: builtVince(),
  clipSteps,
  // T names the resulting pose. Physics has just stepped T-1; the shop
  // still has the receipt from T-2. Never cut an action already started.
  businessMayBegin: (action, s, T, world, ctx) => !vinceHeldStill(world, T, ctx.config.clock.tickHz) &&
    gate(action, s, T, world, ctx) && !(action === "shoot his cuffs" && incomingAtPick(world, T-1, ctx.clock)),
  own: ownGiver(ownTable as unknown as OwnTable, ownDrawnAt),
});
const stillPuppet: typeof puppet = {
  ...puppet,
  init(world, ctx) {
    forgetStill(world);
    puppet.init(world, ctx);
    resetPick(world);
  },
  step(world, inputs, tick, ctx) {
    noteStill(world, tick, (event, man) => standsStill("Vince", event, man));
    const impact = pickHit(world, tick);
    puppet.step(world, inputs, tick, ctx);
    stepPick(world, tick, ctx.clock.tickHz / ctx.clock.puppetStepHz, ctx.clock.tickHz, impact);
  },
};
export const system = withHeadDrawn(
  stillPuppet,
  "Vince",
  (world, tick, ctx) => headDrawnAt(world, tick, ctx.config),
  (world, tick, ctx) => headDrawnNextAt(world, tick, ctx.config),
  HEAD_DRAWN_SIZE,
);
