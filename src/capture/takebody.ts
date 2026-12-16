// THE BODY GOES WITH THE HEAD IN A TAKE (the lead's B8393 and B8395, Dec 16, 2026).
// At the page by mouse the player leans with E: his head goes, and on every tick it is off its place over the seat
// the mouse's source sets BODY.withHead (src/hands/sources/mouse.ts), on which the drawn shoulders go with the head
// (src/hands/built.ts, headLean; src/hands/sleeve.ts). A take's page runs no hand source: every frame is read from
// the take, and nothing set the flag, so a recorded head that leaned left its shoulders, and with them the sleeves,
// over the seat. Here the page that draws a take sets the same flag by the same rule from the take's own head, on
// every world it reads: no query, for every capture. A take whose head never leaves the seat draws as before.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import { BODY } from "../hands/reach";

/** How far the head of a world stands from its place over the seat, metres; 0 where the world holds no head. */
export const headOffSeatM = (world: Readonly<World>, c: ShowcaseConfig = defaultConfig): number => {
  const p = world.hands?.head?.p;
  if (!p || p.length !== 3 || !p.every(Number.isFinite)) return 0;
  return Math.hypot(p[0], p[1] - c.seat.eyeHeightM, p[2] - (c.seat.tableDiameterM / 2 + 0.3));
};

/** For a world read from a take: the body's flag as the mouse's source sets it, on while the head is off its place. Gives back what it set. */
export const bodyWithTakeHead = (world: Readonly<World>, c: ShowcaseConfig = defaultConfig): boolean => (BODY.withHead = headOffSeatM(world, c) > 0);

/** When the page stops reading a take: the flag is whatever source runs next's to set. */
export const bodyLeftTake = (): void => {
  BODY.withHead = false;
};
