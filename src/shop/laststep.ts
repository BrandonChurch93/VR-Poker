// Addendum 001, section 5, rules 7-9. There are two clocks here:
// a line can be skipped, cut or held, and a physical act may be refused.
// Neither a guessed line length nor a successful request proves completion.
import type { World } from "../core/world";
import type { ManName } from "../game/events";
import { handReplyPending } from "../scenes/men/physicals";
import type { ShopEngine } from "./engine";
import { KEPT } from "./kept";
import { RETURNS } from "./returns";
import { CUTTER, heldCutter, keptCutter } from "./stockcutter";
import type { LastStep } from "./temper";

type Flight =
  | { kind: "fine"; since: number; spent?: number }
  | { kind: "peanut"; since: number }
  | { kind: "return"; since: number }
  | { kind: "take"; since: number; thing: string };
interface Reply {
  step: LastStep;
  flight?: Flight;
  peanut?: string;
}

const stillHeld = (world: World, step: LastStep) => {
  const item = step.heldItem;
  if (!item) return undefined;
  if (item.uid === CUTTER || item.kind === CUTTER)
    return step.event === "hands.cutter.vince" && item.uid === CUTTER && item.kind === CUTTER && !item.scripted
      ? heldCutter(world) : undefined;
  return world.things.list.find(t => t.data.bought === item.uid && t.where !== "away" &&
    (item.scripted || (t.heldBy !== null && world.hands[t.heldBy].holds === t.id)));
};

const progress = (world: World, flight: Flight, tick: number): "done" | "wait" | "cancel" => {
  switch (flight.kind) {
    case "return":
      return tick >= flight.since + RETURNS.impactTicks ? "done" : "wait";
    case "take": {
      // A take is a request until the table actually relinquishes the very
      // thing in the player's grip. A second object of the order is not it.
      const item = world.shop.kept?.find(k => k.since === flight.since && k.id === flight.thing);
      if (!item) return "cancel";
      if (tick < flight.since + KEPT.catchTicks) return "wait";
      if (flight.thing === CUTTER && (item.man !== "Vince" || !keptCutter(world, flight.since))) return "cancel";
      return item.away ? "done" : "cancel";
    }
    case "peanut": {
      // The table consumes the order one tick later, drawing the first pose at N+2.
      const toss = world.things.peanutActs?.find(a => a.man === "Donnie" && a.since === flight.since + 2);
      if (!toss) return "cancel";
      return toss.released ? "done" : "wait";
    }
    case "fine": {
      // A coincident purchase or a pile thrown to Sal is not a fine. The game
      // receives this spend exactly once, on the step after the request.
      if (flight.spent === undefined) {
        const debit = world.game.happenings.find(h => h.kind === "money_spent" && h.to === "Sal" && h.what === "fine");
        if (!debit || tick !== flight.since + 1) return "cancel";
        flight.spent = debit.tick;
      }
      // A grab can miss or be interrupted. Wait for the final stack to
      // change hands on this specific debt, not the next payment to Sal.
      const take = world.things.owedTaken;
      return take?.tick === tick && take.kind === "fine" && take.to === "Sal" &&
        take.what === "fine" && take.spent === flight.spent && take.left === 0 &&
        take.things.length > 0 ? "done" : "wait";
    }
  }
};

/** Per-night, in incident order for each man. One man never holds up another. */
export class LastSteps {
  private queue: Reply[] = [];

  add = (step: LastStep) => { this.queue.push({ step }); };

  namePeanut(tick: number, id: string) {
    const reply = this.queue.find(r => r.step.tick === tick && r.step.event === "hands.peanut.donnie");
    if (reply) reply.peanut = id;
  }

  clear() { this.queue.length = 0; }
  handOver() {
    // Neither confiscation nor dodge carries over into a new hand.
    if (this.queue.length) this.queue = this.queue.filter(r => r.step.man !== "Vince");
  }

  advance(engine: ShopEngine, world: World, pending: (event: string, tick: number) => boolean) {
    if (!this.queue.length) return;
    const tick = engine.tick;
    const seen = new Set<ManName>();
    for (let i = 0; i < this.queue.length; i++) {
      const r = this.queue[i]!;
      const { man, event, tick: raised } = r.step;
      // Dropping it while the man is still busy ends this hold. Picking it
      // up again later cannot turn the old response into a take.
      if (man === "Vince" && !r.flight && r.step.heldItem && !r.step.heldItem.scripted && !stillHeld(world, r.step))
        r.step = { ...r.step, heldItem: null };
      if (seen.has(man)) continue;
      seen.add(man);
      if (r.flight) {
        const result = progress(world, r.flight, tick);
        if (result === "wait") continue;
        if (result === "done") engine.finishAnswer(r.step);
        this.queue.splice(i--, 1);
        continue;
      }
      // The giver runs before the game on raised+1. Until then even an empty
      // voice queue says nothing about this use.
      if (tick <= raised || pending(event, raised)) continue;
      const s = world.men[man];
      if (s.counter || (s.busyUntil !== null && tick < s.busyUntil)) continue;
      // The third grab still earns the ordinary guard. Only the return waits:
      // claiming his throwing hand here would itself keep the guard from starting.
      if (man === "Donnie" && (handReplyPending(s) || world.things.peanutActs?.some(a => a.man === man))) continue;
      if (man === "Sal" && (s.action === "take the money" || s.action === "serve" || world.shop.serve)) continue;
      const held = man === "Vince" ? stillHeld(world, r.step) : undefined;
      const step = man === "Vince" && !held ? { ...r.step, heldItem: null } : r.step;
      const act = engine.beginAnswer(step);
      switch (act.kind) {
        case "sal_fine":
          r.flight = { kind: "fine", since: tick };
          break;
        case "sal_bare_felt":
          // He saw no money after the original moment. Never retry this
          // fine against a later payout or announce an act he didn't do.
          world.shop.salBareFeltAt = tick;
          this.queue.splice(i--, 1);
          break;
        case "vince_take_item":
          if (held) r.flight = { kind: "take", since: tick, thing: held.id };
          else this.queue.splice(i--, 1);
          break;
        case "donnie_return_slap":
        case "donnie_return_pat":
          r.flight = { kind: "return", since: tick };
          break;
        case "donnie_throw_peanut": {
          const nut = r.peanut && world.things.list.find(t => t.id === r.peanut);
          const thing = nut && !nut.heldBy && nut.where !== "man" && nut.where !== "away" && !nut.data.path ? nut.id : null;
          (world.shop.peanutReplies ??= []).push({ man: "Donnie", thing, tick });
          r.flight = { kind: "peanut", since: tick };
          break;
        }
        default:
          // A protected or dropped item, or a dodge: no H2 line.
          this.queue.splice(i--, 1);
      }
    }
  }
}
