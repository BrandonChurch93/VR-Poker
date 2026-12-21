import type { Inputs, Vec3, World } from "../core/world";
import type { GameEvent } from "../game/events";
import { cardIdOf, handOf } from "../scenes/table/cards";
import { isPastLineOf } from "../scenes/table/money";
import type { Sounding } from "./log";

// The game already shows the replacements. Until the table's next step the
// old five are still present, so the difference must be exactly the offer
// the reader just committed. Keep the seat for keys and uncertain batches.
export function placeDrawSlide(w: Readonly<World>, inputs: Inputs, e: GameEvent, sound: Sounding): Sounding {
  if (e.kind !== "cards_swapped" || e.seat !== "You" || e.tick !== w.tick || e.count < 1 || e.count > 3 ||
      sound.id !== "cards.slide" || sound.source !== "seat:You" || sound.at !== undefined) return sound;
  const reader = w.hands?.more?.reader, view = w.game.view;
  if (!reader || w.hands.autoplay || !view || view.handNumber !== e.hand || !w.things?.list ||
      !inputs?.presses || inputs.presses.some(p => p.startsWith("shortcut:") || p.startsWith("move:"))) return sound;
  const move = w.hands.moves?.length === 1 ? w.hands.moves[0] : undefined;
  if (move?.do !== "cards_past_line" || move.cards.length !== e.count || reader.toldCards?.length !== e.count ||
      reader.seenCards !== [...reader.toldCards].sort().join(",") || reader.refusedCards) return sound;

  const before = handOf(w.things, "You"), after = new Set(view.seats.You.cards.map(cardIdOf));
  if (before.length !== 5 || after.size !== 5 || new Set(before.map(c => c.id)).size !== 5 ||
      before.some((c, i) => c.data.slot !== i)) return sound;
  const given = before.filter(c => !after.has(c.id));
  if (given.length !== e.count) return sound;
  const at: Vec3 = [0, 0, 0];
  for (const [i, c] of given.entries()) {
    if (c.id !== reader.toldCards[i] || c.data.slot !== move.cards[i] || c.owner !== "You" ||
        c.data.spot !== "loose" || c.where !== "table" || c.heldBy !== null || c.data.path || !c.asleep ||
        c.p?.length !== 3 || !c.p.every(Number.isFinite) || !isPastLineOf("You", [c.p[0], c.p[2]])) return sound;
    for (let axis = 0; axis < 3; axis++) at[axis] += c.p[axis];
  }
  for (let axis = 0; axis < 3; axis++) at[axis] /= given.length;
  return { ...sound, at };
}
