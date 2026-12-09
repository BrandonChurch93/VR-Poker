// MONEY THAT LANDS ON THE FELT SOUNDS (the lead's B3282 and B3724 (3), Dec 8, 2026: "by its name it is for
// money let go that lands on the felt, once a landing, the force from the landing's speed").
//
// The piece is the sound's owner's (money.drop, four cuts; src/sound). The table saw it happen, so the table
// says it, on the tick it happened: one call of `sounding` for each row of world.things.happened that is a
// landing on the felt, at a speed, of a roll, a banded stack or a loose bill. A thing that comes to rest at
// the end of a way (a bet pushed, a card dealt) is said with speed 0 and is not a landing of this kind; the
// game's own money sounds are the sound system's (money.push, money.rake).
//
// MEASURED in Node (tests/table.moneydrop.test.ts): one landing a let-go, never two for money on one tick
// from one hand. Nothing is kept between ticks and nothing is made on a tick with no landing.
import type { Ctx, World } from "../../core/world";
import { sounding } from "../../sound/log";

export const MONEY_DROP = "money.drop";
const isMoney = (kind: string): boolean => kind === "stack" || kind === "bill" || kind === "roll";

/** Called once a tick after the free things have stepped. Returns how many it sounded. */
export const soundMoneyLanded = (world: World, ctx: Ctx): number => {
  const rows = world.things.happened;
  let n = 0;
  for (let i = 0; i < rows.length; i++) {
    const h = rows[i]!;
    if (h.what !== "landed" || h.on !== "felt" || !(h.speed > 0)) continue;
    const list = world.things.list;
    let money = false;
    for (let k = 0; k < list.length; k++) {
      const t = list[k];
      if (t && t.id === h.id) {
        money = isMoney(t.kind);
        break;
      }
    }
    if (!money) continue;
    if (sounding(world, ctx, { id: MONEY_DROP, at: [h.at[0], h.at[1], h.at[2]], speed: h.speed })) n++;
  }
  return n;
};
