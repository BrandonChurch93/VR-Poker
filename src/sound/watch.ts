// THE WATCH'S BUTTON (the sound builder, Dec 15, 2026; the finishing order's rule k).
//
// The list: watch.button, "the watch on the player's wrist", "the help button on the wrist is pressed": "one
// tiny, light, high tick, barely there". The hands say the press on the tick it is read, by name, in
// `world.hands.presses` (src/hands/system.ts, stepWatch: "watch.help", once a tap, debounced there; a
// source may give the same name, src/core/world.ts, Inputs.presses); the words open and close the help on
// that same name (src/ui/system.ts, PRESS_HELP; tests/sound.watch.test.ts holds the two names to one). The
// hands step before the sound, so the press is read on its own tick. The sound is written at the left wrist,
// where the watch is; plain force. The help's two held items ("watch.leave", "watch.setSeat") are not the
// button and are silent here.
//
// MEASURED in Node (tests/sound.watch.test.ts). How it sounds, and a headset: UNKNOWN.
import type { Ctx, SoundEvent, World } from "../core/world";
import { sounding } from "./log";

/** The name the hands give the press of the watch's own button. */
export const WATCH_PRESS = "watch.help";

/** Called once a tick by the sound system, after the hands have stepped. Returns the row it wrote, or null. */
export const stepWatch = (world: World, ctx: Ctx): SoundEvent | null => {
  const presses = world.hands?.presses;
  if (!Array.isArray(presses) || !presses.includes(WATCH_PRESS)) return null;
  const p = world.hands.left?.wrist?.p;
  if (!p || !p.every(Number.isFinite)) return sounding(world, ctx, { id: "watch.button", source: "seat:You" }) ?? null;
  return sounding(world, ctx, { id: "watch.button", at: [p[0], p[1], p[2]] }) ?? null;
};
