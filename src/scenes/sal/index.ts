// The system of Sal: slot "men" (src/core/CONTRACT.md, G). The puppet all three men share is in src/scenes/sal/puppet.
import { SAL } from "./character";
import { builtSal } from "./built";
import { headDrawnFresh, headDrawnNextAt, headDrawnNextCarried } from "./built/headdrawn";
import { withHeadDrawn } from "./puppet/drawnhead";
import { makeManSystem } from "./puppet/system";

// The built Sal (src/scenes/sal/built) draws when his four files are shipped; until then, and whenever one
// is missing, the stand-in draws exactly as before. The puppet's system writes world.men.Sal either way.
// world.men.Sal.headDrawn (where the built man's head is drawn, summed without his files, with the face smooth as
// the game's page draws it; B2923 (3), B2948, B2972 (2)) is written after the puppet's own step (puppet/drawnhead.ts);
// the face player is asked once in a step of the face and carried between (built/headdrawn.ts, the last part).
export const system = withHeadDrawn(
  makeManSystem(SAL, { drawer: builtSal() }),
  "Sal",
  (world, tick, ctx) => headDrawnFresh(world, tick, ctx.config, { stepped: false }),
  (world, tick, ctx, carry) =>
    carry ? headDrawnNextCarried(world, tick, ctx.config, carry, { stepped: false }) : headDrawnNextAt(world, tick, ctx.config, { stepped: false }),
);

// What the other folders read of the men, as functions over world.men.
export * from "./puppet/api";
export { poseOf, type ManPose } from "./puppet/pose";
export { NOT_IN_CONFIG } from "./picture";
