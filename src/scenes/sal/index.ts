// The system of Sal: slot "men" (src/core/CONTRACT.md, G). The puppet all three men share is in src/scenes/sal/puppet.
import { SAL } from "./character";
import { builtSal } from "./built";
import { HEAD_DRAWN_SIZE, headDrawnAt, headDrawnNextAt } from "./built/headdrawn";
import { withHeadDrawn } from "./puppet/drawnhead";
import { makeManSystem } from "./puppet/system";

// The built Sal (src/scenes/sal/built) draws when his four files are shipped; until then, and whenever one
// is missing, the stand-in draws exactly as before. The puppet's system writes world.men.Sal either way.
// world.men.Sal.headDrawn (where the built man's head is drawn, summed without his files, with the face smooth as
// the game's page draws it; B2923 (3), B2948, B2972 (2)) is not written: it is summed the first time something reads
// it in a tick and kept for that tick (the memo by tick, B3088 (2); puppet/drawnhead.ts).
export const system = withHeadDrawn(
  makeManSystem(SAL, { drawer: builtSal() }),
  "Sal",
  (world, tick, ctx) => headDrawnAt(world, tick, ctx.config, { stepped: false }),
  (world, tick, ctx) => headDrawnNextAt(world, tick, ctx.config, { stepped: false }),
  HEAD_DRAWN_SIZE,
);

// What the other folders read of the men, as functions over world.men.
export * from "./puppet/api";
export { poseOf, type ManPose } from "./puppet/pose";
export { NOT_IN_CONFIG } from "./picture";
