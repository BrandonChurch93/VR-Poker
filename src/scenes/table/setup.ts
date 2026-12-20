// SETTING THE TABLE: every loose thing made at its measured place (layout.ts), the deck squared at T's item
// 11, each seat's money in front of it. Two states are set by rule, with no flight: the start of a night,
// and the table as picture T shows it (cards dealt, three discards, the antes in the pot) for the framing checks.
import type { Thing, ThingsSlice } from "../../core/world";
import type { SeatName } from "../../game/events";
import { config } from "../../core/config";
import { PLACES, ROWS, SEAT_NAMES, placeOf, rowPlace } from "./layout";
import { qLying } from "./kinds";
import { layAt, makeThing, settlePiles } from "./things";
import { deckCards, holdPoseOf, makeDeck, pickUpRow } from "./cards";
import { makeMoney, moneyOf, potPlace } from "./money";

const game = config.game;

/** How full the glasses and the bottle start: stand-in numbers until the script says who has drunk what. */
export const START_FILL = { glass: 0.5, whiskey_bottle: 0.4 } as const;

/** Places whose things are made by their own rule (the deck, the money) or that hold nothing at the start. */
const BY_RULE = new Set(["cards.You", "deck", "discards", "pot", ...SEAT_NAMES.map((s) => `money.${s}`)]);

/** The numbers a night's money is set by (config key game): the night's own on a real night, the module's otherwise. */
export type StartNumbers = Pick<typeof game, "startStacks" | "startRolls">;

/**
 * What a seat has in front of it at the start. The player: the rolls and loose stacks the night's numbers name,
 * worth what the game gives him (game/numbers.ts). A man: the SHIPPED split, the module's startStacks and
 * startRolls (15 stacks and 1 roll), whatever the night's numbers say: the config names no split for a man, and
 * no rule for one is made here (the lead's B9750: "If men's split isn't configured, preserve the shipped split
 * until we inspect the rule"). It is worth the shipped menStartMoney; a night that changes menStartMoney is not
 * followed on the felt.
 */
export const startMoneyOf = (seat: SeatName, n: StartNumbers = game): { stacks: number; rolls: number } =>
  seat === "You" ? { stacks: n.startStacks, rolls: n.startRolls } : { stacks: game.startStacks, rolls: game.startRolls };

/**
 * The start of a night: every thing of T's key at its place, the 52 cards in the deck, the money in front of each
 * seat. `numbers`: the night's own config on a real night (index.ts init, ctx.config.game), so the felt holds
 * what the game counts; a caller that names none (setPictureT, the tools, warm.ts) has the module's, as before.
 */
export const setTable = (things: ThingsSlice, numbers: StartNumbers = game): void => {
  for (const place of PLACES) {
    if (place.madeBy !== "table" || BY_RULE.has(place.id)) continue;
    place.parts.forEach((part, n) => {
      const id = place.parts.length === 1 ? place.id : `${place.id}.${n}`;
      const data: Thing["data"] = { place: place.id, homeX: part.at[0], homeZ: part.at[1], homeYaw: part.yaw };
      if (part.kind === "glass") data.fill = START_FILL.glass;
      if (part.kind === "whiskey_bottle") data.fill = START_FILL.whiskey_bottle;
      const t = makeThing(things, part.kind, [part.at[0], 0, part.at[1]], { id, owner: place.seat, data });
      layAt(things, t, part.at[0], part.at[1], qLying(part.yaw));
    });
  }
  makeDeck(things);
  for (const seat of SEAT_NAMES) {
    const start = startMoneyOf(seat, numbers);
    makeMoney(things, seat, start.stacks, start.rolls);
  }
  settlePiles(things);
};

/** The hand the player walks in on (kit/02:181). Leave seat empty: these backs aren't a dealt hand. */
export const setArrival = (things: ThingsSlice): void => {
  const deck = deckCards(things);
  for (const seat of SEAT_NAMES) {
    if (seat === "You") continue;
    for (let slot = 0; slot < 5; slot++) {
      const t = deck.pop()!;
      const [x, z] = rowPlace(seat, slot);
      t.data.spot = "arrival";
      // Leave Sal's right fist room to knock at x = -60 mm. His opening five lie close on his left.
      const atX = seat === "Sal" ? 0.054 - slot * 0.008 : x;
      layAt(things, t, atX, z, qLying(ROWS[seat].yaw, false));
    }
  }
};

/**
 * The table as picture T shows it: five cards in the player's row, the men with theirs in hand, three
 * discards past the line, the antes in the pot. Set by rule from the start of a night (the top cards of the
 * unshuffled deck: which cards they are does not matter to a layout).
 */
export const setPictureT = (things: ThingsSlice): void => {
  setTable(things);
  const top = () => deckCards(things).pop()!;
  for (let slot = 0; slot < 5; slot++) {
    for (const seat of SEAT_NAMES) {
      const t = top();
      const at = rowPlace(seat, slot);
      t.data.spot = "row";
      t.data.seat = seat;
      t.data.slot = slot;
      t.owner = seat;
      layAt(things, t, at[0], at[1], qLying(ROWS[seat].yaw, false));
    }
  }
  for (const seat of SEAT_NAMES) if (seat !== "You") pickUpRow(things, seat, holdPoseOf(seat));
  placeOf("discards").parts.forEach((part, n) => {
    const t = top();
    t.data.spot = "discards";
    t.data.slot = n;
    layAt(things, t, part.at[0], part.at[1], qLying(part.yaw, false));
  });
  let n = 0;
  for (const seat of SEAT_NAMES as readonly SeatName[]) {
    const stacks = moneyOf(things, seat).filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1)).slice(0, game.anteStacks);
    for (const t of stacks) {
      const place = potPlace(n++);
      t.data.spot = "pot";
      t.data.pile = -1;
      t.owner = null;
      layAt(things, t, place.at[0], place.at[1], qLying(place.yaw));
    }
  }
  settlePiles(things);
};
