// A supported false cut. The left middle finger draws the top packet toward
// Sal's right and replaces it. Its centre of mass stays over the lower packet.
// No ownership, order, action clock or game-world pose is written here.
import { config } from "../../core/config";
import type { World } from "../../core/world";
import { hasGiver } from "./handsteps";
import { kindOf } from "./kinds";
import { placeOf, TABLE } from "./layout";

const [x,z] = placeOf("deck").at;
const [width, thick] = kindOf("card").size;
const k = config.clock.tickHz / config.clock.puppetStepHz;
const ease = (v: number) => v * v * (3 - 2 * v);

export const deckCut = (world: Readonly<World>, tick: number) => {
  const s = world.men?.Sal;
  if (s?.action !== "shuffle" || s.variant !== 2 || !world.things?.list || !hasGiver("Sal")) return null;
  const step = Math.floor((tick - s.actionSince) / k);
  // shuffle.3: riffle_push, cut_lift, cut_out, cut_lift, riffle_push.
  if (step <= 19 || step >= 37 || s.actionUntil - s.actionSince < 37 * k) return null;
  let count = 0, lower = 0, upper = 0;
  for (const c of world.things.list) {
    if (c.kind !== "card") continue;
    if (c.where !== "table" || c.heldBy !== null || c.data.path || c.data.spot !== "deck" ||
        Math.abs(c.p[0] - x) > 1e-6 || Math.abs(c.p[2] - z) > 1e-6) return null;
    // Deck slots may have been reassigned after a deal. Require one card
    // at each physical height; never move a partial or unsquared packet.
    const layer = (c.p[1] - TABLE.feltY) / thick - 0.5;
    const index = Math.round(layer);
    if (!(index >= 0 && index < 52 && Math.abs(index - layer) < 0.001)) return null;
    if (index < 26) lower |= 1 << index;
    else upper |= 1 << (index - 26);
    count++;
  }
  if (count !== 52 || lower !== (1 << 26) - 1 || upper !== lower) return null;
  const press = ease(step < 24 ? (step - 19) / 5 : step > 33 ? (37 - step) / 4 : 1);
  const out = ease(step <= 24 || step >= 33 ? 0 : step <= 28 ? (step - 24) / 4 : (33 - step) / 5);
  const dx = -width * 0.45 * out;
  return { press, dx, mid: TABLE.feltY + 26 * thick, x: x + dx + width * 0.18, y: TABLE.feltY + 52 * thick, z: z + 0.017 };
};
