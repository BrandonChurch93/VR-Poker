// The words the Phase 2 page shows. They belong in src/copy.ts (kit/05-ARCHITECTURE.md: every word the
// page shows lives there); that file is the lead's, so they wait here until the lead moves them.
import type { World } from "../core/world";

export const pageWords = {
  gameNote: "VR Poker: Phase 2. The whole game on plain stand-in shapes.",
  keys: "Mouse hands: move the mouse to aim a hand, press on a thing to take it, let go to put it down; the keys are under How to play. For now, beside the hands: A ante or call, B bet or raise, 1 to 5 mark cards, D draw, S show, Y stake the keys.",
  noSession: "The headset session did not start; the game plays on the page.",
  autopilot: "A made-up player is playing.",
  stub: (mode: string) => `mode=${mode} is not built yet (it comes in a later phase). Showing the game instead.`,
  over: "The night is over.",
};

const money = (stacks: number, stackValue: number) => `$${stacks * stackValue}`;

/** One line that says where the game stands, for the note under the picture while the table is stand-ins. */
export const tableLine = (world: World, stackValue: number, marked: readonly number[] = []): string => {
  const view = world.game.view;
  if (!view) return "";
  const you = view.seats.You;
  const cards = you.cards.map((card, i) => `${marked.includes(i) ? "[" : ""}${card.rank > 10 ? "JQKA"[card.rank - 11] : card.rank}${card.suit}${marked.includes(i) ? "]" : ""}`).join(" ");
  const waits = world.game.pending ? `${world.game.pending.actor}: ${world.game.pending.what.replace(/_/g, " ")}` : "";
  const said = world.ui.captions.map((cap) => `${cap.speaker}: ${cap.text}`).join("  ");
  return [`Hand ${view.handNumber}, ${view.stage.replace(/_/g, " ")}`, `pot ${money(view.potStacks, stackValue)}`, `you ${money(you.stacks, stackValue)}`, cards, waits, said].filter(Boolean).join(" | ");
};
