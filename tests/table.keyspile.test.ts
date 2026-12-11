// THE KEYS' KEPT PLACE UNDER A PILE (the lead's B6254 (3) and B6273 (2), Dec 11, 2026; scratch).
//
// MEASURED before (kit/notes/table-keyspile-base.b6254.md): on the one-ask build and on way A alike, a stack
// that comes to rest at the place kept for the taken keys is not answered: the keys' way goes to the kept
// place, climbs the stack and ends on it, under side 6.00 mm over the felt, outline to outline 0.00 mm.
//
// The rows, all on night.first, seed 14 (keys_lost on world tick 29,430, the way begun on 29,482), with one
// made-up thing set at the kept place on world tick 29,476. The thing is made up: no hand of the game puts
// it there.
//   P1  a stack at rest at the place (the top stack of a pile, the farthest from the place): at the way's
//       end the keys' under side is on the felt and their outline is 8 mm or more (5 + 3, the search's own
//       clearance with room) from every thing at rest that is not flat or stands 4 mm or more.
//   P2  the same way: no step of the keys over 60 mm in a tick; the stack does not move.
//   P3  a card ON A WAY lying over the place on the tick the keys' way begins (it waits there 12 ticks and
//       then goes): the keys' way ends at the kept place, as with nothing there.
//   P8  the same way as P1: every piece of money lying off the pot, the stack set down among them, is 60 mm
//       or more from the keys' outline at the way's end (tests/table.keysask's own measure).
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { startPath } from "../src/scenes/table/cards";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";
import { halfOf, isFlat } from "../src/scenes/table/things";

const DEALER = config.game.dealer as ManName;
const SEED = 14;
const SET_ON_TICK = 29476;
const CLEAR_M = 0.008;
const HAND_ROOM_M = 0.06;
const STEP_MOST_M = 0.06;
const EPS_M = 0.000001;
const MONEY = new Set(["stack", "roll"]);
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(2) : "none");

interface Read {
  set: string;
  kept: [number, number];
  began: number;
  ended: number;
  end: [number, number];
  under: number;
  standing: number;
  standingId: string;
  money: number;
  moneyId: string;
  otherMoney: number;
  otherMoneyId: string;
  keysStep: number;
  setMoved: number;
}

const top1 = (list: readonly Thing[], t: Thing) => !list.some((o) => o && o !== t && (o.where === "table" || o.where === "air") && Math.hypot(o.p[0] - t.p[0], o.p[2] - t.p[2]) < 0.02 && o.p[1] > t.p[1] + 0.0005);
const farthestFirst = (at: [number, number]) => (a: Thing, b: Thing) => Math.hypot(b.p[0] - at[0], b.p[2] - at[1]) - Math.hypot(a.p[0] - at[0], a.p[2] - at[1]) || (a.id < b.id ? -1 : 1);

/** The night stepped to the end of the keys' way, with one thing set at the kept place on SET_ON_TICK. */
const play = async (what: "stack" | "card on a way"): Promise<Read> => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world = n.engine.world;
  let set: Thing | null = null;
  let put: [number, number] = [0, 0];
  let K: [number, number] | null = null;
  let began = -1;
  let ended = -1;
  let last: [number, number, number] | null = null;
  let lastSet: [number, number, number] | null = null;
  let keysStep = 0;
  let setMoved = 0;
  for (let i = 0; i < 400_000 && !world.game.over && ended < 0; i++) {
    n.engine.step(1);
    const list = world.things.list;
    const keys = list.find((t) => t && t.kind === "keys")!;
    const kept = typeof keys.data.takeX === "number" && typeof keys.data.takeZ === "number" ? ([keys.data.takeX, keys.data.takeZ] as [number, number]) : null;
    if (kept) K = kept;
    if (world.tick === SET_ON_TICK && kept) {
      const lying = (t: Thing) => t && isFlat(t) && t.where === "table" && t.data.path !== true && t.heldBy === null;
      const from = what === "stack"
        ? list.filter((t) => lying(t) && t.id.startsWith("stack") && top1(list, t) && t.p[1] - halfOf(t) - TABLE.feltY > 0.001 && 2 * halfOf(t) >= 0.004)
        : list.filter((t) => lying(t) && t.kind === "card" && t.asleep === true && t.data.spot !== "deck" && t.p[1] - halfOf(t) - TABLE.feltY < 0.0005 && top1(list, t));
      from.sort(farthestFirst(kept));
      set = from[0] ?? null;
      if (set) {
        const home: [number, number] = [set.p[0], set.p[2]];
        set.p[0] = kept[0];
        set.p[2] = kept[1];
        set.p[1] = TABLE.feltY + halfOf(set);
        set.v[0] = 0; set.v[1] = 0; set.v[2] = 0;
        put = [kept[0], kept[1]];
        // The card on a way: it waits where it lies for 12 ticks, then goes back to where it lay.
        if (what === "card on a way") startPath(set, home, set.q, world.tick, clockNumbers(), { delayTicks: 12 });
      }
    }
    if (began < 0 && K && keys.data.path === true) began = world.tick;
    if (set && began >= 0) {
      if (last) keysStep = Math.max(keysStep, Math.hypot(keys.p[0] - last[0], keys.p[1] - last[1], keys.p[2] - last[2]));
      if (lastSet && what === "stack") setMoved = Math.max(setMoved, Math.hypot(set.p[0] - put[0], set.p[2] - put[1]));
      if (keys.data.path !== true && world.tick > began) ended = world.tick;
    }
    if (set) { last = [keys.p[0], keys.p[1], keys.p[2]]; lastSet = [set.p[0], set.p[1], set.p[2]]; }
  }
  const list = world.things.list;
  const keys = list.find((t) => t && t.kind === "keys")!;
  const own = footprintOf(keys);
  let standing = Infinity, standingId = "", money = Infinity, moneyId = "", otherMoney = Infinity, otherMoneyId = "";
  for (const t of list) {
    if (!t || t === keys || t.where !== "table" || t.heldBy !== null || t.data.path === true) continue;
    const stands = !isFlat(t) || t.p[1] + halfOf(t) - TABLE.feltY >= 0.004;
    const isMoney = MONEY.has(t.kind) && t.data.spot !== "pot";
    if (!stands && !isMoney) continue;
    const g = gapBetween(own, footprintOf(t));
    if (stands && g < standing) { standing = g; standingId = t.id; }
    if (isMoney && g < money) { money = g; moneyId = t.id; }
    if (isMoney && t !== set && g < otherMoney) { otherMoney = g; otherMoneyId = t.id; }
  }
  return { set: set ? set.id : "none", kept: K ?? [NaN, NaN], began, ended, end: [keys.p[0], keys.p[2]], under: keys.p[1] - halfOf(keys) - TABLE.feltY, standing, standingId, money, moneyId, otherMoney, otherMoneyId, keysStep, setMoved };
};

describe("the keys' kept place under a pile (scratch; B6254 (3), B6273 (2))", () => {
  let stack: Promise<Read> | null = null;
  const withStack = () => (stack ??= play("stack"));

  it("P1, MADE UP, night.first, seed 14, a stack at rest at the kept place on tick 29,476: the keys end on the felt, 8 mm or more from every thing at rest that stands", async () => {
    const r = await withStack();
    console.log(`MEASURED seed ${SEED}, ${r.set} set at the kept place (${mm(r.kept[0])}, ${mm(r.kept[1])}) on tick ${SET_ON_TICK}: the way begun on tick ${r.began}, ended on ${r.ended} at (${mm(r.end[0])}, ${mm(r.end[1])}), ${mm(Math.hypot(r.end[0] - r.kept[0], r.end[1] - r.kept[1]))} mm from the kept place; the keys' under side ${mm(r.under)} mm over the felt; the nearest thing at rest that stands ${mm(r.standing)} mm (${r.standingId}). Headset: UNKNOWN.`);
    expect(r.set, "a top stack of a pile was found to set down").not.toBe("none");
    expect(r.ended, "the keys' way ended").toBeGreaterThan(0);
    expect(Math.abs(r.under), "the keys' under side over the felt at the way's end, m").toBeLessThanOrEqual(EPS_M);
    expect(r.standing, `the nearest thing at rest that stands, from the keys' outline, m (${r.standingId})`).toBeGreaterThanOrEqual(CLEAR_M - EPS_M);
  }, 60000);

  it("P2, the same way: no step of the keys over 60 mm in a tick, and the stack set down does not move", async () => {
    const r = await withStack();
    console.log(`MEASURED seed ${SEED}, ${r.set} at the kept place: the keys' largest step in one tick ${mm(r.keysStep)} mm; the stack's most from where it was set ${mm(r.setMoved)} mm.`);
    expect(r.keysStep, "the keys' largest step in one tick, m").toBeLessThan(STEP_MOST_M);
    expect(r.setMoved, "the stack set down, from where it was set, m").toBeLessThanOrEqual(EPS_M);
  }, 60000);

  it("P3, MADE UP, night.first, seed 14, a card on a way lying over the kept place on the tick the keys' way begins: the way ends at the kept place", async () => {
    const r = await play("card on a way");
    console.log(`MEASURED seed ${SEED}, ${r.set} on a way, lying at the kept place from tick ${SET_ON_TICK} for 12 ticks: the keys' way begun on tick ${r.began}, ended on ${r.ended}, ${mm(Math.hypot(r.end[0] - r.kept[0], r.end[1] - r.kept[1]))} mm from the kept place; under side ${mm(r.under)} mm over the felt.`);
    expect(r.set, "a card at rest was found to send").not.toBe("none");
    expect(r.ended, "the keys' way ended").toBeGreaterThan(0);
    expect(Math.hypot(r.end[0] - r.kept[0], r.end[1] - r.kept[1]), "the way's end from the kept place, m").toBeLessThanOrEqual(EPS_M);
  }, 60000);

  it("P8, the same way as P1: every piece of money lying off the pot, the stack set down among them, is 60 mm or more from the keys' outline at the way's end", async () => {
    const r = await withStack();
    console.log(`MEASURED seed ${SEED}, ${r.set} at the kept place: at the way's end the nearest money off the pot ${mm(r.money)} mm (${r.moneyId}); the nearest other than the stack set down ${mm(r.otherMoney)} mm (${r.otherMoneyId}).`);
    expect(r.money, `money from the keys' outline at the way's end, m (${r.moneyId})`).toBeGreaterThanOrEqual(HAND_ROOM_M - EPS_M);
  }, 60000);
});
