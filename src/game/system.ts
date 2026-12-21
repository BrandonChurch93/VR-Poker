// The game as a system of the engine (src/core/CONTRACT.md, sections A, C and D). It is the night of
// src/game/night.ts stepped one tick at a time with the world, with nobody playing for the player: his
// moves are the PlayerInputs the move reader put on world.hands.moves this tick. The talk joins as the
// night's hook, exactly as on paper, so a night in the engine is the night on paper, happening for happening.
import { ROWS_WHOLE_MEN, type Ctx, type System, type World } from "../core/world";
import { confirmsOffer } from "../hands/shortcuts";
import type { Card, ManName, NightHook, NightHookObject, SeatName } from "./events";
import { DEALER_HANDS_WAIT_MOST_TICKS, dealerHandsHeld, dealerHandsWaitForTest, needsDealerHands, type DealerHandsWaits } from "./dealerhands";
import { createNight, type Night } from "./night";
import { gameNumbers, type GameNumbers } from "./numbers";

export interface GameSetup {
  /** The talk (or anything else) that hears each happening, asked for when the night is made. */
  hook?: (world: World, ctx: Ctx) => NightHook | null;
  /** For presets and the `cards` of the address only: the deck of a hand in place of a shuffled one. */
  stackedDeck?: (handNumber: number, deal: number) => Card[] | null;
  /** For presets only: the game's numbers changed (the keys hand sits the player down nearly broke). */
  numbers?: (n: GameNumbers) => GameNumbers;
}

/**
 * What the gate of the rows held (config.game.orderedRowsWhole): the ticks a step that was due waited only
 * because a built row was still playing. `rows`: by the row that held it, "<man>|<action>|<variant>|<the tick
 * it began>". `bySeat`: by the seat whose step waited. Empty while the key is false.
 */
export interface GateWaits {
  rows: Record<string, number>;
  bySeat: Partial<Record<SeatName, number>>;
}

export const gameSystem = (setup: GameSetup = {}): System & { night(): Night | null; gateWaits(): GateWaits; dealerHandsWaits(): DealerHandsWaits } => {
  let night: Night | null = null;
  let rowsWhole = false;
  let gate: GateWaits = { rows: {}, bySeat: {} };
  // The wait for the dealer's hands (./dealerhands.ts): what it held, and the step it holds now.
  let handsWaits: DealerHandsWaits = { take: 0, serve: 0, swap: 0, clear: 0, bySeat: {}, longest: 0, let: 0 };
  let handsStep = -1;
  let handsTicks = 0;
  let seenStep = -1;
  // The reader's toldStacks rises only on a physical commit and falls
  // only after the player's money settles. Named pushes never change it.
  let toldStacks = 0;
  let physicalShort = 0;
  // How many of the night's happenings the world has been shown.
  let shown = 0;
  const show = (world: World) => {
    const n = night!;
    world.game.happenings = n.events.slice(shown);
    world.game.happeningsBefore = shown;
    shown = n.events.length;
    world.game.nextStepTick = n.nextStepTick;
    world.game.nextNudgeTick = n.nextNudgeTick;
    // The view is made again only when something happened or the wait changed: on a quiet tick it is the same table.
    if (world.game.happenings.length > 0 || n.stepNumber !== seenStep || world.game.view === null) {
      seenStep = n.stepNumber;
      world.game.view = n.game.view();
      world.game.pending = n.pending();
      world.game.waitingSince = n.waitingSince;
      world.game.stepNumber = n.stepNumber;
    }
  };
  return {
    name: "game",
    slot: "game",
    night: () => night,
    gateWaits: () => gate,
    dealerHandsWaits: () => handsWaits,
    init(world, ctx) {
      const base = gameNumbers(ctx.config);
      const hook = setup.hook?.(world, ctx) ?? null;
      const told: NightHookObject | null = !hook ? null : typeof hook === "function" ? { tell: hook } : hook;
      rowsWhole = ctx.config.game.orderedRowsWhole === true;
      gate = { rows: {}, bySeat: {} };
      handsWaits = { take: 0, serve: 0, swap: 0, clear: 0, bySeat: {}, longest: 0, let: 0 };
      handsStep = -1;
      handsTicks = 0;
      const dealer = ctx.config.game.dealer as ManName;
      // One tick a step that was due waited at the gate of the rows, counted by the row that held it.
      const waitedAt = (seat: SeatName, holder: ManName) => {
        const his = world.men[holder];
        const key = `${holder}|${his.action}|${his.variant}|${his.actionSince}`;
        gate.rows[key] = (gate.rows[key] ?? 0) + 1;
        gate.bySeat[seat] = (gate.bySeat[seat] ?? 0) + 1;
      };
      night = createNight({
        seed: world.seed,
        random: ctx.random,
        numbers: setup.numbers ? setup.numbers(base) : base,
        nightNumber: world.talk.memory.nightsPlayed + 1,
        lastNightBust: world.talk.memory.lastNightBust,
        stackedDeck: setup.stackedDeck,
        player: null,
        forReader: false,
        hook: {
              tell: (e, v) => told?.tell(e, v),
              step: told?.step ? (t, v) => told.step!(t, v) : undefined,
              // A man does not move while he is saying a line (the talk), nor in the middle of an action of his body (the men).
              mayMove: (seat: SeatName, tick, v) => {
                const man = seat === "You" ? null : world.men[seat];
                if (man && man.busyUntil !== null && tick < man.busyUntil) {
                  // Count only extra ticks after the full scheduled payout has elapsed. A wait for a
                  // player, a spoken line, an order or any other dealer action is not a payout hold.
                  if (seat === dealer && night?.pending()?.what === "end_hand" &&
                    (man.action === "push the pot" || man.action === "pull in the pot")) told?.payoutHeld?.(tick);
                  if (rowsWhole && tick >= (man.engineUntil ?? 0)) waitedAt(seat, seat as ManName);
                  return false;
                }
                // THE GATE OF THE ROWS (config.game.orderedRowsWhole; the lead's rulings of Dec 2, 2026, 3:38 and
                // 4:00 PM MT, the manager's M78): a man's step also waits while a man whose rows gate (Sal today)
                // is inside an action the game ordered, so that no order of that step waits in his queue and
                // nothing on the table moves before the hands that move it. The player's step is never held.
                if (rowsWhole && man) {
                  for (const m of ROWS_WHOLE_MEN) {
                    const his = world.men[m];
                    if (m !== seat && his.busyUntil !== null && tick < his.busyUntil) {
                      waitedAt(seat, m);
                      return false;
                    }
                  }
                }
                // THE DEALER'S HANDS (./dealerhands.ts; the lead's B9287 and B9290 (b)): a step done with his hands
                // (any step of his, a man's exchange in the draw) waits while they are in his take of money owed
                // or sliding or clearing a purchase, at most DEALER_HANDS_WAIT_MOST_TICKS at one step. The
                // player's step is never asked about here; a man's ante, bet, call and fold do not wait.
                const at = night;
                const what = at?.pending()?.what ?? null;
                if (at && dealerHandsWaitForTest.enabled && seat !== "You" && needsDealerHands(seat, what, dealer)) {
                  if (handsStep !== at.stepNumber) {
                    handsStep = at.stepNumber;
                    handsTicks = 0;
                  }
                  const held = dealerHandsHeld(world, dealer, tick);
                  if (held && handsTicks < DEALER_HANDS_WAIT_MOST_TICKS) {
                    handsTicks++;
                    handsWaits[held.by]++;
                    handsWaits.bySeat[seat] = (handsWaits.bySeat[seat] ?? 0) + 1;
                    if (handsTicks > handsWaits.longest) handsWaits.longest = handsTicks;
                    return false;
                  }
                  if (held && handsTicks === DEALER_HANDS_WAIT_MOST_TICKS) {
                    handsTicks++;
                    handsWaits.let++;
                  }
                }
                return told?.mayMove ? told.mayMove(seat, tick, v) : true;
              },
            },
      });
      seenStep = -1;
      toldStacks = 0;
      physicalShort = 0;
      // What happened as the night sat down (the night and the first wait) is shown with tick 0's happenings,
      // so that every system after the game sees it in a step.
      shown = 0;
      world.game.started = true;
      world.game.happenings = [];
      world.game.happeningsBefore = 0;
      world.game.view = night.game.view();
      world.game.pending = night.pending();
      world.game.waitingSince = night.waitingSince;
      world.game.nextStepTick = night.nextStepTick;
      world.game.nextNudgeTick = night.nextNudgeTick;
      world.game.stepNumber = night.stepNumber;
      seenStep = night.stepNumber;
    },
    step(world, frame) {
      if (!night) return;
      if (!night.over) {
        // On seed 5 after the draw, one stack short, picked up and
        // re-offered, used to pay a two-stack call from the player's pile.
        // Only the physical part of this prompt's unpaid offer can fall.
        const prompt = night.stepNumber;
        if (prompt !== seenStep) physicalShort = 0;
        const now = world.hands.more.reader.toldStacks;
        const added = now - toldStacks;
        toldStacks = now;
        if (physicalShort > now && night.game.withdrawShortOffer(physicalShort - now)) {
          physicalShort = now;
          seenStep = -1; // refresh even on a quiet tick, before the next input is read
        }
        // A shortcut may arrive while a formerly offered stack is back
        // in hand. Keep its credit pending, but do not spend it twice.
        const settled = now - (world.hands.more.reader.unsettledStacks ?? 0);
        const move = world.hands.moves[0];
        const confirm = physicalShort > 0 && physicalShort === now && now === settled && added === 0 &&
          world.hands.moves.length === 1 && move?.do === "push_stacks" && move.stacks === 0 &&
          confirmsOffer(world, move, frame.presses) ? move : null;
        night.game.shortInMotion(Math.max(0, physicalShort - settled), confirm);
        // B1379 (1): what the shop wrote that it holds on the tick before is told to the game before its step, so
        // that a night that ends in this step (a leave among the moves, or any other end) gives it back itself.
        const held = Array.isArray(world.shop.held) ? world.shop.held : [];
        night.game.shopHolds(held.reduce((sum, h) => sum + (Number.isInteger(h?.stacks) && h.stacks > 0 ? h.stacks : 0), 0));
        const spends = world.shop.spends.map((s) => ({
          do: "spend" as const,
          stacks: s.stacks,
          to: s.to,
          what: s.what,
          // Let the game reject invalid counts rather than silently paying in loose stacks.
          ...(s.rolls !== undefined ? { rolls: s.rolls } : {}),
        }));
        const inputs = spends.length > 0 ? [...world.hands.moves, ...spends] : world.hands.moves;
        // B10269 (trial): the night is told what the reader holds and has not committed, for the ante's nudge alone.
        night.step(inputs, world.hands.reading);
        if (night.over || night.stepNumber !== prompt) physicalShort = 0;
        else if (added > 0 && world.hands.moves.some(m => m.do === "push_stacks" && m.stacks === added) &&
          night.events.slice(shown).some(e => e.kind === "move_refused" && e.tried === "push_stacks" && e.reason === "too_few")) {
          physicalShort += added;
        }
      }
      show(world);
      world.game.over = night.over;
    },
  };
};
