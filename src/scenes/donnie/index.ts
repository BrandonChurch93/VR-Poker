// Donnie's system: slot "men" (src/core/CONTRACT.md, G).
// Loads Donnie's built body GLB (skeleton, seated/table actions, clean clay stand-in head on donnie_head_mount)
// with graceful fallback to the procedural stand-in if assets are unavailable.
import { DONNIE } from "./character";
import { withHeadDrawn } from "../sal/puppet/drawnhead";
import { cutByHisOwnLine, makeManSystem } from "../sal/puppet/system";
import { businessGate } from "../men/known";
import { builtDonnie } from "./built";
import { HEAD_DRAWN_SIZE, HEAD_SUM, headDrawnAt, headDrawnNextAt } from "./built/headdrawn";
import { lossAt, stepLoss } from "./loss";
import ownTable from "./built/own.json";
import { clipSteps, longestSteps, ownDrawnAt } from "./built/played";
import { lossOwn, ownGiver, type OwnTable } from "../men/own";

// What is drawn decides the length (the lead's ruling B520 (2)): each action lasts as long as the performance
// of the body's file that is drawn for it, and a business he picks himself begins only if it can end before
// his next action that is already known. The game's own waits (`busyUntil`) are not moved.
//
// world.men.Donnie.headDrawn (where his built head is drawn: ./built/headdrawn.ts, src/scenes/men/headsum.ts; the lead's
// B2943 (2), B2948, B3338 (1), B3369) is not written: Sal's second's wrapper (../sal/puppet/drawnhead.ts) lays a read
// on his row, summed the first time something reads it in a tick, with the face smooth as the game's page draws it.
// world.men.Donnie.own (the lead's B8064): where his own things are on this step, for the shop (../men/own.ts).
const puppet = makeManSystem(DONNIE, { drawer: builtDonnie(), clipSteps, businessMayBegin: businessGate("Donnie", longestSteps, cutByHisOwnLine), own: ownGiver(ownTable as unknown as OwnTable, ownDrawnAt) });
export const system = withHeadDrawn(
  {
    ...puppet,
    step(w, inputs, tick, ctx) {
      puppet.step(w, inputs, tick, ctx);
      const k = ctx.clock.tickHz / ctx.clock.puppetStepHz, t = tick + 1;
      if (t % k) return;
      stepLoss(w, t, k);
      const s = w.men.Donnie, amount = lossAt(s, t, k);
      if (amount && s.own) lossOwn(s.own, ownTable as unknown as OwnTable, HEAD_SUM.trunkAt(w, t, ctx.config));
    },
  },
  "Donnie",
  (world, tick, ctx) => headDrawnAt(world, tick, ctx.config),
  (world, tick, ctx) => headDrawnNextAt(world, tick, ctx.config),
  HEAD_DRAWN_SIZE,
);
