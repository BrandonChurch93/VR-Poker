// Desktop poker keys express intent, not an extra move on top of a physical one.
// Stamp them at keydown and price them when the hands reader has seen this tick.
import type { World } from "../core/world";
import type { PlayerInput } from "../game/game";

const prompt = (w: Readonly<World>): string | null => {
  const { view, over, pending, stepNumber } = w.game;
  if (!view || over || view.nightOver || w.mode !== "live" || w.ui.screen !== "seated" || w.hands.autoplay) return null;
  if (!pending) return null;
  // Sal still owes the push or the gather. The winner can turn over his
  // cards during either step; the dealer never waits for this decision.
  if (view.stage === "pot") {
    if (view.showdown?.endedBy !== "everyone_folded" || view.showdown.winners[0] !== "You" || view.player.showedAfterWin) return null;
    if (pending.what !== "push_pot" && pending.what !== "end_hand") return null;
  } else if (pending.actor !== "You") return null;
  return `shortcut:${w.seed}:${view.nightNumber}:${view.handNumber}:${stepNumber}:${pending.what}:`;
};

export const pokerKeys = () => {
  const marked: number[] = [];
  let draw: string | null = null;
  const clear = () => { draw = null; marked.length = 0; };
  const marks = (w: Readonly<World>): readonly number[] => {
    if (draw && draw !== prompt(w)) clear();
    return marked;
  };
  const press = (w: Readonly<World>, key: string): string | null => {
    marks(w);
    const id = prompt(w);
    if (!id) return null;
    const k = key.toLowerCase();
    switch (w.game.pending!.what) {
      case "ante": return k === "a" ? id + k : null;
      case "turn": return k === "x" || k === "b" || (k === "a" && w.game.view!.toCallStacks > 0) ? id + k : null;
      case "stake_keys": return k === "y" ? id + k : null;
      case "push_pot":
      case "end_hand":
      case "show": return k === "s" ? id + k : null;
      case "draw":
        if (k === "d") return id + k + marked.join("");
        if (/^[1-5]$/.test(k)) {
          draw = id;
          const place = Number(k) - 1;
          const index = marked.indexOf(place);
          if (index === -1) { marked.push(place); marked.sort(); }
          else marked.splice(index, 1);
        }
    }
    return null;
  };
  return { press, marks, clear };
};

/** The game still judges legality (including too many cards). Never queue a key for another turn. */
export const readShortcut = (w: Readonly<World>, press: string, ante: number): PlayerInput | null => {
  const id = prompt(w);
  if (!id || !press.startsWith(id)) return null;
  const action = press.slice(id.length);
  const what = w.game.pending!.what;
  if ((what === "show" || what === "push_pot" || what === "end_hand") && action === "s") return { do: "show" };
  if (what === "stake_keys" && action === "y") return { do: "stake_keys" };
  if (what === "turn" && action === "x") return { do: "cards_past_line", cards: [0, 1, 2, 3, 4] };
  if (what === "draw" && /^d[0-4]{0,5}$/.test(action)) {
    return action === "d" ? { do: "knock" } : { do: "cards_past_line", cards: [...action.slice(1)].map(Number) };
  }
  const v = w.game.view!;
  let total: number;
  if (what === "ante" && action === "a") total = ante;
  else if (what === "turn" && action === "a" && v.toCallStacks > 0) total = v.toCallStacks;
  else if (what === "turn" && action === "b") {
    // At the raise limit B still calls, as a physical oversize push would, but owes no change.
    total = v.toCallStacks + (v.toCallStacks === 0 || v.raisesLeftThisRound > 0 ? v.betStacks : 0);
  } else return null;
  if (w.hands.more.reader.unsettledStacks) return null;
  const stacks = Math.min(total, v.seats.You.stacks) - v.player.stacksPastTheLine;
  return stacks > 0 ? { do: "push_stacks", stacks } : null;
};
