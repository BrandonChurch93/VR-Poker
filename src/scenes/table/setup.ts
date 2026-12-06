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

/** The start of a night: every thing of T's key at its place, the 52 cards in the deck, the money in front of each seat. */
export const setTable = (things: ThingsSlice): void => {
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
  for (const seat of SEAT_NAMES) makeMoney(things, seat, game.startStacks, game.startRolls);
  settlePiles(things);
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
