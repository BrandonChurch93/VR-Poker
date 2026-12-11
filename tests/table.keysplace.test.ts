// THE TAKEN KEYS' PLACE (the lead's B6019, Dec 10, 2026). A row of its own.
//
// What was there (MEASURED Dec 10 on the lay 65ae1d7d, night.first, the made-up player, the world alone):
// keysend.ts sent the lost keys to the free place nearest the MIDDLE OF THE DEALER'S MONEY, found for the keys'
// own outline with 3 mm of room and no hand. Seed 3: (-153.6, -363.0) mm, the keys' outline 8.1 mm from a stack
// of his; seed 7: (-151.9, -360.5) mm, 8.4 mm. Sal's scene's builder's rows then read his hand's bones under
// the top of the dealer's money (36 bone-ticks on each of the two nights).
//
// The bars, written on paper before any number (kit/notes/table-keysplace.b6019.md). The hand's outline is
// UNKNOWN; the 60 mm is a stand-in from two numbers of Sal's builder's (the knuckle at the most 89.9 mm from
// the keys, the keys 90 mm across, 15 mm added). Read for the keys' outline AT THE PLACE KEPT FOR THEM, on
// every tick from the tick the place is kept to the night's end:
//   K-A  60 mm or more, clear, to every piece of money lying off the pot (a stack, a roll; any owner).
//   K-B  no piece of that money within 60 mm of the straight line from the place to the dealer's seat's middle.
//   K-C  the place 395 to 520 mm from the dealer's seat's middle, on his right hand's side or his middle line.
//   K-E  3 mm or more to every other thing lying and to the felt's edge; 60 mm or more to a glass, the ashtray
//        and the pot's pieces.
//   K-F  a place is kept no later than the tick after keys_lost is shown (the table reads a happening on the
//        step after), and the keys lie on it, the dealer's, at the night's end.
// The row K3 of tests/table.keysend.test.ts stands as written and is read there.
// No browser, nothing rendered, no man built.
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M, SEATS, TABLE } from "../src/scenes/table/layout";

const DEALER = config.game.dealer as ManName;
/** The stand-in for the hand's room about the keys, and for the arm's lane, in metres. */
const HAND_ROOM_M = 0.06;
/** The two places Sal's hand has let the keys go at, nearest and farthest from his seat's middle, in metres. */
const REACH_NEAR_M = 0.395;
const REACH_FAR_M = 0.52;
const EPS_M = 0.000001;
const MONEY = new Set(["stack", "roll"]);
type Poly = Parameters<typeof gapBetween>[0];
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const lying = (t: Readonly<Thing>) => t.where === "table" && t.heldBy === null && t.data.path !== true;
const keysOf = (list: readonly Thing[]): Thing => list.find((t) => t && t.kind === "keys")!;
const shown = (world: { game: { happenings: readonly unknown[] } }, kind: string) => (world.game.happenings as { kind: string }[]).some((h) => h.kind === kind);

describe("the taken keys land where a hand at them stands clear of the dealer's money (B6019)", () => {
  for (const seed of [3, 7]) {
    it(`LOST, night.first, seed ${seed}, the world alone: at the place kept for the keys, on every tick from the tick it is kept to the night's end: (K-A) 60 mm clear of every piece of money, (K-B) no money within 60 mm of the line to the dealer's seat, (K-C) 395 to 520 mm from his seat on his right, (K-E) 3 mm from every other thing and the felt's edge, 60 mm from a glass, the ashtray and the pot; (K-F) the keys lie there at the night's end`, async () => {
      await readTheList();
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const seat = SEATS[DEALER];
      let lost = -1, kept = -1, ticks = 0;
      let to: [number, number] | null = null;
      const least = { money: Infinity, moneyId: "", moneyTick: -1, lane: Infinity, laneId: "", standing: Infinity, standingId: "", other: Infinity, otherId: "", pieces: 0 };
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        const list = world.things.list as Thing[];
        const k = keysOf(list);
        if (lost < 0) {
          if (!shown(world, "keys_lost")) continue;
          lost = world.tick;
        }
        // The table reads a happening on the step after the tick it is shown on.
        if (!to && typeof k.data.takeX === "number" && typeof k.data.takeZ === "number") { to = [k.data.takeX, k.data.takeZ]; kept = world.tick; }
        if (!to) continue;
        ticks++;
        const own = footprintOf({ ...k, p: [to[0], k.p[1], to[1]] } as Thing);
        const lane = [[to[0], to[1]], [seat.at[0], seat.at[1]], [seat.at[0] + 0.0005, seat.at[1]], [to[0] + 0.0005, to[1]]] as unknown as Poly;
        let pieces = 0;
        for (const t of list) {
          if (!t || t === k || !lying(t)) continue;
          const f = footprintOf(t);
          const g = gapBetween(own, f);
          const pot = t.data.spot === "pot";
          if (MONEY.has(t.kind) && !pot) {
            if (t.owner === DEALER) pieces++;
            if (g < least.money) { least.money = g; least.moneyId = `${t.id}, owner ${String(t.owner)}`; least.moneyTick = world.tick; }
            const l = gapBetween(lane, f);
            if (l < least.lane) { least.lane = l; least.laneId = `${t.id}, owner ${String(t.owner)}`; }
          } else if (pot || t.kind === "glass" || t.kind === "ashtray") {
            if (g < least.standing) { least.standing = g; least.standingId = pot ? `${t.id} of the pot` : t.id; }
          } else if (g < least.other) { least.other = g; least.otherId = t.id; }
        }
        if (pieces > least.pieces) least.pieces = pieces;
      }
      const k = keysOf(world.things.list as Thing[]);
      const at: [number, number] = to ?? [NaN, NaN];
      const fromSeat = Math.hypot(at[0] - seat.at[0], at[1] - seat.at[1]);
      // His right, seen from above, for a man who faces f: (-f.z, f.x).
      const toRight = (at[0] - seat.at[0]) * -seat.facing[1] + (at[1] - seat.at[1]) * seat.facing[0];
      let edge = Infinity;
      if (to) for (const c of footprintOf({ ...k, p: [to[0], k.p[1], to[1]] } as Thing) as unknown as number[][]) edge = Math.min(edge, TABLE.feltRadius - Math.hypot(c[0]!, c[1]!));
      const off = Math.hypot(k.p[0] - at[0], k.p[2] - at[1]);
      console.log(
        `KEYSPLACE seed ${seed}: keys_lost shown ${lost}; the place kept on tick ${kept} (${mm(at[0])}, ${mm(at[1])}), ${mm(fromSeat)} mm from the dealer's seat's middle, ${mm(toRight)} mm to his right; ${ticks} ticks read; ` +
        `his pieces lying at the most ${least.pieces}; the least clear distance to money ${mm(least.money)} mm (${least.moneyId}, tick ${least.moneyTick}); the line to his seat from money ${mm(least.lane)} mm (${least.laneId}); ` +
        `a glass, the ashtray or the pot ${mm(least.standing)} mm (${least.standingId}); any other thing ${mm(least.other)} mm (${least.otherId}); the felt's edge ${mm(edge)} mm; ` +
        `at the night's last tick ${world.tick} the keys lie ${mm(off)} mm from it, where ${k.where}, owner ${String(k.owner)}. Headset: UNKNOWN.`,
      );
      expect(lost, "keys_lost was shown").toBeGreaterThan(0);
      expect(to, "(K-F) a place is kept for the keys").not.toBeNull();
      expect(kept, "(K-F) kept no later than the tick after keys_lost is shown").toBeLessThanOrEqual(lost + 1);
      expect(least.money, "(K-A) the keys' outline at the place, clear of every piece of money").toBeGreaterThanOrEqual(HAND_ROOM_M - EPS_M);
      expect(least.lane, "(K-B) the line from the place to the dealer's seat, clear of every piece of money").toBeGreaterThanOrEqual(HAND_ROOM_M - EPS_M);
      expect(fromSeat, "(K-C) no nearer his seat than his hand has let them go").toBeGreaterThanOrEqual(REACH_NEAR_M - EPS_M);
      expect(fromSeat, "(K-C) no farther from his seat than his hand has let them go").toBeLessThanOrEqual(REACH_FAR_M + EPS_M);
      expect(toRight, "(K-C) on his right hand's side or his middle line").toBeGreaterThanOrEqual(-EPS_M);
      expect(least.standing, "(K-E) clear of a glass, the ashtray and the pot's pieces").toBeGreaterThanOrEqual(HAND_ROOM_M - EPS_M);
      expect(least.other, "(K-E) clear of every other thing lying").toBeGreaterThanOrEqual(REST_CLEAR_M - EPS_M);
      expect(edge, "(K-E) whole on the felt").toBeGreaterThanOrEqual(REST_CLEAR_M - EPS_M);
      expect(off, "(K-F) the keys lie on the place at the night's end").toBeLessThanOrEqual(0.001);
      expect(k.where === "table" && k.heldBy === null && k.owner === DEALER, "(K-F) on the table, in no hand, the dealer's").toBe(true);
    }, 120000);
  }
});
