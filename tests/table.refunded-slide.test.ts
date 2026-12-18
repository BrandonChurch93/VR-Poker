// A THING WHOSE PRICE WAS GIVEN BACK DOES NOT COME OUT FROM UNDER THE TABLE (the lead's B11374; rulings B1345, 2 and B1379).
//
// "A thing in its slide was made by the table on the slide's first tick: its order is named to go, and the table
// takes the thing away" (src/shop/buying.ts, the night's end). An order served by the floor is made under the
// table, away, and waits there for its way to begin (src/scenes/table/bought.ts, serveOrder): MEASURED on the kit
// of Dec 18, 2026 (117bb66a7), a Leave pressed while it waited gave the price back and the box still came out and
// lay by the player's chair, in no row of what was handed over. These rows ask that it does not.
//
// THE NIGHT (as tests/shop.heldback.test.ts): a live night, a still player whose head is turned away; his whole
// pile spent on boomboxes, one more than lie by the floor, so that the last is served by the floor after the
// oldest went to make room. The Leave is the player's own press, placed by the state of the night: by the tick
// the last order is first seen in its slide, and by the tick its thing's way begins (the thing's own `pathT0`).
// No tick is written here but the presses' own; the prices are the config's.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { SHOP_CAP } from "../src/shop/cap";
import { priceInStacks } from "../src/shop/catalog";
import { gameNumbers } from "../src/game/numbers";

const n = gameNumbers();
const LEAVE = "watch.leave";
const ITEM = "boombox";
const PRICE_STACKS = priceInStacks(ITEM);
const PRICE = PRICE_STACKS * n.stackValue;
const BOUGHT = n.startTotalStacks / PRICE_STACKS;
const FIRST_PRESS = 200;
const LAST = `bought.${BOUGHT}`;
const CEILING = 12000;

interface BoughtThing {
  id: string;
  where: string;
  heldBy: string | null;
  p: number[];
  data: { bought?: string; path?: boolean; pathT0?: number };
}
const boughtThings = (w: World): BoughtThing[] => (w.things.list as unknown as BoughtThing[]).filter((t) => t && typeof t.data?.bought === "string");
const lastThing = (w: World): BoughtThing | undefined => boughtThings(w).find((t) => t.data.bought === LAST);

/** A head turned `yaw` about the upright axis and then `pitch` up (as tests/shop.heldback.test.ts). */
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const HEAD_DEGREES_A_TICK = 8;
const AWAY = -170;

/** When the Leave is pressed: asked before each tick's step, the world as the tick before left it. */
type LeaveWhen = (at: { w: World; slidingSince: number | null; handedOverOn: number | null }) => boolean;

const play = (seed: number, leaveWhen: LeaveWhen | null) => {
  const night = startNight({ mode: "live", seed, byHands: true });
  const w: World = night.engine.world;
  const shop = night.set.shop.engine();
  const game = night.set.game.night()!.game;
  const waiting: string[] = [];
  let yaw = 0;
  const source: InputSource = {
    name: "keys",
    at: (tick) => {
      const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
      yaw += Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, AWAY - yaw));
      inputs.head = { p: EYE, q: headQ(yaw, 0) } as typeof inputs.head;
      return inputs;
    },
  };
  night.setSource(source);
  const seen: string[] = [];
  const way: string[] = [];
  const unconserved: string[] = [];
  let slidingSince: number | null = null;
  let handedOverOn: number | null = null;
  let pressedOn: number | null = null;
  let endTick: number | null = null;
  let ended = false;
  /** The boxes handed over before the Leave, as they lay on the tick before it. */
  let before: string[] = [];
  let lay: string[] = [];
  let lastAtEnd = "";
  while (w.tick < CEILING && !ended) {
    if (w.tick >= FIRST_PRESS && w.tick < FIRST_PRESS + BOUGHT) waiting.push(`shop.buy:${ITEM}`);
    if (leaveWhen && pressedOn === null && leaveWhen({ w, slidingSince, handedOverOn })) {
      waiting.push(LEAVE);
      pressedOn = w.tick;
    }
    night.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") seen.push(`${w.tick} money_spent ${h.what} ${h.dollars}`);
      else if (h.kind === "player_left") seen.push(`${w.tick} player_left dollars ${h.dollars} givenBack ${(h as { givenBack?: number }).givenBack}`);
      else if (h.kind === "night_ended") {
        seen.push(`${w.tick} night_ended ${h.reason} playerDollars ${h.playerDollars} givenBack ${(h as { givenBack?: number }).givenBack}`);
        ended = true;
      }
    }
    if (slidingSince === null && w.shop.serve?.uid === LAST && w.shop.serve.phase === "sliding") slidingSince = w.tick;
    if (handedOverOn === null && w.shop.bought.some((b) => b.uid === LAST)) handedOverOn = w.tick;
    const t = lastThing(w);
    const now = t ? `${t.where}${t.data.path === true ? " on its way" : ""}` : "not made";
    if (way.length === 0 || way[way.length - 1].replace(/^\d+ /, "") !== now) way.push(`${w.tick} ${now}`);
    if (endTick === null && w.game.view!.nightOver) {
      endTick = w.tick;
      before = lay;
      lastAtEnd = now;
    }
    lay = boughtThings(w).filter((x) => x.data.bought !== LAST).map((x) => `${x.id} ${x.where} ${x.p.map((v) => v.toFixed(4)).join(",")}`);
    if (game.totalStacks() !== game.expectedTotalStacks()) unconserved.push(`tick ${w.tick}: the game counts ${game.totalStacks()} stacks, ${game.expectedTotalStacks()} expected`);
  }
  const handed = new Set(w.shop.bought.map((b) => b.uid));
  const back = new Set(shop.givenBack.map((g) => g.uid));
  const things = boughtThings(w);
  return {
    w, shop, seen, way, unconserved, ended, pressedOn, slidingSince, handedOverOn, before, lay, lastAtEnd,
    end: () => endTick,
    /** Things of an order whose price was given back that are in the room, or on a way into it, at the last tick. */
    refundedYetHere: things.filter((t) => back.has(t.data.bought!) && (t.where !== "away" || t.data.path === true)).map((t) => `${t.id} ${t.where}`),
    /** Bought things in the room at the last tick whose order was never handed over. */
    hereNotHandedOver: things.filter((t) => t.where !== "away" && !handed.has(t.data.bought!)).map((t) => `${t.id} ${t.where}`),
  };
};
const said = (seen: string[]): string[] => seen.map((s) => s.replace(/^\d+ /, ""));

describe("a thing whose price was given back does not come out from under the table (B11374)", () => {
  it("the pile pays for one boombox more than lie by the floor: the last is served by the floor, after one went", () => {
    expect(Number.isInteger(BOUGHT)).toBe(true);
    expect(BOUGHT).toBe(SHOP_CAP.floorOrders + 1);
  });

  for (const seed of [1, 1987]) {
    for (const row of [
      { name: "on the first tick of the slide (its thing is made on this tick)", when: (({ slidingSince, w }) => slidingSince !== null && w.tick >= slidingSince) as LeaveWhen, at: "away on its way", back: true },
      { name: "one tick into the slide", when: (({ slidingSince, w }) => slidingSince !== null && w.tick >= slidingSince + 1) as LeaveWhen, at: "away on its way", back: true },
      { name: "on the last tick its thing waits under the table", when: (({ w }) => lastThing(w)?.data.path === true && w.tick >= lastThing(w)!.data.pathT0!) as LeaveWhen, at: "away on its way", back: true },
      { name: "on the first tick its thing is out from under the table", when: (({ w }) => lastThing(w)?.data.path === true && w.tick >= lastThing(w)!.data.pathT0! + 1) as LeaveWhen, at: "air on its way", back: true },
      { name: "after the thing is handed over (a control: the box is his)", when: (({ handedOverOn, w }) => handedOverOn !== null && w.tick >= handedOverOn + 1) as LeaveWhen, at: "floor", back: false },
      { name: "never (a control: the night ends by itself)", when: null, at: "floor", back: false },
    ]) {
      it(`seed ${seed}, the Leave pressed ${row.name}: ${row.back ? "the price given back once and no thing of the order in the room after" : "nothing given back and the box stays"}; the boxes handed over before lie where they lay; every price asked once; the money whole`, () => {
        const k = play(seed, row.when);
        const end = k.end()!;
        console.log(`MEASURED seed ${seed}, the Leave ${row.name}: pressed on ${k.pressedOn}, the end on ${end}; sliding from ${k.slidingSince}, handed over on ${k.handedOverOn}; ${LAST}'s thing: ${k.way.join("; ")}; ${k.seen.filter((s) => !/ money_spent /.test(s)).join("; ")}; given back ${JSON.stringify(k.shop.givenBack)}; at the last tick ${k.lay.join(" | ")}; refunded yet here ${JSON.stringify(k.refundedYetHere)}; here, not handed over ${JSON.stringify(k.hereNotHandedOver)}`);
        expect(k.ended).toBe(true);
        // where the order's thing was on the tick the night ended: the row's own boundary, read from the night
        expect(k.lastAtEnd).toBe(row.at);
        if (row.when) expect(end).toBe(k.pressedOn! + 1);
        // every price asked once
        expect(said(k.seen).filter((s) => s.startsWith("money_spent "))).toEqual(Array.from({ length: BOUGHT }, () => `money_spent ${ITEM} ${PRICE}`));
        // the price: given back once, on the Leave's own tick, from the slide; or not at all
        expect(k.shop.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.tick} ${g.phase}`)).toEqual(row.back ? [`${LAST} ${ITEM} ${PRICE_STACKS} ${PRICE} ${end} sliding`] : []);
        expect(k.w.shop.bought.some((b) => b.uid === LAST)).toBe(!row.back);
        expect(k.w.game.view!.seats.You.dollars).toBe(row.back ? PRICE : 0);
        // THE ASK: no thing of an order whose price was given back is in the room or on a way into it; no bought
        // thing is in the room that was not handed over
        expect(k.refundedYetHere).toEqual([]);
        expect(k.hereNotHandedOver).toEqual([]);
        // what was his before stays his: the boxes handed over before lie where they lay on the tick before the
        // end, and the one that went to make room stays gone
        if (row.when) expect(k.lay).toEqual(k.before);
        expect(k.lay.filter((s) => / away /.test(s)).length).toBe(1);
        expect(k.lay.filter((s) => / floor /.test(s)).length).toBe(BOUGHT - 2);
        // after the end: no order, no serve, the money of the night whole on every tick
        expect(k.shop.buying.queue).toEqual([]);
        expect(k.w.shop.serve).toBeNull();
        expect(k.unconserved).toEqual([]);
      });
    }
  }
});
