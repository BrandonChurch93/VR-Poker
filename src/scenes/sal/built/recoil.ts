import type { ManState, World } from "../../../core/world";
import { safeActionOf } from "../puppet/actions";
import { TAKE_ACTION } from "./fine";

type Prop = {
  id: string; kind?: string; owner?: string | null; where?: string; heldBy?: string | null;
  data?: Readonly<Record<string, unknown>>;
};

// During a deal the named answer waits outside the recorded queue. Retain
// one accepted physical cue on Sal for the same live and seek pose. Use the
// event name, NOT the line id: nothing here answers or consumes G3.09.
const headEvent = "use.ball.head.sal";
const quarterEvent = "use.quarters.hit.sal";
export const noteDealHeadHit = (world: World) => {
  const s = world.men.Sal, impact = s.startledAt;
  if (s.action !== "deal" || impact == null) return;
  // A loose coin can land again before his hands are free. Confirm it on
  // receipt, not on each drawing. Neither a dropped roll nor a lost grip
  // (quarterAt = -1) is a thrown coin.
  if (s.actionSince <= impact && world.game.happenings.some(e =>
    e.kind === "thing_done" && e.name === quarterEvent && e.man === "Sal" &&
    e.happenedTick === impact && e.tick === impact + 1 && e.hand === world.game.view?.handNumber) &&
    world.things.list.some(t => t.kind === "quarter" && t.owner === "You" && t.where === "air" &&
      t.heldBy === null && !t.data.path && !t.data.quarterThrow && t.data.made &&
      typeof t.data.quarterAt === "number" && t.data.quarterAt >= 0 && t.data.quarterAt < impact &&
      t.data.lastHitOn === "Sal" && t.data.lastHitTick === impact &&
      world.things.list.some(r => r.id === t.data.from && r.kind === "quarters" && r.data.bought === r.id)))
    (s.replies ??= { seen: {}, waiting: [] }).seen[quarterEvent] = impact;
  if (!world.game.happenings.some(e =>
    e.kind === "thing_done" && e.name === headEvent && e.man === "Sal" && e.happenedTick === impact)) return;
  if (!world.things.list.some(t => t.kind === "ball" && t.owner === "You" && t.heldBy === null && t.where !== "man" &&
    t.data.bought === t.id && typeof t.data.ballGripTick === "number" && t.data.ballGripTick < impact &&
    t.data.lastHitOn === "Sal" && t.data.lastHitTick === impact)) return;
  (s.replies ??= { seen: {}, waiting: [] }).seen[headEvent] = impact;
};

// Local X then Z, after solving his gaze. The drawer and the no-mesh head
// sum must read the same pose even on a seek. No motion in the neck or arms.
export const headRecoil = (s: Readonly<ManState>, list: readonly Prop[] | undefined, tick: number, k: number) => {
  const impact = s.startledAt;
  if (impact == null || !(tick > impact && tick < impact + 5 * k)) return null;
  const beat = Math.floor(tick / k) - Math.floor(impact / k);
  const weight = beat === 1 ? 0.72 : beat === 2 ? 1 : beat === 3 ? 0.55 : beat === 4 ? 0.18 : 0;
  const headDuringDeal = s.action === "deal" && s.replies?.seen[headEvent] === impact;
  // Half the die's turn. The same four beats, without moving a dealing arm.
  if (weight && !headDuringDeal && s.action === "deal" && s.actionSince <= impact &&
      s.replies?.seen[quarterEvent] === impact)
    return { x: -0.065 * weight, z: 0.0325 * weight };
  if (!weight || (!headDuringDeal && !list?.some(t => {
    if (!t?.data?.bought || t.heldBy !== null || t.where === "man" ||
        t.data.lastHitOn !== "Sal" || t.data.lastHitTick !== impact) return false;
    if (t.kind === "die") return safeActionOf(s.action).kind === "game" &&
      typeof t.data.throwTick === "number" && t.data.throwTick <= impact;
    // Balls have no die throwTick. Require the actual shop answer waiting
    // behind this take, not just a dropped ball or a later bounce.
    if (t.kind !== "ball" || t.owner !== "You" || t.data.bought !== t.id ||
        typeof t.data.ballGripTick !== "number" || t.data.ballGripTick >= impact ||
        s.action !== TAKE_ACTION || s.actionSince > impact) return false;
    const waiting = (r: typeof s.inbox[number]) => r.action === "answer" && r.args?.[0] === "use.ball.hit.sal";
    return s.inbox.some(waiting) || s.queue.some(waiting);
  }))) return null;
  return { x: -0.13 * weight, z: 0.065 * weight };
};
