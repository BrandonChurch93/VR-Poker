// The ring is a stake, never a stack. pot_pushed pays the money; only
// keys_won / keys_lost settle the ring. In particular a redeal does neither.
import type { ClockNumbers } from "../../core/tick";
import type { Thing, ThingsSlice, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { marksOf } from "../sal/puppet/api";
import { startPath } from "./cards";
import { qLying, yawOf } from "./kinds";
import { REST_CLEAR_M } from "./layout";
import { forgetLetGo } from "./letgo";
import { toPot } from "./money";
import { freePlaceNear, homeOf, pastTheLine } from "./queries";

// A clear place on Sal's side, behind his cards. This is a target for
// freePlaceNear, not a second ring or a change to the player's home.
const DEALER_KEYS = [-0.0359, -0.4657] as const;
const ringOf = (things: ThingsSlice) => things.list.find(t => t.kind === "keys");
const dealerLanding = (things: ThingsSlice, t: Thing, near: readonly [number, number]): [number, number] =>
  freePlaceNear(things, t.id, near, REST_CLEAR_M) ?? freePlaceNear(things, t.id, near) ?? [near[0], near[1]];

const leavePot = (t: Thing) => {
  delete t.data.spot;
  delete t.data.pile;
  delete t.data.heapX;
  delete t.data.heapZ;
  delete t.data.keysLostAt;
  delete t.data.keysSince;
  delete t.data.keysToX;
  delete t.data.keysToZ;
};

export const stakeKeys = (things: ThingsSlice, tick: number, clock: ClockNumbers) => {
  const t = ringOf(things);
  if (!t || t.data.spot === "pot") return;
  forgetLetGo(t);
  if (!pastTheLine(things, "You").keys) {
    // Y can take the stake from either grip. toPot clears heldBy so a
    // button-up on the next tick cannot also throw it.
    toPot(things, t, tick, clock);
    return;
  }
  // A real release is already there. The destination of any earlier
  // path (toX, toZ) says nothing about where this stake was placed.
  t.owner = null;
  t.data.spot = "pot";
  t.data.pile = -1;
};

export const winKeys = (things: ThingsSlice, tick: number, clock: ClockNumbers) => {
  const t = ringOf(things);
  if (!t || t.data.spot !== "pot") return;
  t.owner = "You";
  leavePot(t);
  if (t.heldBy !== null) return;
  forgetLetGo(t);
  const home = homeOf(things, t);
  if (!home) return;
  // Asking with no extra margin allows the original place beside the
  // player's own piles. If it is taken, use the nearest free place.
  const to = freePlaceNear(things, t.id, home.at) ?? home.at;
  startPath(t, to, home.q, tick, clock, { slideOnly: true });
};

export const loseKeys = (things: ThingsSlice, dealer: ManName, tick: number) => {
  const t = ringOf(things);
  if (!t || t.data.spot !== "pot" || typeof t.data.keysLostAt === "number") return;
  const to = dealerLanding(things, t, DEALER_KEYS);
  t.owner = dealer;
  t.data.keysToX = to[0];
  t.data.keysToZ = to[1];
  t.data.keysLostAt = tick;
};

export const stepKeysTaken = (world: World, dealer: ManName, tick: number, clock: ClockNumbers) => {
  // A stage-only view can identify a keys hand, but cannot confirm a loss.
  if (world.game.view?.player?.hasKeys !== false) return;
  const t = ringOf(world.things);
  if (!t || t.owner !== dealer || typeof t.data.keysLostAt !== "number"
    || typeof t.data.keysToX !== "number" || typeof t.data.keysToZ !== "number") return;
  const man = world.men?.[dealer];
  const taking = man?.action === "take the keys";
  const grab = taking ? marksOf(man, dealer).find(m => m.mark === "grab")?.tick : undefined;
  if (grab !== undefined) {
    t.data.keysSince = man.actionSince;
    // Step T prepares world T+1 at the path's origin. First motion is
    // visible at T+2, on the same tick as the dealer's grab and its sound.
    if (tick < grab - 2) return;
  } else {
    // The required action normally waits behind the pot push. A cut
    // before contact or a missing actor must not strand the stake or
    // borrow another action's grab. Fall back to an unstamped slide.
    const queued = man?.queue?.some(q => q.action === "take the keys");
    const grace = queued ? 5 * clock.tickHz : 2 * clock.tickHz / clock.puppetStepHz;
    if (typeof t.data.keysSince !== "number" && tick - t.data.keysLostAt < grace) return;
  }
  // A pot push or the player's other hand can occupy the intended
  // landing between the loss and contact. Check once at pickup, then
  // commit to this path; the ring and hand must not steer mid-slide.
  const to = dealerLanding(world.things, t, [t.data.keysToX, t.data.keysToZ]);
  leavePot(t);
  forgetLetGo(t);
  startPath(t, to, qLying(yawOf(t.q)), tick, clock, {
    slideOnly: true,
    ...(grab === undefined ? {} : { by: { seat: dealer, kind: "keys" as const, nth: 0, of: 1 } }),
  });
};
