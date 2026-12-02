// The one line of the Phase 2 page that says where the game stands. Its words, and every other word of the
// note under the picture, live in src/copy.ts (kit/05-ARCHITECTURE.md: every word the page shows lives
// there), under `copy.seated`. This file only joins them from the world.
import { copy } from "../copy";
import type { World } from "../core/world";

const words = copy.seated;
const money = (stacks: number, stackValue: number) => `$${stacks * stackValue}`;

/** One line that says where the game stands, for the note under the picture while the table is stand-ins. */
export const tableLine = (world: World, stackValue: number, marked: readonly number[] = []): string => {
  const view = world.game.view;
  if (!view) return "";
  const you = view.seats.You;
  const cards = you.cards.map((card, i) => `${marked.includes(i) ? "[" : ""}${card.rank > 10 ? words.faceCards[card.rank - 11] : card.rank}${card.suit}${marked.includes(i) ? "]" : ""}`).join(" ");
  const waits = world.game.pending ? `${world.game.pending.actor}: ${world.game.pending.what.replace(/_/g, " ")}` : "";
  const said = world.ui.captions.map((cap) => `${cap.speaker}: ${cap.text}`).join("  ");
  return [words.hand(view.handNumber, view.stage.replace(/_/g, " ")), words.pot(money(view.potStacks, stackValue)), words.you(money(you.stacks, stackValue)), cards, waits, said].filter(Boolean).join(" | ");
};
