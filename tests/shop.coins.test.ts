// DONNIE GATHERS THE QUARTERS THROWN AT HIM (src/shop/coins.ts; script G3.m11 "he gathers them up"; the lead's B8185
// and B8211, Dec 15, 2026). Rows on the step alone and on the slice it writes, with a made-up list of things: the
// table's part (a named quarter set away) is done here BY THE ROW ITSELF and said so. The table takes a MADE thing
// named in world.shop.usedUp from its 95fec19447 (STATED by its builder Dec 15, 2026, 11:56 PM MT; not on
// lead/gameplay 581f0651); the engine's lines are the lead's (src/shop/engine.ts, mailed Dec 16, 2026). UNTIL BOTH
// ARE IN, NO QUARTER IS GATHERED IN A REAL NIGHT; row (3) holds that the shop then says nothing. Asserted by ticks.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3, type World } from "../src/core/world";
import { eyesOf } from "../src/scenes/table/layout";
import { COINS, coinsStep, newCoinMemory, writeCoins, type CoinCount, type CoinsTaken } from "../src/shop/coins";

const seat = eyesOf("Donnie");
const quarter = (n: number, p: Vec3, where = "table"): Thing => ({ id: `made.1.${n}`, kind: "quarter", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where, owner: "You", data: { made: "made.1", from: "bought.1" } }) as Thing;
const near = (dx: number, dz: number): Vec3 => [seat[0] + dx, 0.78, seat[2] + dz];
const hit = (id: string, on = "Donnie") => ({ what: "hit" as const, id, at: [seat[0], 1.0, seat[2]] as Vec3, speed: 3, on });
const worldOf = (list: Thing[]): World => {
  const w = emptyWorld(config, 1987, "capture", "night.first");
  w.things.list.push(...list);
  return w;
};
/** One tick: the table's rows of this tick, then the step. */
const tick = (w: World, mem: ReturnType<typeof newCoinMemory>, t: number, rows: ReturnType<typeof hit>[] = []) => {
  w.tick = t;
  w.things.happened = rows as World["things"]["happened"];
  return coinsStep(w, t, mem);
};

describe("coinsStep (no night, a made-up list)", () => {
  it("(1) two quarters hit Donnie on ticks 100 and 110 and lie within his reach: nothing is asked before tick 110 + gatherTicks; on that tick both are named, once; set away, one row stands the tick after with both ids and their middle, for shownTicks ticks, and is gone the tick after", () => {
    const a = quarter(1, near(0.2, 0.3));
    const b = quarter(2, near(-0.1, 0.5));
    const never = quarter(3, near(0.0, 0.4));
    const w = worldOf([a, b, never]);
    const mem = newCoinMemory();
    expect(tick(w, mem, 100, [hit(a.id)]).ask).toEqual([]);
    expect(tick(w, mem, 110, [hit(b.id)]).ask).toEqual([]);
    const due = 110 + COINS.gatherTicks;
    for (let t = 111; t < due; t++) expect(tick(w, mem, t).ask, `tick ${t}`).toEqual([]);
    expect(tick(w, mem, due).ask).toEqual([a.id, b.id]);
    // THE TABLE'S PART, DONE BY THE ROW: the named quarters are set away.
    a.where = "away";
    b.where = "away";
    const got = tick(w, mem, due + 1);
    expect(got).toEqual({ ask: [], changed: true });
    const middle: Vec3 = [(a.p[0] + b.p[0]) / 2, 0.78, (a.p[2] + b.p[2]) / 2];
    expect(mem.rows).toEqual([{ ids: [a.id, b.id], man: "Donnie", at: middle, tick: due + 1 }]);
    expect(mem.gathered).toBe(2);
    // The quarter that never hit him is where it was, and never named.
    expect(never.where).toBe("table");
    for (let t = due + 2; t <= due + 1 + COINS.shownTicks; t++) {
      expect(tick(w, mem, t), `tick ${t}`).toEqual({ ask: [], changed: false });
      expect(mem.rows.length, `tick ${t}`).toBe(1);
    }
    expect(tick(w, mem, due + 2 + COINS.shownTicks)).toEqual({ ask: [], changed: true });
    expect(mem.rows).toEqual([]);
    expect(mem.gathered).toBe(2);
  });
  it("(2) not his: one the player holds again, one out of his reach, one that hit Sal; one still in the air holds the gathering back until it is down", () => {
    const held = quarter(1, near(0.1, 0.2));
    const far = quarter(2, near(0, COINS.reachM + 0.05));
    const atSal = quarter(3, near(0.1, 0.1));
    const flying = quarter(4, near(0.2, 0.2), "air");
    const down = quarter(5, near(0.3, 0.1));
    const w = worldOf([held, far, atSal, flying, down]);
    const mem = newCoinMemory();
    tick(w, mem, 100, [hit(held.id), hit(far.id), hit(atSal.id, "Sal"), hit(flying.id), hit(down.id)]);
    held.heldBy = "left";
    held.where = "hand";
    const due = 100 + COINS.gatherTicks;
    for (let t = 101; t < due + 30; t++) expect(tick(w, mem, t).ask, `tick ${t}`).toEqual([]);
    flying.where = "floor";
    // The one on the floor is out of a seated man's reach. The other is
    // still his, but the hand needs its full approach after the wait.
    expect(tick(w, mem, due + 30).ask).toEqual([]);
    expect(mem.reach?.ids).toEqual([down.id]);
    expect(tick(w, mem, due + 30 + COINS.approachTicks).ask).toEqual([down.id]);
    expect([held.where, far.where, atSal.where]).toEqual(["hand", "table", "table"]);
  });
  it("keeps only reachable hits while the hand is busy, and abandons a regrip even after release", () => {
    const a = quarter(1, near(0.1, 0.2));
    const miss = quarter(2, near(0, COINS.reachM + 0.05));
    const back = quarter(3, near(-0.1, 0.2));
    const w = worldOf([a, miss, back]), mem = newCoinMemory();
    const freeAt = 100 + COINS.gatherTicks + 10;
    for (let t = 100; t < freeAt; t++) {
      w.things.happened = t === 100 ? [hit(a.id), hit(miss.id), hit(back.id)] : [];
      if (t === 110) { back.heldBy = "right"; back.where = "hand"; }
      if (t === 111) { back.heldBy = null; back.where = "table"; }
      expect(coinsStep(w, t, mem, false).ask).toEqual([]);
      expect([...mem.hit.keys()]).toEqual(t < 110 ? [a.id, back.id] : [a.id]);
      expect(mem.reach).toBeUndefined();
    }
    expect(tick(w, mem, freeAt).ask).toEqual([]);
    expect(mem.reach?.ids).toEqual([a.id]);
    expect(tick(w, mem, freeAt + COINS.approachTicks).ask).toEqual([a.id]);
  });
  it("lets a moving hit roll into reach instead of discarding it or reaching beyond the table", () => {
    const a = quarter(1, near(0, COINS.reachM + 0.05));
    a.asleep = false;
    const w = worldOf([a]), mem = newCoinMemory();
    const stop = 100 + COINS.gatherTicks + 1;
    tick(w, mem, 100, [hit(a.id)]);
    for (let t = 101; t < stop; t++) expect(tick(w, mem, t).ask).toEqual([]);
    expect(mem.reach).toBeUndefined();
    a.p = near(0, COINS.reachM - 0.02);
    a.asleep = true;
    expect(tick(w, mem, stop).ask).toEqual([]);
    expect(mem.reach?.at).toEqual(a.p);
    expect(tick(w, mem, stop + COINS.approachTicks).ask).toEqual([a.id]);
  });
  it("(3) NOTHING FAKED: named and NOT set away (the table as it is today): no row, no count, and it is not asked again; hit anew, it is asked anew", () => {
    const a = quarter(1, near(0.2, 0.3));
    const w = worldOf([a]);
    const mem = newCoinMemory();
    tick(w, mem, 100, [hit(a.id)]);
    const due = 100 + COINS.gatherTicks;
    for (let t = 101; t < due; t++) tick(w, mem, t);
    expect(tick(w, mem, due).ask).toEqual([a.id]);
    for (let t = due + 1; t < due + 400; t++) expect(tick(w, mem, t), `tick ${t}`).toEqual({ ask: [], changed: false });
    expect(mem.rows).toEqual([]);
    expect(mem.gathered).toBe(0);
    tick(w, mem, due + 400, [hit(a.id)]);
    for (let t = due + 401; t < due + 400 + COINS.gatherTicks; t++) expect(tick(w, mem, t).ask).toEqual([]);
    expect(tick(w, mem, due + 400 + COINS.gatherTicks).ask).toEqual([a.id]);
  });
  it("(4) a quarter the table says landed in a glass is counted once, and is not gathered though it hit him first", () => {
    const a = quarter(1, near(0.2, 0.3));
    const glass = { ...quarter(9, near(0.2, 0.3)), id: "glass.1", kind: "glass" } as Thing;
    const w = worldOf([a, glass]);
    const mem = newCoinMemory();
    tick(w, mem, 100, [hit(a.id)]);
    const landed = { what: "landed" as const, id: a.id, at: glass.p, speed: 1, on: glass.id };
    expect(tick(w, mem, 120, [landed as unknown as ReturnType<typeof hit>]).changed).toBe(true);
    expect(tick(w, mem, 121, [landed as unknown as ReturnType<typeof hit>]).changed).toBe(false);
    expect(mem.inGlass.size).toBe(1);
    for (let t = 122; t < 400; t++) expect(tick(w, mem, t).ask, `tick ${t}`).toEqual([]);
  });
});

describe("the slice as the engine is to write it (coinsStep's ask into world.shop.usedUp, then writeCoins): world.shop.coinsTaken and world.shop.coinCount", () => {
  type Slice = { usedUp?: string[]; coinsTaken?: CoinsTaken[]; coinCount?: CoinCount };
  it("the quarters are asked on the tick of the gathering only; the row stands in world.shop.coinsTaken from the tick after for shownTicks ticks, the same array all the while, and is absent before and after; coinCount says made 2 from the first tick, gathered 2 from the gathering, one object all night", () => {
    const a = quarter(1, near(0.2, 0.3));
    const b = quarter(2, near(-0.1, 0.5));
    const w = worldOf([a, b]);
    let mem = newCoinMemory();
    const shop = w.shop as unknown as Slice & Record<string, unknown>;
    // THE ENGINE'S PART, DONE BY THE ROW (src/shop/engine.ts is the lead's: the lines are mailed to him).
    const step = (t: number, rows: ReturnType<typeof hit>[] = []) => {
      const { ask } = tick(w, mem, t, rows);
      if (ask.length > 0) shop.usedUp = [...ask];
      else delete shop.usedUp;
      writeCoins(shop, mem);
    };
    step(100, [hit(a.id), hit(b.id)]);
    const count = shop.coinCount;
    expect(count).toEqual({ made: 2, gathered: 0, inGlass: 0 });
    const due = 100 + COINS.gatherTicks;
    for (let t = 101; t < due; t++) {
      step(t);
      expect(shop.usedUp, `tick ${t}`).toBeUndefined();
      expect(shop.coinsTaken, `tick ${t}`).toBeUndefined();
    }
    step(due);
    expect(shop.usedUp).toEqual([a.id, b.id]);
    expect(shop.coinsTaken).toBeUndefined();
    // THE TABLE'S PART, DONE BY THE ROW.
    a.where = "away";
    b.where = "away";
    step(due + 1);
    expect(shop.usedUp).toBeUndefined();
    expect(shop.coinsTaken).toEqual([{ ids: [a.id, b.id], man: "Donnie", at: [(a.p[0] + b.p[0]) / 2, 0.78, (a.p[2] + b.p[2]) / 2], tick: due + 1 }]);
    expect(shop.coinCount).toEqual({ made: 2, gathered: 2, inGlass: 0 });
    expect(shop.coinCount === count, "one object").toBe(true);
    const row = shop.coinsTaken;
    for (let t = due + 2; t <= due + 1 + COINS.shownTicks; t++) {
      step(t);
      expect(shop.coinsTaken === row, `tick ${t}: the same array`).toBe(true);
    }
    step(due + 2 + COINS.shownTicks);
    expect(shop.coinsTaken).toBeUndefined();
    expect("coinsTaken" in shop).toBe(false);
    expect(shop.coinCount).toEqual({ made: 2, gathered: 2, inGlass: 0 });
    // A new night: a new memory and an empty table; nothing is kept of the old one.
    mem = newCoinMemory();
    w.things.list.length = 0;
    step(due + 3 + COINS.shownTicks);
    expect("coinCount" in shop).toBe(false);
  });
});
