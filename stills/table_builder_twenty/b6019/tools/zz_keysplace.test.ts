// PROBE (B6019), not a row: where the taken keys land and what stands by, by the table's own reckoning.
import { describe, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M, SEATS, placeOf } from "../src/scenes/table/layout";
import { isPastLineOf } from "../src/scenes/table/money";
import { freePlaceNear } from "../src/scenes/table/queries";

const DEALER = config.game.dealer as ManName;
const SEEDS = (process.env.ZZ_SEEDS ?? "3").split(",").map(Number);
const EVERY = Number(process.env.ZZ_EVERY ?? 2000);
const ROOM = Number(process.env.ZZ_ROOM ?? 0.06);
const MONEY = new Set(["stack", "roll", "chip", "bill", "coin"]);
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const seat = SEATS[DEALER].at;
const money = placeOf(`money.${DEALER}`).at;
const dSeatMoney = Math.hypot(money[0] - seat[0], money[1] - seat[1]);
/** The middle of the reach band (395 to 520 mm) on the line from the dealer's seat to his money's place. */
const REACH_MID: [number, number] = [seat[0] + ((money[0] - seat[0]) / dSeatMoney) * 0.4575, seat[1] + ((money[1] - seat[1]) / dSeatMoney) * 0.4575];
const others = (["You", "Sal", "Vince", "Donnie"] as const).filter((n) => n !== DEALER);
const lying = (t: Thing) => t.where === "table" && t.heldBy === null && t.data.path !== true;

const readAt = (list: Thing[], k: Thing, at: [number, number] | null) => {
  if (!at) return "NO PLACE";
  const own = footprintOf({ ...k, p: [at[0], k.p[1], at[1]] } as Thing);
  const lane = [[at[0], at[1]], [seat[0], seat[1]], [seat[0] + 0.0005, seat[1]], [at[0] + 0.0005, at[1]]] as unknown as Parameters<typeof gapBetween>[0];
  let mG = Infinity, mId = "", dG = Infinity, dId = "", lG = Infinity, lId = "", pG = Infinity, gG = Infinity, gId = "", aG = Infinity, cG = Infinity, cId = "", xG = Infinity, xId = "";
  for (const t of list) {
    if (!t || t === k || !lying(t)) continue;
    const f = footprintOf(t);
    const g = gapBetween(own, f);
    const pot = t.data.spot === "pot";
    if (MONEY.has(t.kind) && !pot) {
      if (g < mG) { mG = g; mId = `${t.id} owner ${String(t.owner)}`; }
      if (t.owner === DEALER && g < dG) { dG = g; dId = t.id; }
      const l = gapBetween(lane, f);
      if (l < lG) { lG = l; lId = `${t.id} owner ${String(t.owner)}`; }
    } else if (pot) { if (g < pG) pG = g; }
    else if (t.kind.includes("glass")) { if (g < gG) { gG = g; gId = t.id; } }
    else if (t.kind === "ashtray") { if (g < aG) aG = g; }
    else if (t.kind === "card" || t.kind === "deck") { if (g < cG) { cG = g; cId = t.id; } }
    else if (g < xG) { xG = g; xId = `${t.id} (${t.kind})`; }
  }
  const far = Math.hypot(at[0] - seat[0], at[1] - seat[1]);
  const mFar = Math.hypot(at[0] - money[0], at[1] - money[1]);
  const nearestOther = Math.min(Math.hypot(at[0], at[1]), ...others.map((n) => Math.hypot(at[0] - placeOf(`money.${n}`).at[0], at[1] - placeOf(`money.${n}`).at[1])));
  return `at (${mm(at[0])}, ${mm(at[1])}); from his seat ${mm(far)}; past his line ${isPastLineOf(DEALER, at)}; from his money's place ${mm(mFar)} (nearest other ${mm(nearestOther)}); money nearest ${mm(mG)} [${mId}]; dealer's own nearest ${mm(dG)} [${dId}]; lane nearest ${mm(lG)} [${lId}]; pot ${mm(pG)}; glass ${mm(gG)} [${gId}]; ashtray ${mm(aG)}; card ${mm(cG)} [${cId}]; other ${mm(xG)} [${xId}]`;
};

describe("ZZ keys' place", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const kinds = new Set<string>();
      let lost = -1, landed = false;
      const ask = (tag: string) => {
        const list = world.things.list as Thing[];
        const k = list.find((t) => t && t.kind === "keys")!;
        const owner = k.owner;
        k.owner = null;
        const now = freePlaceNear(world.things, k.id, money, REST_CLEAR_M);
        const wide = freePlaceNear(world.things, k.id, money, ROOM);
        const mid = freePlaceNear(world.things, k.id, REACH_MID, ROOM);
        k.owner = owner;
        let pieces = 0, own = 0;
        for (const t of list) if (t && lying(t) && MONEY.has(t.kind) && t.data.spot !== "pot") { if (t.owner === DEALER) own++; pieces++; }
        console.log(`ZZK seed ${seed} tick ${world.tick} ${tag}: dealer's pieces lying ${own} (all money lying off the pot ${pieces})`);
        console.log(`ZZK   NOW  (his money's place, 3 mm): ${readAt(list, k, now)}`);
        console.log(`ZZK   WIDE (his money's place, ${mm(ROOM)} mm): ${readAt(list, k, wide)}`);
        console.log(`ZZK   MID  (reach's middle (${mm(REACH_MID[0])}, ${mm(REACH_MID[1])}), ${mm(ROOM)} mm): ${readAt(list, k, mid)}`);
      };
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        const list = world.things.list as Thing[];
        const k = list.find((t) => t && t.kind === "keys")!;
        if (lost < 0 && (world.game.happenings as { kind: string }[]).some((h) => h.kind === "keys_lost")) {
          lost = world.tick;
          console.log(`ZZK seed ${seed} keys_lost shown ${lost}: keys at (${mm(k.p[0])}, ${mm(k.p[2])}), owner ${String(k.owner)}, take (${mm(Number(k.data.takeX))}, ${mm(Number(k.data.takeZ))})`);
          ask("AT keys_lost");
        } else if (world.tick % EVERY === 0) ask("as if");
        if (lost >= 0 && !landed && world.tick > lost + 30 && lying(k) && k.owner === DEALER && Math.hypot(k.p[0], k.p[2] + 0.07) > 0.05) {
          landed = true;
          console.log(`ZZK seed ${seed} LANDED by tick ${world.tick}: ${readAt(list, k, [k.p[0], k.p[2]])}`);
        }
      }
      for (const t of world.things.list as Thing[]) if (t) kinds.add(t.kind);
      const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
      console.log(`ZZK seed ${seed} END tick ${world.tick}: keys at (${mm(k.p[0])}, ${mm(k.p[2])}) owner ${String(k.owner)}; ${lost >= 0 ? readAt(world.things.list as Thing[], k, [k.p[0], k.p[2]]) : "never lost"}; kinds ${[...kinds].join(",")}`);
    }, 240000);
  }
});
