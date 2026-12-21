// The move reader (slot "moves"): reads the player's poker moves from what the things and the hands
// really did, by where things end up, and pushes each onto world.hands.moves on the tick it commits.
// A move counts when the hand has let go and nothing has changed for game.commitSeconds; a knock
// commits on the tick the hand comes up again from a strike on bare felt or rail. The reader never judges turn or legality: the game does (src/game/game.ts).
// One exception, said in the report: a fan turned to the men is read as "show" only at the showdown
// or after the pot is won, because in a betting round the same turn of the wrist is only "the men
// saw his cards".
import type { PlayerInput } from "../game/game";
type ManName = "Donnie" | "Vince" | "Sal";
import type { Ctx, Pose, System, Vec3, World } from "../core/world";
import { dist, dot, norm, sub, toLocal, toRoom } from "./math";
import { HAND_SIDES } from "../core/world";
import { HAND, pinchPointLocal } from "./skeleton";
import { isSightPlate } from "./port";
import type { PlayerCard, TablePort, ThingShape } from "./port";
import { emptyReader } from "./state";
import { isOpen, moreOf } from "./system";
import { isBodied } from "./reach";
import { readShortcut } from "./shortcuts";
import { notePaymentKey } from "../core/key-payment";
import { handsTuning as T } from "./tuning";

const MAX_VALID_TICK = 1e9;
const ticksOf = (seconds: number, ctx: Ctx) => Math.max(1, Math.round(seconds * ctx.clock.tickHz));
const MEN: readonly ManName[] = ["Donnie", "Vince", "Sal"];

// B7 only. A finite opaque plate must hide a WHOLE face, not just cross its centre.
// Project all four face corners along eye-to-corner segments. Both plates are convex.
function screened(world: World, port: TablePort, cards: PlayerCard[], eye: Vec3, airborne: readonly ThingShape[]): boolean {
  const blockedBy = (s: ThingShape): boolean => {
    if (!s.flatHalf || !isSightPlate(s.kind)) return false;
    const house = s.kind === "house_card";
    // Moves precedes shop: the previous tick's open-on-felt flag can still be set
    // on release. Use the airborne plate with its drawing lift (shop/touch.ts).
    const plate: Pose = house && s.where === "air"
      ? { p: [s.p[0], s.p[1] + 0.0009, s.p[2]], q: s.q } : s;
    // Inscribed chamfer within the shop plate's 6 mm round (draw3d.ts, HOUSE_CARD_CORNER_M).
    return covers(world, port, cards, eye, plate, s.flatHalf[0], s.flatHalf[1], house ? 0.006 : 0);
  };
  // A plate in flight can cross the view even after a re-grip or tracking loss.
  for (const s of airborne) if (s.where === "air" && blockedBy(s)) return true;
  const free = HAND_SIDES.find(side => !cards.some(c => c.heldBy === side));
  if (!free) return false; // a split hand
  const hand = world.hands[free];
  if (hand.holds !== null) {
    const s = port.shape(world, hand.holds);
    return s !== null && blockedBy(s);
  }
  if (!hand.tracked) return false;
  const wrist = world.hands.more[free].shown ?? hand.wrist;
  // This 40 mm wide strip between the two joint lines is inside all 16 measured
  // palm sections (both built hands, rough and film, open/rest/pinch/fist).
  const halfZ = (HAND.metacarpalZ - HAND.knuckleZ) / 2;
  const [x, y] = HAND.palmCollider;
  const plate = { p: toRoom(wrist, [x, y, HAND.knuckleZ + halfZ]), q: wrist.q };
  return covers(world, port, cards, eye, plate, 0.020, halfZ, 0);
}

function covers(world: World, port: TablePort, cards: PlayerCard[], eye: Vec3, plate: Pose, halfX: number, halfZ: number, cut: number): boolean {
  const a = toLocal(plate, eye);
  return cards.some(c => {
    const card = port.shape(world, c.id);
    if (!card?.flatHalf) return false;
    const [x, z] = card.flatHalf;
    for (const dx of [-x, x]) for (const dz of [-z, z]) {
      const b = toLocal(plate, toRoom(card, [dx, card.halfHeight, dz]));
      if (!(a[1] * b[1] < 0)) return false;
      const t = a[1] / (a[1] - b[1]);
      const u = halfX - Math.abs(a[0] + t * (b[0] - a[0]));
      const v = halfZ - Math.abs(a[2] + t * (b[2] - a[2]));
      if (!(u > 0 && v > 0 && u + v > cut)) return false;
    }
    return true;
  });
}

export const movesSystem = (port: TablePort): System => {
  let lastValidTick = 0;
  return {
  name: "moves",
  slot: "moves",
  init(world) {
    lastValidTick = 0;
    moreOf(world).reader = emptyReader();
    world.hands.reading = [];
    world.hands.moves = [];
  },
  step(world: World, inputs, rawTick, ctx) {
    const tick = Number.isFinite(rawTick) && rawTick >= 0 && rawTick <= MAX_VALID_TICK ? rawTick : lastValidTick;
    if (tick === rawTick) lastValidTick = tick;
    const more = moreOf(world);
    const r = more.reader;
    const out: PlayerInput[] = [];
    const reading: World["hands"]["reading"] = [];
    const commitTicks = ticksOf(ctx.config.game.commitSeconds, ctx);
    const stage = world.game.view?.stage ?? "none";

    // For tests and scripts only (src/core/CONTRACT.md, section B): a press "move:<json of a PlayerInput>" is handed on as it is.
    for (const press of inputs.presses) {
      if (!press.startsWith("move:")) continue;
      try {
        const move = JSON.parse(press.slice(5)) as PlayerInput;
        if (typeof move === "object" && move !== null && typeof move.do === "string") out.push(move);
      } catch {
        // a press that is not a move is no move
      }
    }

    // A knock commits on the tick the hand comes up again from a strike on bare felt or rail (system.ts tells
    // which strikes are the player's knock): a hand that stays down, closes, takes a thing or touches a card sent none.
    let staleDebtKnock = false;
    if (more.knockMoves.length > 0) {
      // A keyboard knock can travel across a decision boundary. Keep the physical
      // strike and lift, but don't check or keep all five for a later prompt.
      const { pending, view, stepNumber } = world.game;
      const canDecide = pending?.actor === "You" &&
        (pending.what === "draw" || (pending.what === "turn" && view?.toCallStacks === 0));
      const currentOrPhysical = more.knockMoves.some(({ side, struckAt }) => {
        const strike = more[side].strike;
        const from = strike?.tick === struckAt ? strike.keyboardKnockStep : undefined;
        return from === undefined || from === stepNumber;
      });
      if (!canDecide || currentOrPhysical) out.push({ do: "knock" });
      staleDebtKnock = !currentOrPhysical && more.knockMoves.length === 1 &&
        pending?.actor === "You" && pending.what === "turn" && (view?.toCallStacks ?? 0) > 0;
    }

    const past = port.pastTheLine(world);
    const cards = port.playerCards(world);
    const before = r.toldStacks;
    const moneyBusy = port.playerThingsBusy(world, "money");

    // ---- stacks past the line, counted at commit ----
    {
      const units = past.money.reduce((s, m) => s + m.units, 0);
      const seen = past.money.map((m) => m.id).sort().join(",");
      const busy = moneyBusy;
      // slid back, taken into the pot or picked up again: what is told comes down to what lies there. NOT WHILE HIS
      // MONEY IS BUSY (the lead's B1776, 2, Dec 6, 2026). MEASURED before this, a merge with the table's f18eb4f9,
      // tests/hands.bet.test.ts row 2: his two stacks, told as a push of 2 at tick 5157, lay on the pot's stacks;
      // the stack under them was taken on tick 5158 and both dropped 6.0 mm, awake for 6 ticks; the count of what
      // sleeps past his line went 2, 0, 1, what was told came down to 0, and the one left was read as a new push
      // of 1 at tick 5259, which the game refused (out of turn). What sleeps is counted only once all of it sleeps.
      if (!busy && units < r.toldStacks) r.toldStacks = units;
      if (units < r.toldStacks) r.unsettledStacks = r.toldStacks - units;
      else if (r.unsettledStacks !== undefined) delete r.unsettledStacks;
      if (seen !== r.seenStacks || busy || r.stacksSince < 0) r.stacksSince = tick;
      r.seenStacks = seen;
      const fresh = units - r.toldStacks;
      if (fresh > 0) {
        const input: PlayerInput = { do: "push_stacks", stacks: fresh };
        if (!busy && tick - r.stacksSince >= commitTicks) {
          out.push(input);
          r.toldStacks = units;
        } else reading.push({ sinceTick: r.stacksSince, commitTick: r.stacksSince + commitTicks, input });
      }
    }

    // ---- cards past the line: a fold in a betting round, a swap at the draw; the game tells them apart ----
    const showing = stage === "showdown" || stage === "pot";
    {
      const there = past.cards.filter((c) => !(showing && c.faceUp));
      const seen = there.map((c) => c.id).sort().join(",");
      // forgiving: a free hand at the fan is still choosing; the count waits until it has come away
      const atFan = HAND_SIDES.some((side) => {
        const hand = world.hands[side];
        if (hand.holds !== null) return false;
        const at = toRoom(hand.wrist, pinchPointLocal(side));
        const v = more[side].v;
        return cards.some((c) => {
          if (!c.inFan || c.heldBy === null || c.heldBy === side) return false;
          const to = sub(port.shape(world, c.id)?.p ?? [0, -9, 0], at);
          // at the fan, or on its way back to it for another card
          return dist(to, [0, 0, 0]) <= T.fanReachM || dot(v, norm(to)) >= T.fanApproachMetresPerSecond;
        });
      });
      // Losing the choosing controller isn't a withdrawal from the fan. The
      // frozen pinch point may already be far away, or the fan may go home
      // too. Remember an actual tracked release, never a missing idle side.
      const { pending, stepNumber } = world.game;
      const drawing = stage === "draw" && pending?.actor === "You" && pending.what === "draw";
      // Reclaiming one card must not erase the rest of this choice. A card
      // on its way back to the row is no longer offered, even over the line.
      const prior = r.drawRelease;
      if (prior) {
        prior.ids = prior.ids.filter(id => cards.some(c => c.id === id && !c.inFan && c.pastLine && c.heldBy === null));
        if (!drawing || stepNumber !== prior.step || !prior.ids.length) delete r.drawRelease;
      }
      if (drawing) for (const side of HAND_SIDES) {
        const m = more[side], input = inputs.hands[side];
        if (m.letGoAt !== tick || !m.lastHeld || !isBodied(input) || !input.tracked || !isOpen(input) ||
            !world.hands[side].tracked || world.hands[side].holds !== null || m.recoveryStep || m.sentTo) continue;
        const other = side === "left" ? "right" : "left";
        if (world.hands[other].tracked && cards.some(c => c.heldBy === other && c.inFan) &&
            cards.some(c => c.id === m.lastHeld && !c.inFan && c.pastLine && c.heldBy === null)) {
          const ids = r.drawRelease?.ids ?? [];
          if (!ids.includes(m.lastHeld)) ids.push(m.lastHeld);
          r.drawRelease = { step: stepNumber, ids, side, interrupted: false };
        }
      }
      const release = r.drawRelease;
      if (release) {
        const { side } = release;
        const hand = world.hands[side];
        const peer = side === "left" ? "right" : "left";
        if (!hand.tracked || !world.hands[peer].tracked) release.interrupted = true;
        else if (release.interrupted && !atFan && hand.holds === null && isBodied(inputs.hands[side]) &&
                 isBodied(inputs.hands[peer]) && isOpen(inputs.hands[side]) && !more[side].recoveryStep &&
                 !more[peer].recoveryStep && cards.some(c => c.heldBy === peer && c.inFan)) {
          release.interrupted = false;
          r.cardsSince = tick; // the full ordinary count starts at confirmation
        }
      }
      const busy = r.drawRelease?.interrupted || atFan || cards.some((c) => !c.inFan && (c.heldBy !== null || !c.atRest)) || cards.some((c) => c.inFan && c.heldBy === null && !c.atRest);
      r.toldCards = r.toldCards.filter((id) => there.some((c) => c.id === id));
      // The game refused the cards he slid over and they still lie there (a table that does not send them back):
      // nothing is told again while they lie as they did; once he changes what lies there, all of it is told.
      if (r.toldCards.length > 0 && world.game.happenings.some((h) => h.kind === "move_refused" && h.tried === "cards_past_line")) {
        r.refusedCards = seen;
        r.toldCards = [];
      }
      if (r.refusedCards !== "" && seen !== r.refusedCards) r.refusedCards = "";
      if (seen !== r.seenCards || busy || r.cardsSince < 0) r.cardsSince = tick;
      r.seenCards = seen;
      const fresh = r.refusedCards !== "" ? [] : there.filter((c) => !r.toldCards.includes(c.id));
      if (fresh.length > 0) {
        const input: PlayerInput = { do: "cards_past_line", cards: fresh.map((c) => c.place).sort((a, b) => a - b) };
        // A press on one of these very cards can beat the count even though the wrist cannot.
        // Keep the original deadline: a canceled reach costs no extra count. Allow at most one
        // count for the incoming hand; only a real pickup changes what lies past the line.
        const due = r.cardsSince + commitTicks;
        const reaching = tick >= due && tick < due + commitTicks && HAND_SIDES.some(side => {
          const hand = inputs.hands[side];
          return hand.tracked && hand.holds === null && world.hands[side].holds === null &&
            hand.pendingPickup !== undefined && fresh.some(c => c.id === hand.pendingPickup);
        });
        if (!busy && tick >= due && !reaching) {
          out.push(input);
          r.toldCards = there.map((c) => c.id);
        } else reading.push({ sinceTick: r.cardsSince, commitTick: reaching ? tick + 1 : due, input });
      }
    }

    // ---- the faces of his cards: who sees them, and the show ----
    {
      const layout = port.layout(world);
      const held = cards.filter((c) => c.heldBy !== null);
      // B7 gives Vince the entire hand. Count only ticks with all five held, even across two grips.
      const complete = cards.length === 5 && held.length === 5;
      let turnedToAnyone = false;
      const seenNow: ManName[] = [];
      let airborne: readonly ThingShape[] | undefined;
      for (const man of MEN) {
        const sees = held.length > 0 && held.every((c) => {
          const at = port.shape(world, c.id)?.p;
          return at !== undefined && dot(c.faceNormal, norm(sub(layout.menEyes[man], at))) >= T.facesMen;
        });
        if (sees) turnedToAnyone = true; // the showdown gesture is independent of B7
        if (complete && sees) airborne ??= port.airbornePlates?.(world) ?? port.all(world, "aim");
        if (!complete || !sees || (airborne && screened(world, port, held, layout.menEyes[man], airborne))) {
          r.seenBySince[man] = -1;
          r.seenByGiven[man] = false;
        } else {
          if (r.seenBySince[man] < 0) r.seenBySince[man] = tick;
          seenNow.push(man);
        }
      }
      const need = ticksOf(ctx.config.game.cardsSeenSeconds, ctx);
      const told = seenNow.filter((man) => !r.seenByGiven[man] && tick - r.seenBySince[man] >= need);
      // One turn of the fan is told once: while another man has the faces in view but not yet for the time, the telling
      // waits for him, so the men who came to see them in the same turn are named together. It never waits longer
      // than that time again.
      const soon = seenNow.some((man) => !r.seenByGiven[man] && tick - r.seenBySince[man] < need);
      const overdue = told.some((man) => tick - r.seenBySince[man] >= 2 * need);
      if (told.length > 0 && (!soon || overdue)) {
        out.push({ do: "show_cards_to", men: told });
        for (const man of told) r.seenByGiven[man] = true;
      }
      // Cards lying face up are his show only when a hand of his turned them up: one held them within the commit time
      // before they were all up. Cards the table turned for the game (a show named by a script, the end of a hand) are not.
      if (held.length > 0) r.cardsHeldTick = tick;
      const up = cards.length > 0 && held.length === 0 && cards.every((c) => c.faceUp);
      if (!up) {
        r.upSince = -1;
        r.upByHand = false;
      } else if (!(r.upSince >= 0)) {
        r.upSince = tick;
        r.upByHand = r.cardsHeldTick >= 0 && tick - r.cardsHeldTick <= commitTicks;
      }
      const laid = r.upByHand === true && cards.every((c) => c.onFelt && c.faceUp && c.atRest && c.heldBy === null);
      // A single card taken back onto the player's side may stay put while he
      // turns the rest. A flying card also left the fan, but hasn't settled.
      const turned = showing && held.length > 0 && turnedToAnyone && cards.length === 5 && cards.every(c =>
        c.heldBy === "left" || c.heldBy === "right" ||
        (c.heldBy === null && c.inFan === false && c.onFelt === true && c.atRest === true && c.pastLine === false));
      // The game answers after the reader runs. An early turn of the wrist
      // consumes just that gesture: don't submit it every tick or when the
      // turn changes. A fresh show after withdrawal gets a full commit wait.
      for (const e of world.game.happenings) {
        if (e.kind === "move_refused" && e.tried === "show" && r.showGiven) r.showRefused = true;
        if ((e.kind === "hand_shown" && e.seat === "You") || e.kind === "player_showed_after_win") r.showRefused = false;
      }
      if (!laid && !turned) {
        r.showSince = -1;
        if (!showing || cards.length === 0 || r.showRefused) r.showGiven = false;
        r.showRefused = false;
      } else {
        if (r.showSince < 0) r.showSince = tick;
        // a show a script named this tick is the show: the reader does not tell it a second time
        if (out.some((move) => move.do === "show")) r.showGiven = true;
        if (!r.showGiven) {
          if (tick - r.showSince >= commitTicks) {
            out.push({ do: "show" });
            r.showGiven = true;
          } else reading.push({ sinceTick: r.showSince, commitTick: r.showSince + commitTicks, input: { do: "show" } });
        }
      }
    }

    // ---- the car keys past the line ----
    {
      const busy = port.playerThingsBusy(world, "keys");
      // What is asleep is not the same as what is still across the line.
      const overLine = port.keysOverLine?.(world) ?? past.keys;
      // B8966: a drop before Sal asks must not answer him, even if the animation,
      // flight or commit wait ends during the offer. Follow the actual grip across
      // the opening tick. For a mouse the choice is made at button-up, not when
      // the lowering hand finally opens. A fresh grip cancels a pending choice.
      const held = busy && HAND_SIDES.find(side => {
        const id = world.hands[side].holds;
        return id !== null && !("releasing" in inputs.hands[side]) && port.shape(world, id)?.kind === "keys";
      });
      if (held) r.keysGesture = held;
      else if (!busy && !overLine) r.keysGesture = undefined;
      else if (r.keysGesture === "released" && stage !== "keys_offer") {
        // The offer ended during the flight or the settle window. This is not
        // another drop outside the offer, even if the same ring is nudged awake.
        r.keysGesture = r.toldKeys ? undefined : "expired";
      } else if (r.keysGesture === "left" || r.keysGesture === "right") {
        // A replacement reader can be tracked while the old grip is lost.
        // An opening seen while obscured or on first visibility is not consent.
        // A continuous grip above, or a release already settling, survives.
        r.keysGesture = stage === "keys_offer" && !inputs.xrWatchBlocked && inputs.hands[r.keysGesture].tracked &&
          world.hands[r.keysGesture].tracked ? "released" : undefined;
      }
      // A stake that was told is forgotten when the keys are back on his side or in a hand, not when they
      // are only nudged awake where they lie (MEASURED Dec 2, 2026, seed 5: the keys won at tick 50722 lay in
      // the middle, a man's ante woke them at 51170 and the stake was told again at 51247 and refused).
      if (!overLine) r.toldKeys = false;
      // The keys are already staked in the game (a script named the stake, and the table laid them past the
      // line for it): what lies there is that stake, not a new move, and it is not told a second time
      // (MEASURED Dec 2, 2026, seed 3: named at tick 93060, told again at 93175 and refused by the game).
      else if (world.game.view?.keysHand === true && stage !== "keys_offer") r.toldKeys = true;
      if (past.keys !== r.seenKeys || busy || r.keysSince < 0) r.keysSince = tick;
      r.seenKeys = past.keys;
      // A fresh misplaced set still goes to the game for refusal and a free return.
      const readable = stage === "keys_offer" ? r.keysGesture === "released" : r.keysGesture !== "expired";
      if (past.keys && readable && !r.toldKeys && !world.game.view?.nightOver) {
        if (!busy && tick - r.keysSince >= commitTicks) {
          out.push({ do: "stake_keys" });
          r.toldKeys = true;
        } else reading.push({ sinceTick: r.keysSince, commitTick: r.keysSince + commitTicks, input: { do: "stake_keys" } });
      }
    }

    // ---- "Leave the table", pressed and held on the watch ----
    if (world.hands.presses.includes("watch.leave")) out.push({ do: "leave" });

    // One action per decision. A physical move already on its way (or just committed)
    // wins over a key. Do not price a key from a stale short on the withdrawal tick:
    // the game removes that credit in its own step immediately after this one.
    // Sal can still be giving change when the next call is offered. Keep at most that one
    // stamped key, revalidate it each tick and spend it once. Any intervening action wins.
    const waiting = r.afterChange;
    if (waiting) delete r.afterChange;
    if (r.blockedPayment) delete r.blockedPayment;
    const resume = waiting && !inputs.presses.length ? waiting : null;
    // Only a fresh call can displace a lone keyboard knock from a prior prompt.
    // Leave the knock for normal refusal unless the call passes every payment guard.
    const replaceStale = staleDebtKnock && out.length === 1 && !moneyBusy &&
      inputs.presses.length > 0 && inputs.presses.every(p => p === inputs.presses[0] && p.endsWith(":a"));
    if ((inputs.presses.length || resume) && !reading.length && (!out.length || replaceStale) && !inputs.headsetField &&
        world.ui.hold?.item !== "leave" && !inputs.presses.includes("watch.leave")) {
      for (const press of resume ? [resume.press] : inputs.presses) {
        if (!press.startsWith("shortcut:")) continue;
        const move = readShortcut(world, press, ctx.config.game.anteStacks);
        if (!move) continue;
        if (move.do === "push_stacks") {
          if (r.toldStacks < before) break;
          const v = world.game.view!;
          const call = v.toCallStacks, bank = v.seats.You.stacks;
          const physical = r.toldStacks || past.money.length || v.player.stacksPastTheLine;
          if (resume && (physical || move.stacks !== resume.stacks || call !== resume.call || bank !== resume.bank)) break;
          // Do not keep a key for Sal's change if it also needs money that
          // was still away at keydown, even if that piece just landed.
          if (port.keyPaymentAway?.(world, move.stacks)) break;
          if (moneyBusy) {
            if (!physical && port.onlyDealerChangeMoving?.(world) && inputs.presses.every(p => p === press)) {
              r.afterChange = resume ?? { press, stacks: move.stacks, call, bank };
            } else if (!resume && press.endsWith(":a") && inputs.presses.every(p => p === press)) {
              // A parked hand can still own the cash. Never manufacture a
              // move_refused: that would also cue the men and the table.
              const held = world.things.list.some(t => t.owner === "You" &&
                (t.kind === "stack" || t.kind === "roll") && (t.heldBy === "left" || t.heldBy === "right"));
              r.blockedPayment = held ? "held" : "moving";
            }
            break;
          }
          if (resume) r.shortcutPaymentTick = tick;
          if (!waiting && !physical && !replaceStale && inputs.presses.length === 1 && !world.hands.autoplay)
            notePaymentKey(world, move, press, ctx.config.game.stackValue);
        }
        if (move.do === "stake_keys" && port.keyStakeAway?.(world)) break;
        if (move.do === "show") {
          r.showGiven = true;
          r.shortcutShowTick = tick;
        }
        if (move.do === "cards_past_line" && world.game.pending?.what === "turn") r.shortcutFoldTick = tick;
        if (replaceStale && move.do === "push_stacks") out.pop();
        out.push(move);
        break;
      }
    }

    world.hands.moves = out;
    world.hands.reading = reading;
  },
};
};
