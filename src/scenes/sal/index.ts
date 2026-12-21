// The system of Sal: slot "men" (src/core/CONTRACT.md, G). The puppet all three men share is in src/scenes/sal/puppet.
import { SAL } from "./character";
import { builtSal } from "./built";
import { salCigar } from "./built/knock";
import { noteDealHeadHit } from "./built/recoil";
import { wholeSteps } from "./built/played";
import type { System } from "../../core/world";
import { HEAD_DRAWN_SIZE, headDrawnAt, headDrawnNextAt, type TakeOffSeen } from "./built/headdrawn";
import { withHeadDrawn } from "./puppet/drawnhead";
import { makeManSystem } from "./puppet/system";

// The built Sal (src/scenes/sal/built) draws when his four files are shipped; until then, and whenever one
// is missing, the stand-in draws exactly as before. The puppet's system writes world.men.Sal either way.
// world.men.Sal.headDrawn (where the built man's head is drawn, summed without his files, with the face smooth as
// the game's page draws it; B2923 (3), B2948, B2972 (2)) is not written: it is summed the first time something reads
// it in a tick and kept for that tick (the memo by tick, B3088 (2); puppet/drawnhead.ts).
//
// B3291 (2): THE TAKE-OFF HIS STEP SAW. A take-off called off before the touch is run backward by the drawer's
// tracker, which keeps it from draw to draw; the world says nothing of it from the call on (world.shop.takeOff is
// null, and right to be). The sum holds no tracker, so his system keeps what his own step last saw named
// (`TakeOffSeen`: one object for a night, written only on a step the shop names a thing; nothing in the world)
// and gives it to the sum, which finds the tracker's run back again from it (headdrawn.ts `takeOffRunBackOf`).
const takeOffSeenOf = new WeakMap<object, TakeOffSeen>();
// "call the ante" is played to the end of the performance drawn for it (built/played.ts, WHOLE_ACTIONS): the
// steps it has left when the action runs out ride his rest (puppet/system.ts, `rideSteps`), and nothing else moves.
const sal = makeManSystem(SAL, { drawer: builtSal(), rideSteps: wholeSteps });
const seeing: System = {
  ...sal,
  init(world, ctx) {
    takeOffSeenOf.delete(world);
    sal.init(world, ctx);
    delete world.men.Sal.replacingCigar;
    salCigar.reset(world);
  },
  step(world, inputs, tick, ctx) {
    const hit = salCigar.before(world, tick);
    sal.step(world, inputs, tick, ctx);
    noteDealHeadHit(world);
    salCigar.after(world, tick, ctx, hit);
    const named = world.shop?.takeOff;
    if (!named) return;
    const seen = takeOffSeenOf.get(world);
    if (seen) {
      seen.thing = named.thing;
      seen.since = named.since;
      seen.tick = tick + 1;
    } else takeOffSeenOf.set(world, { thing: named.thing, since: named.since, tick: tick + 1 });
  },
};
export const system = withHeadDrawn(
  seeing,
  "Sal",
  (world, tick, ctx) => headDrawnAt(world, tick, ctx.config, { stepped: false, takeOffSeen: takeOffSeenOf.get(world) }),
  (world, tick, ctx) => headDrawnNextAt(world, tick, ctx.config, { stepped: false, takeOffSeen: takeOffSeenOf.get(world) }),
  HEAD_DRAWN_SIZE,
);

// What the other folders read of the men, as functions over world.men.
export * from "./puppet/api";
export { poseOf, type ManPose } from "./puppet/pose";
export { NOT_IN_CONFIG } from "./picture";
