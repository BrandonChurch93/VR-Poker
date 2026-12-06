// The one line of the Phase 2 page that says where the game stands. Its words, and every other word of the
// note under the picture, live in src/copy.ts (kit/05-ARCHITECTURE.md: every word the page shows lives
// there), under `copy.seated`. This file only joins them from the world.
import { copy } from "../copy";
import type { World } from "../core/world";
import { indexOf } from "../game/cards";
import type { Card } from "../game/events";

const words = copy.seated;
const money = (stacks: number, stackValue: number) => `$${stacks * stackValue}`;

/**
 * True from the tick the game names the player's cards until the last of them has come to rest in his row
 * (ruling B163, Dec 2, 2026): they are still in the deck, or still on a dealt card's way. Read from the
 * table's things; with no card things in the world (a world without the table) it is never true.
 */
export const cardsStillDealt = (world: World): boolean => {
  const view = world.game.view;
  if (!view || view.stage !== "before_draw") return false;
  return (view.seats.You.cards as readonly Card[]).some((card) => {
    const t = world.things.list.find((x) => x.kind === "card" && x.data.index === indexOf(card));
    // A dealt card turns in the air (`turns` is not 0); a card that slides home after a look does not.
    return t !== undefined && (t.data.spot === "deck" || (t.data.path === true && Number(t.data.turns) !== 0));
  });
};

/**
 * One line that says where the game stands, for the note under the picture while the table is stand-ins.
 * Until the player's last dealt card lies still the line reads as the deal and names no card (B163).
 */
export const tableLine = (world: World, stackValue: number, marked: readonly number[] = []): string => {
  const view = world.game.view;
  if (!view) return "";
  const you = view.seats.You;
  const dealing = cardsStillDealt(world);
  const stage: typeof view.stage = dealing ? "deal" : view.stage;
  const cards = dealing ? "" : you.cards.map((card, i) => `${marked.includes(i) ? "[" : ""}${card.rank > 10 ? words.faceCards[card.rank - 11] : card.rank}${card.suit}${marked.includes(i) ? "]" : ""}`).join(" ");
  const waits = world.game.pending ? `${world.game.pending.actor}: ${world.game.pending.what.replace(/_/g, " ")}` : "";
  // A caption's text carries its row breaks (src/ui/system.ts); the page's line is one row, so they are read as spaces.
  const said = world.ui.captions.map((cap) => `${cap.speaker}: ${cap.text.replace(/\n/g, " ")}`).join("  ");
  return [words.hand(view.handNumber, stage.replace(/_/g, " ")), words.pot(money(view.potStacks, stackValue)), words.you(money(you.stacks, stackValue)), cards, waits, said].filter(Boolean).join(" | ");
};

/**
 * The first line of the note under the picture: what is drawn, from the page's own state (the manager's call
 * M53, Dec 2, 2026; B208). It is never written by hand for a join.
 * - no stand-in is drawn: no note (null);
 * - nothing built is drawn: the sentence of the page as it was;
 * - something built is drawn beside stand-ins: the manager's sentence, with the built units by their plain
 *   names in the kit's order, two joined by "and", more by commas and "and", and "are" for "is".
 * `built` holds unit names (keys of config.units); a name that is no unit is not named. `standIns` is how many
 * stand-in parts the scene has flagged (info().standIns).
 */
export const buildNote = (built: readonly string[], standIns: number): string | null => {
  if (standIns <= 0) return null;
  const named = words.units.filter(([unit]) => built.includes(unit));
  const names = named.map(([, name]) => name);
  if (!names.length) return words.gameNote;
  const joined = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} ${words.and} ${names[names.length - 1]}`;
  // "are" for more than one name, and for one name that is plural by itself (M53's plural).
  const more = names.length > 1 || words.plural.includes(named[0][0]);
  return words.builtNote(joined[0].toUpperCase() + joined.slice(1), more);
};
