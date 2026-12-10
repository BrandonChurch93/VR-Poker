// THE FRAME'S WHOLE COUNT ON A HEAVY SNAP, ROUGH TIER (the lead's B5850 (1), (2) and (4), Dec 10, 2026).
//
// THE BAR, AS THE LEAD RULED IT (B5850 (1)): "the bar counts every draw the renderer makes in a frame, the scene's
// and the lens's part together, and the grade's quad with them wherever the game's own path makes one." The bar is
// config budgets.rough (no new number). The flat page's own path draws the grade's quad to the canvas (STATED from
// src/capture/api.ts and src/core/sampler.ts). The page's own count of a frame is the eye's draw and that quad:
// MEASURED Dec 10 on the scratch merge 46008707, one draw and 2 triangles more than the scene's two hooks count
// between them. The lens's part is not in the page's count: the drawer hands the renderer's count back after it.
// The still's count here (tests/shop.printpicture.rows.ts, `shot`) is the renderer's own after the still, so it is
// the page's count: the row holds that the two agree, and adds the lens's part as its own hooks count it.
//
// THE NIGHT. A row could not reach the frame first read over the bar (tick 2224 of an 8-snap night: about 130 s
// in the page against the 30,000 ms limit, which is not touched). This night reaches a frame over the bar on its
// one snap's first frame, with 2 stills: the test's own preset and seed; the camera bought on tick 30; the flare,
// the firecrackers, the extinguisher, the bottle rocket, the darts, the whiskey bottle, the lighter and a glass
// bought 180 ticks apart from tick 40; the flare struck on tick 620; the right hand given the camera on tick 420
// and raised on tick 480; the snap pressed on tick 1456. THE POSE IS MADE UP: a scripted wrist, no player's pose.
// With the camera lying on the table the same snap's frames read 100 by this count and none over (MEASURED Dec 10,
// scratch, /tmp/fg/lv/heavy29d.log); held, the first frame read 101 (heavy29e.log).
//
// NOT ON NOTHING: each still is of the tick asked for; the snap's frame holds the snap's one row, the camera's
// thing in the right hand, the flare burning, and a part of the lens's draw counted by this file's own hooks.
//
// NO MEND IS MADE HERE (the lead's B5732 (2)). The row is written to be seen failing.
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { PER, PRESET, SIZE, SNAP, frameOf, load, shot } from "./shop.printpicture.rows";
import type { Page, Script, Shot } from "./shop.printpicture.rows";

const T = 1456;
const GAP = 180;
const BOUGHT = ["flare", "firecrackers", "extinguisher", "bottle_rocket", "darts", "whiskey_bottle", "lighter", "glass"] as const;
const STRIKE = `shop.use:${JSON.stringify({ item: "flare", kind: "strike" })}`;
const script: Script = [
  { tick: 30, presses: ["shop.buy:camera"] },
  ...BOUGHT.map((id, i) => ({ tick: 40 + GAP * i, presses: [`shop.buy:${id}`] })),
  { tick: 420, right: { wrist: { p: [0.21, 0.787, 0.22], q: [0, 0, 0, 1] }, holds: "bought.1" } },
  { tick: 480, right: { wrist: { p: [0.15, 1.05, 0.55], q: [0, 0.7071068, 0, 0.7071068] } } },
  { tick: 620, presses: [STRIKE] },
  { tick: T, presses: [SNAP] },
].sort((a, b) => a.tick - b.tick);

/** The page's own count of the frame it drew last: the eye's draw and whatever else its own path draws to the canvas. */
const pageCount = (page: Page): Promise<{ calls: number; triangles: number }> =>
  page.evaluate(async () => {
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    const st = (window as any).vrPoker.stats();
    return { calls: Number(st.calls), triangles: Number(st.triangles) };
  }, null);

describe("the frame's whole count on a heavy held snap, rough tier (the lead's B5850: the scene's draws, the lens's part and the grade's quad together)", () => {
  const budget = config.budgets.rough;
  let page: Page | null = null;
  let close: (() => Promise<void>) | null = null;
  afterAll(async () => {
    if (close) await close();
  });

  it("not on nothing: the page opens on the rough tier and takes the night's script", async () => {
    const opened = await openPage({ ...SIZE, tier: "rough", seed: config.seed, query: { preset: PRESET } });
    close = opened.close;
    page = opened.page as Page;
    await load(page, script, T + 20);
    expect(page).not.toBeNull();
  });

  it(`the snap's first frame (tick ${T + PER}), the camera held: the page's own count of the frame and the lens's part on it are together no more than budgets.rough (${budget.drawCalls} draws, ${budget.triangles} triangles)`, async () => {
    expect(page, "the page of the row before").not.toBeNull();
    const shots: { s: Shot; page: { calls: number; triangles: number } }[] = [];
    for (const tick of [T, T + PER]) {
      const s = await shot(page!, { frame: frameOf(tick) }, null);
      shots.push({ s, page: await pageCount(page!) });
    }
    const [before, snap] = shots;
    // Not on nothing.
    expect([before.s.tick, snap.s.tick], "each still is of its own tick").toEqual([T, T + PER]);
    expect(before.s.lens.renders, "no part of a lens's draw on the frame before the snap's").toBe(0);
    expect(snap.s.rows.map((r) => r.tick), "the snap's frame holds the snap's one row").toEqual([T]);
    expect(snap.s.holder, "the right hand holds the camera's thing").toBe("right");
    expect(snap.s.flare, "the flare burns on the snap's frame").not.toBeNull();
    expect(snap.s.flare!.since <= snap.s.tick && snap.s.tick < snap.s.flare!.until, `the flare burns from ${snap.s.flare!.since} until ${snap.s.flare!.until}`).toBe(true);
    expect(snap.s.renders, "the eye's draws of the scene in the still").toBe(1);
    expect(snap.s.lens.renders, "a part of the lens's draw fell on the snap's frame").toBe(1);
    // The count: the page's own (the eye's draw and the grade's quad) and the lens's part, as the still's hooks count it.
    expect({ calls: snap.s.calls, triangles: snap.s.triangles }, "the still's count of the snap's frame is the page's own count of it").toEqual(snap.page);
    const whole = { calls: snap.page.calls + snap.s.lens.calls, triangles: snap.page.triangles + snap.s.lens.triangles };
    console.log(
      `MEASURED rough, tick ${snap.s.tick}, the camera held (a made-up pose): the page's own count ${snap.page.calls} draws and ${snap.page.triangles} triangles (the still's count ${snap.s.calls} and ${snap.s.triangles}); ` +
        `the lens's part ${snap.s.lens.calls} draws and ${snap.s.lens.triangles} triangles; together ${whole.calls} draws and ${whole.triangles} triangles against ${budget.drawCalls} and ${budget.triangles}. ` +
        `The frame before (tick ${before.s.tick}): the page's own count ${before.page.calls} draws, no part.`,
    );
    expect.soft(whole.triangles, "triangles of the snap's frame, the page's count and the lens's part together").toBeLessThanOrEqual(budget.triangles);
    expect(whole.calls, "draws of the snap's frame, the page's count and the lens's part together").toBeLessThanOrEqual(budget.drawCalls);
  });
});

// THE SHOP'S SHARE ON THE SAME NIGHT, THE CAMERA LEFT ON THE TABLE (no made-up pose; the order of buys is made up).
//
// The bar is config budgets.rough.shares.shop.draws, read from the file, no new number. The count is the one
// tests/shop.flaredraws.browser.test.ts makes (the lead's B4000 (2a)): the renderer's count of the frame, less its
// count of the same frame drawn with every shape under a group whose name starts "shop." not seen; both passes are
// in it. The page's own measure read the shop's scene at 10 on tick 1456 and 13 on tick 1458 (MEASURED Dec 10,
// scratch, /tmp/fg/lv/heavy33b.log), and 2 more for the camera lying on the table, which that measure lays to the
// table and this count lays to the shop by its name.
//
// NO MEND IS MADE HERE. The row is written to be seen failing.
interface ShopCount { renderer: number; withoutShop: number; shop: number; shapes: { name: string; casts: boolean }[] }
const shopCount = (page: Page, tick: number): Promise<ShopCount> =>
  page.evaluate(
    async ({ frame }: { frame: number }) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const w = window as any;
      const v = w.vrPoker;
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const game = scene.getObjectByName("the game");
      const all: { o: any; mask: number; shop: boolean; name: string }[] = [];
      const walk = (o: any, path: string[], seen: boolean): void => {
        const here = seen && o.visible;
        const p = [...path, String(o.name ?? "")];
        if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) all.push({ o, mask: o.layers.mask, shop: p.some((x) => x.startsWith("shop.")), name: p.filter((x) => x.length > 0).slice(-2).join("/") });
        for (const c of o.children) walk(c, p, here);
      };
      for (const c of game.children) walk(c, [], game.visible);
      const draws = async (keep: (x: { shop: boolean }) => boolean): Promise<number> => {
        for (const x of all) x.o.layers.mask = keep(x) ? x.mask : 0;
        await v.still("eyes", frame);
        return Number(v.stats().calls);
      };
      const renderer = await draws(() => true);
      const withoutShop = await draws((x) => !x.shop);
      await draws(() => true);
      return { renderer, withoutShop, shop: renderer - withoutShop, shapes: all.filter((x) => x.shop).map((x) => ({ name: x.name, casts: x.o.castShadow === true })) };
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { frame: frameOf(tick) },
  );

describe("the shop's share of the frame's draws on the same night, the camera on the table, rough tier (config budgets.rough.shares.shop.draws)", () => {
  const share = config.budgets.rough.shares.shop.draws;
  const onTheTable: Script = script.filter((row) => !("right" in row));
  let page: Page | null = null;
  let close: (() => Promise<void>) | null = null;
  afterAll(async () => {
    if (close) await close();
  });
  const told = (tick: number, c: ShopCount): string =>
    `MEASURED rough, tick ${tick}, the camera on the table: the renderer counts ${c.renderer} draws, ${c.withoutShop} without the shop's shapes; the shop ${c.shop} against its share of ${share}. ` +
    `The shop's shapes seen, ${c.shapes.length} (a star: it casts a shadow): ${c.shapes.map((x) => x.name + (x.casts ? "*" : "")).join("; ")}.`;

  it("not on nothing: the page opens on the rough tier and takes the night's script with no held hand in it", async () => {
    expect(onTheTable.length, "the two rows of the held hand are left out").toBe(script.length - 2);
    const opened = await openPage({ ...SIZE, tier: "rough", seed: config.seed, query: { preset: PRESET } });
    close = opened.close;
    page = opened.page as Page;
    await load(page, onTheTable, T + 20);
    expect(page).not.toBeNull();
  });

  it(`the frame before the snap's (tick ${T}): the shop draws no more than its share of ${share}`, async () => {
    expect(page, "the page of the row before").not.toBeNull();
    const s = await shot(page!, { frame: frameOf(T) }, null);
    expect(s.tick, "the still is of its own tick").toBe(T);
    expect(s.holder, "no hand holds the camera's thing").toBeNull();
    expect(s.flare, "the flare burns").not.toBeNull();
    const c = await shopCount(page!, T);
    console.log(told(T, c));
    expect(c.shapes.length, "shapes of the shop are seen").toBeGreaterThan(0);
    expect(c.shop, `tick ${T}: the shop's draws`).toBeLessThanOrEqual(share);
  });

  it(`the snap's first frame (tick ${T + PER}): the shop draws no more than its share of ${share}`, async () => {
    expect(page, "the page of the row before").not.toBeNull();
    const s = await shot(page!, { frame: frameOf(T + PER) }, null);
    expect(s.tick, "the still is of its own tick").toBe(T + PER);
    expect(s.rows.map((r) => r.tick), "the snap's frame holds the snap's one row").toEqual([T]);
    expect(s.holder, "no hand holds the camera's thing").toBeNull();
    expect(s.flare, "the flare burns").not.toBeNull();
    const c = await shopCount(page!, T + PER);
    console.log(told(T + PER, c));
    expect(c.shapes.length, "shapes of the shop are seen").toBeGreaterThan(0);
    expect(c.shop, `tick ${T + PER}: the shop's draws`).toBeLessThanOrEqual(share);
  });

  // THE SAME SHARE ON THE FRAME'S FIRST DRAWING (the lead's B5883 (1) and (4): "The share counts every draw of the
  // frame's first drawing"). The row above counts on the frame drawn again, as the standing file does, and reads 1
  // under: the first print's field is drawn once on the frame the snap's row is first met (its program's making,
  // src/shop/printpicture3d.ts) and not when that frame is drawn again (MEASURED Dec 10, scratch,
  // /tmp/fg/lv/heavy35a.log: 97, 96, 96). Here the frame before is drawn, which forgets the row, and then the
  // snap's frame, which meets it first again: once with every shape seen, once with every shape under a "shop."
  // name not seen (shown or not at that time), and once more seen, which must read as the first.
  // NO MEND IS MADE HERE. The row is written to be seen failing.
  it(`the snap's first frame (tick ${T + PER}) on its first drawing: the shop draws no more than its share of ${share}`, async () => {
    expect(page, "the page of the row before").not.toBeNull();
    const c = await page!.evaluate(
      async ({ before, snap }: { before: number; snap: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        let scene = w.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const game = scene.getObjectByName("the game");
        const shop: { o: any; mask: number }[] = [];
        const walk = (o: any, inShop: boolean): void => {
          const here = inShop || String(o.name ?? "").startsWith("shop.");
          if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) shop.push({ o, mask: o.layers.mask });
          for (const child of o.children) walk(child, here);
        };
        walk(game, false);
        /** How many parts of a lens's draw the drawer has told of so far. */
        const partsLaid = (): number => ((w.vrPokerShop.printPictures().parts ?? []) as any[]).length;
        const first = async (seen: boolean): Promise<{ calls: number; tick: number; rows: number; parts: number }> => {
          await v.still("eyes", before);
          const rowsBefore = Number((v.state()?.shop?.prints ?? []).length);
          const partsBefore = partsLaid();
          for (const x of shop) x.o.layers.mask = seen ? x.mask : 0;
          await v.still("eyes", snap);
          for (const x of shop) x.o.layers.mask = x.mask;
          const tick = Number(v.state().tick);
          return { calls: Number(v.stats().calls), tick, rows: rowsBefore, parts: partsLaid() - partsBefore };
        };
        const all = await first(true);
        const without = await first(false);
        const again = await first(true);
        return { all, without, again, shapes: shop.length };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { before: frameOf(T), snap: frameOf(T + PER) },
    );
    console.log(
      `MEASURED rough, tick ${c.all.tick}, the camera on the table, the frame's first drawing: the renderer counts ${c.all.calls} draws, ${c.without.calls} without the shop's shapes (${c.shapes} shapes under a "shop." name), ` +
        `${c.again.calls} drawn first once more; the shop ${c.all.calls - c.without.calls} against its share of ${share}.`,
    );
    // Not on nothing.
    expect([c.all.tick, c.without.tick, c.again.tick], "each count is of the snap's first frame").toEqual([T + PER, T + PER, T + PER]);
    expect([c.all.rows, c.without.rows, c.again.rows], "the frame before holds no print's row: the snap's row is met first each time").toEqual([0, 0, 0]);
    expect([c.all.parts, c.without.parts, c.again.parts], "one part of the lens's draw is laid on each first drawing").toEqual([1, 1, 1]);
    expect(c.shapes, "shapes of the shop are there").toBeGreaterThan(0);
    expect(c.again.calls, "the frame met first once more reads as the first time").toBe(c.all.calls);
    expect(c.all.calls - c.without.calls, `tick ${T + PER}, first drawing: the shop's draws`).toBeLessThanOrEqual(share);
  });
});
