import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import {
  cardOfThing, dealCard, layFanDown, makeDeck, pathEnd, pickUpRow, squareDeck, stepPaths,
} from "../src/scenes/table/cards";
import { watchRedeal } from "./helpers/keys-redeal";

// Exercise the per-tick observer with a real table path and its matching event.
// The two full nights exercise check(), including the acted sweep and stake.
function firstCard() {
  const w = emptyWorld(config, 96);
  const { things } = w;
  const observer = watchRedeal("laid");
  makeDeck(things);
  const cards = things.list;
  const deck = cards.map(cardOfThing);
  for (const [i, card] of cards.slice(0, 26).entries()) {
    card.data.spot = i < 5 ? "row" : "discards";
    if (i < 5) card.data.seat = "You";
  }
  const observe = () => {
    observer.tick(w);
    w.game.happenings = [];
    things.happened = [];
    w.tick++;
  };
  w.game.happenings = [{ kind: "keys_staked", hand: 2, tick: w.tick }];
  observe();
  w.game.happenings = [{ kind: "keys_hand_tied", hand: 2, tick: w.tick }];
  observe();
  squareDeck(things, deck);
  observe();
  w.game.happenings = [{ kind: "shuffle_started", hand: 2, tick: w.tick }];
  observe();
  w.game.happenings = [{ kind: "deal_done", seatsDealt: ["You", "Vince", "Sal", "Donnie"], hand: 2, tick: w.tick }];
  observe();
  const card = dealCard(things, deck[0], "Sal", 0, w.tick, clockNumbers(), 0, undefined, false,
    { kind: "deal", seat: "Sal", nth: 0, of: 20 });
  const event = things.happened[0];
  expect(event).toMatchObject({ what: "dealt", id: card.id, seat: "Sal", slot: 0, draw: false });
  return { w, card, event, observe };
}

function putBackFan() {
  const f = firstCard();
  const { w, card, observe } = f;
  observe();
  w.tick = pathEnd(card) + 1;
  stepPaths(w.things, w.tick);
  observe();
  expect(pickUpRow(w.things, "Sal")).toContain(card);
  observe();
  expect(layFanDown(w.things, "Sal", false)).toContain(card);
  expect(card.data).toMatchObject({ spot: "row", mvKind: "deal", seat: "Sal", slot: 0, path: false });
  return f;
}

describe("physical cards after a keys tie", () => {
  it("does not count a settled fan returning to its own row as another deal", () => {
    const { observe } = putBackFan();
    expect(observe).not.toThrow();
  });

  it("rejects a new row with a path but no dealt event", () => {
    const { w, observe } = firstCard();
    w.things.happened = [];
    expect(observe).toThrow(/Missing or wrong redeal event/);
  });

  it("rejects a second copy of the same event", () => {
    const { w, event, observe } = firstCard();
    w.things.happened.push({ ...event });
    expect(observe).toThrow(/Unmatched or duplicate deal/);
  });

  it.each([{ seat: "Vince" }, { slot: 1 }, { draw: true }, { id: "card.51" }])(
    "rejects a dealt event with the wrong recipient or identity: %o", change => {
      const { event, observe } = firstCard();
      Object.assign(event, change);
      expect(observe).toThrow(/Missing or wrong redeal event/);
    },
  );

  it("rejects a deal with no physical path from the deck", () => {
    const { card, observe } = firstCard();
    card.data.path = false;
    expect(observe).toThrow(/Not dealt from the deck/);
  });

  it.each([{ seat: "Vince" }, { slot: 1 }, { path: true }])(
    "rejects a fan returning to another place or starting a new flight: %o", change => {
      const { card, observe } = putBackFan();
      Object.assign(card.data, change);
      expect(observe).toThrow(/Unexpected return to a row/);
    },
  );

  it("rejects a second issue of a card even when that card returns from the fan", () => {
    const { w, event, observe } = putBackFan();
    w.things.happened.push(event);
    expect(observe).toThrow(/Unexpected return to a row/);
  });
});
