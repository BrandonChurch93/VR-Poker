// Same deals through the full engine and the real-table mouse driver. The opening
// loss leaves exactly the ring, and the two ace-high straights force a redeal.
import { config } from "../../src/core/config";
import { freshDeck } from "../../src/game/cards";
import type { Card } from "../../src/game/events";

const RANKS: Record<string, Card["rank"]> = {
  "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8,
  "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14,
};

const parseCards = (text: string): Card[] =>
  text.trim().split(/\s+/).map((token) => ({
    rank: RANKS[token[0]],
    suit: token[1].toLowerCase() as Card["suit"],
  }));

const fullDeck = (prefix: Card[]): Card[] => {
  const used = new Set(prefix.map((c) => `${c.rank}${c.suit}`));
  const rest = freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`));
  return [...prefix, ...rest];
};

const dealDeck = (hands: Record<"Donnie" | "You" | "Vince" | "Sal", string>): Card[] => {
  const bySeat = {
    Donnie: parseCards(hands.Donnie),
    You: parseCards(hands.You),
    Vince: parseCards(hands.Vince),
    Sal: parseCards(hands.Sal),
  };
  const out: Card[] = [];
  for (let i = 0; i < 5; i++) {
    for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) {
      out.push(bySeat[seat][i]);
    }
  }
  return fullDeck(out);
};

export const LOSE_H1 = dealDeck({
  Donnie: "AS KS QS JS TS",
  You: "2C 4D 6H 8S 9C",
  Vince: "3C 5D 7H 9S TC",
  Sal: "2D 4H 6S 8C TD",
});

export const TIE_KEYS = dealDeck({
  Donnie: "AS KD QC JH TD",
  You: "AH KC QD JS TC",
  Vince: "2C 4D 6H 8S 9C",
  Sal: "2D 4H 6S 8C 9D",
});

export const WIN_KEYS = dealDeck({
  Donnie: "2C 4D 6H 8S 9C",
  You: "AS KS QS JS TS",
  Vince: "3C 5D 7H 9S TC",
  Sal: "2D 4H 6S 8C TD",
});

export const shortBrokeConfig = () => {
  const cfg = structuredClone(config);
  cfg.game.startMoney = 10;
  cfg.game.startRolls = 0;
  cfg.game.startStacks = 1;
  return cfg;
};
