// THE POT PUSH TO ITS LET GO BEFORE HE TAKES THE KEYS (the lead's B10021 and B10035, Dec 17, 2026: "physical hand
// lets go before another action starts"; "Retain clip to release using its variant's actual let-go step, not
// absolute ticks").
//
// The pot is pushed and the keys are lost on one tick where the player's keys were in it. His puppet runs the two
// orders one after the other in the seconds of the last ("take the keys", 72 ticks), so "push the pot" (136) was
// given 44 ticks: MEASURED on a545ef52b4, seed 7, the pot's stacks touched on +44 and let go on +68 rode his
// hands through all of "take the keys" (+44 to +68).
//
// Read here, from the same keys of the body's record the hand steps' giver reads (./handsteps.ts, section 3): the
// puppet step of the performance's first held pose named `_go`, by the variant drawn. A let go is inclusive: his
// hands are free on the step after it. Nothing of a drawn body is read: the same with and without one.
import recordData from "./record.seated.film.json";
import { playedFor } from "./played";

export const POT_PUSH = "push the pot";
export const KEYS_TAKE = "take the keys";

interface Keys { name: string; steps: number; held: readonly number[]; heldNames: readonly string[] }
const PERFS = ((recordData as unknown as { actions?: { performances?: Keys[] } }).actions?.performances ?? []).filter((p) => p && typeof p.name === "string");
const NAMES: ReadonlySet<string> = new Set(PERFS.map((p) => p.name));
const BY: ReadonlyMap<string, Keys> = new Map(PERFS.map((p) => [p.name, p]));

/** The puppet steps from the start of "push the pot" drawn as `variant` to the first step his hands are off the pot; null where the record names no let go for it. */
export const potPushFreeSteps = (variant: number): number | null => {
  const name = playedFor(POT_PUSH, variant, NAMES).name;
  const keys = name ? BY.get(name) : undefined;
  if (!keys || !Array.isArray(keys.held) || !Array.isArray(keys.heldNames)) return null;
  const at = keys.heldNames.findIndex((pose) => pose.endsWith("_go"));
  const step = at >= 0 ? keys.held[at] : undefined;
  if (step === undefined || !Number.isFinite(step) || step < 0) return null;
  return Math.min(Math.max(1, Math.trunc(keys.steps)), Math.trunc(step) + 1);
};
