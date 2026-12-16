// THE SHOP'S FIXED VIEW OF ALL IT SELLS (the shop's builder's ask of Dec 15, 2026, 6:24 PM MT;
// src/scenes/table/bought.ts, `stepBought`). The word: `world.shop.show`, `{ bare, rows: { uid, item, p, yaw }[] }`,
// absent on every tick but one, read as `world.shop.back` is. What the table does with it: with `bare` every thing
// of its own that lies on the felt in no hand is set away, the house card kept; each row's things are made as a
// serve makes them, but at rest about the row's place, on no way. The shop's slice is written here by hand, as in
// tests/table.ballback.test.ts. The rows read ticks only (kit/05-ARCHITECTURE.md).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3 } from "../src/core/world";
import { BOUGHT, TABLE, kindOf, makeThing, system } from "../src/scenes/table";
import { boughtIds, memberStep } from "../src/scenes/table/bought";
import { landingQ } from "../src/scenes/table/landing";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
type Word = { show?: unknown };

/** A night at the table whose shop is written by hand. What is written in `show` lasts one tick. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      world.shop.gone = [];
      world.shop.made = [];
      delete (world.shop as Word).show;
    }
  };
  return { world, step };
};
const onFelt = (t: Thing): boolean => t.where === "table" && t.heldBy === null && Math.hypot(t.p[0], t.p[2]) <= TABLE.feltRadius;
const restY = (item: string): number => TABLE.feltY + kindOf(BOUGHT[item]!.kind).size[1] / 2;

describe("the shop's fixed view of all it sells (world.shop.show)", () => {
  it("bare: every thing of the table's own that lies on the felt in no hand is away on that step, the money too; the house card, a bought thing and what lies off the felt stay; with no word, and with bare not true, nothing goes", () => {
    const n = night();
    n.step(3);
    const bought = makeThing(n.world.things, "ball", [0.1, TABLE.feltY + kindOf("ball").size[1] / 2, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "ball" } });
    n.step(10);
    const before = n.world.things.list.filter((t) => onFelt(t));
    const own = before.filter((t) => t.kind !== "house_card" && typeof t.data.bought !== "string");
    const off = n.world.things.list.filter((t) => t.where !== "away" && !onFelt(t));
    expect(own.length, "things of the table's own on the felt").toBeGreaterThan(20);
    expect(own.some((t) => t.kind === "stack"), "the money is of them").toBe(true);
    expect(before.some((t) => t.kind === "house_card"), "the house card lies on the felt").toBe(true);
    for (const word of [undefined, null, 7, "bare", {}, { bare: false }, { bare: 1 }, { bare: "true", rows: 5 }] as unknown[]) {
      if (word !== undefined) (n.world.shop as Word).show = word;
      n.step(1);
      expect(own.filter((t) => t.where === "away").map((t) => t.id), JSON.stringify(word)).toEqual([]);
    }
    (n.world.shop as Word).show = { bare: true };
    n.step(1);
    expect(own.filter((t) => t.where !== "away").map((t) => t.id), "of the table's own, still on the felt").toEqual([]);
    expect(before.filter((t) => t.kind === "house_card").map((t) => t.where)).toEqual(["table"]);
    expect(bought.where, "a bought thing").toBe("table");
    expect(off.filter((t) => t.where === "away").map((t) => t.id), "what did not lie on the felt").toEqual([]);
    // The word is absent again: 120 ticks on nothing of them is back.
    n.step(120);
    expect(own.filter((t) => t.where !== "away").map((t) => t.id), "back on the felt 120 ticks on").toEqual([]);
  });

  it("rows: each of the eighteen is made on that step with a serve's ids, the player's, its order's word and step, at rest about its row's place in the row's turn, on no way; 120 ticks on none has moved", () => {
    const n = night();
    n.step(3);
    const items = Object.keys(BOUGHT);
    expect(items.length).toBe(18);
    // Four rows on a bare felt, far enough apart for the widest (the shop's places are the shop's: these are this test's).
    const rows = items.map((item, i) => ({ uid: `show.${i + 1}`, item, p: [-0.36 + (i % 5) * 0.18, restY(item), -0.3 + Math.floor(i / 5) * 0.2] as Vec3, yaw: i % 2 === 0 ? 0 : 0.5 }));
    const madeBefore = n.world.things.list.length;
    (n.world.shop as Word).show = { bare: true, rows };
    n.step(1);
    const at: Record<string, number[]> = {};
    let made = 0;
    for (const r of rows) {
      const count = BOUGHT[r.item]!.count;
      const ids = boughtIds(r.uid, count);
      expect(ids.length).toBe(count);
      ids.forEach((id, k) => {
        const t = n.world.things.list.find((x) => x.id === id);
        expect(t, `${r.item}: ${id}`).toBeDefined();
        if (!t) return;
        made++;
        const step = memberStep(r.item, k, r.yaw);
        expect(t.kind).toBe(BOUGHT[r.item]!.kind);
        expect(t.owner).toBe("You");
        expect(t.heldBy).toBe(null);
        expect(t.where).toBe("table");
        expect(t.data.bought).toBe(r.uid);
        expect(t.data.item).toBe(r.item);
        expect(t.data.orderN).toBe(k);
        expect(t.data.orderOf).toBe(count);
        expect(t.data.path === true, `${id} on a way`).toBe(false);
        expect(t.v).toEqual([0, 0, 0]);
        expect(t.q).toEqual(landingQ(r.yaw));
        expect(Math.abs(t.p[0] - (r.p[0] + step[0])) * 1000, `${id} x, mm`).toBeLessThan(0.001);
        expect(Math.abs(t.p[1] - r.p[1]) * 1000, `${id} y, mm`).toBeLessThan(0.001);
        expect(Math.abs(t.p[2] - (r.p[2] + step[1])) * 1000, `${id} z, mm`).toBeLessThan(0.001);
        expect(t.p).not.toBe(r.p);
        at[id] = [...t.p];
      });
    }
    // 2 dice and 3 darts: 21 things of 18 orders, and nothing else was made.
    expect(made).toBe(21);
    expect(n.world.things.list.length - madeBefore).toBe(21);
    // Several of one buy lie side by side about the row's place: its middle is theirs.
    const dice = boughtIds("show.5", 2).map((id) => at[id]!);
    expect(items[4]).toBe("dice");
    expect(Math.abs((dice[0]![0]! + dice[1]![0]!) / 2 - rows[4]!.p[0]) * 1000).toBeLessThan(0.001);
    expect(Math.hypot(dice[0]![0]! - dice[1]![0]!, dice[0]![2]! - dice[1]![2]!)).toBeGreaterThan(kindOf("die").size[0]);
    n.step(120);
    const moved: string[] = [];
    for (const id of Object.keys(at)) {
      const t = n.world.things.list.find((x) => x.id === id)!;
      const far = Math.hypot(t.p[0] - at[id]![0]!, t.p[1] - at[id]![1]!, t.p[2] - at[id]![2]!) * 1000;
      if (far > 0.5 || t.where !== "table") moved.push(`${id} ${far.toFixed(2)} mm ${t.where}`);
    }
    expect(moved, "things that moved over 0.5 mm in 120 ticks, or left the table").toEqual([]);
  });

  it("in a whole night (night.first, seed 2, the list read) the word written before tick 60: the felt is bared and the row's thing lies there; the night steps 600 ticks on and throws nothing, the thing where it was made", async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const w = n.engine.world;
    while (w.tick < 60) n.engine.step(1);
    const P: Vec3 = [0.2, restY("boombox"), -0.1];
    (w.shop as Word).show = { bare: true, rows: [{ uid: "show.1", item: "boombox", p: P, yaw: 0.3 }] };
    n.engine.step(1);
    delete (w.shop as Word).show;
    const box = w.things.list.find((t) => t.id === "show.1");
    expect(box?.kind).toBe("boombox");
    expect(w.things.list.filter((t) => t.kind === "stack" && onFelt(t)).length, "stacks left lying on the felt").toBe(0);
    expect(w.things.list.filter((t) => t.kind === "house_card" && onFelt(t)).length).toBe(1);
    for (let i = 0; i < 600; i++) n.engine.step(1);
    expect(box!.where).toBe("table");
    expect(Math.hypot(box!.p[0] - P[0], box!.p[1] - P[1], box!.p[2] - P[2]) * 1000, "the boombox from its place 600 ticks on, mm").toBeLessThan(0.5);
  }, 120_000);

  it("a row that names each thing's own place (at, the shop's word of 6:27 PM MT) has each thing there: three darts 32 mm apart on from p; an at of another count, or with a place that is no three finite numbers, is not read and p is the order's middle", () => {
    const n = night();
    n.step(3);
    const y = restY("darts");
    const P: Vec3 = [-0.1, y, 0.2];
    const AT: Vec3[] = [[-0.1, y, 0.2], [-0.068, y, 0.2], [-0.036, y, 0.2]];
    (n.world.shop as Word).show = {
      bare: true,
      rows: [
        { uid: "bought.914", item: "darts", kind: "dart", p: P, yaw: 0, at: AT },
        { uid: "bought.915", item: "darts", p: [0.2, y, 0.2], yaw: 0, at: AT.slice(0, 2) },
        { uid: "bought.916", item: "darts", p: [0.2, y, -0.2], yaw: 0, at: [AT[0], [0, Number.NaN, 0], AT[2]] },
      ],
    };
    n.step(1);
    const of = (uid: string) => boughtIds(uid, 3).map((id) => n.world.things.list.find((t) => t.id === id)!);
    const named = of("bought.914");
    expect(named.map((t) => t?.kind)).toEqual(["dart", "dart", "dart"]);
    named.forEach((t, k) => {
      expect(t.p).toEqual(AT[k]);
      expect(t.p).not.toBe(AT[k]);
      // Its step is from the three's own middle, the second dart.
      expect(Math.abs(Number(t.data.stepX) - (AT[k]![0] - AT[1]![0])) * 1000).toBeLessThan(0.001);
      expect(Number(t.data.stepZ)).toBe(0);
    });
    for (const [uid, x, z] of [["bought.915", 0.2, 0.2], ["bought.916", 0.2, -0.2]] as [string, number, number][]) {
      const three = of(uid);
      expect(three.every(Boolean), uid).toBe(true);
      three.forEach((t, k) => {
        const step = memberStep("darts", k, 0);
        expect(Math.abs(t.p[0] - (x + step[0])) * 1000, `${uid} ${k} x, mm`).toBeLessThan(0.001);
        expect(Math.abs(t.p[2] - (z + step[1])) * 1000, `${uid} ${k} z, mm`).toBeLessThan(0.001);
      });
    }
  });

  it("a row is not read when its uid has things already, its item is not sold, or its place or turn is no finite number; a good row beside them is read, and is not made twice", () => {
    const n = night();
    n.step(3);
    const lying = makeThing(n.world.things, "ball", [0.1, restY("ball"), 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "ball" } });
    n.step(10);
    const P: Vec3 = [0.2, restY("lighter"), -0.2];
    const count = () => n.world.things.list.length;
    const had = count();
    for (const rows of [
      [{ uid: "bought.1", item: "lighter", p: P, yaw: 0 }],
      [{ uid: "show.1", item: "piano", p: P, yaw: 0 }],
      [{ uid: "show.1", item: "lighter", p: [0.2, Number.NaN, -0.2], yaw: 0 }],
      [{ uid: "show.1", item: "lighter", p: [0.2, 0.9], yaw: 0 }],
      [{ uid: "show.1", item: "lighter", p: P, yaw: Number.POSITIVE_INFINITY }],
      [{ uid: "show.1", item: "lighter", p: P }],
      [{ uid: "", item: "lighter", p: P, yaw: 0 }],
      [{ uid: 7, item: "lighter", p: P, yaw: 0 }],
      [null, 7, "show.1"],
      "show.1",
    ] as unknown[]) {
      (n.world.shop as Word).show = { rows };
      n.step(1);
      expect(count(), JSON.stringify(rows)).toBe(had);
      expect(lying.where, JSON.stringify(rows)).toBe("table");
    }
    (n.world.shop as Word).show = { rows: [null, { uid: "show.1", item: "piano", p: P, yaw: 0 }, { uid: "show.2", item: "lighter", p: P, yaw: 0 }] };
    n.step(1);
    expect(count()).toBe(had + 1);
    expect(n.world.things.list.some((t) => t.id === "show.2" && t.kind === "lighter")).toBe(true);
    // With no `bare` nothing of the table's own went.
    expect(n.world.things.list.some((t) => t.kind === "stack" && t.where === "table")).toBe(true);
    (n.world.shop as Word).show = { rows: [{ uid: "show.2", item: "lighter", p: P, yaw: 0 }] };
    n.step(1);
    expect(count()).toBe(had + 1);
  });
});
