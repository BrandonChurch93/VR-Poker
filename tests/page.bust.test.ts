// B8947: play from a full purse to the keys offer on the live desktop page. Only the clock
// is accelerated. The deck, money, controls, opponents, farewell and restart are the game's.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Page } from "playwright-core";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
// @ts-expect-error JS helper shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error JS helper shared with the tools
import { freePort } from "../tools/lib/page.mjs";

type Live = Window & {
  vrPoker: { ready: Promise<unknown>; seated(): boolean; state(): World; step(n: number): World; mouseAt(p: [number, number, number]): [number, number] };
  record(w: World): void; events: string[]; writes: number;
  lostAt?: number; dealerHasRingAt?: number;
};
let server: ViteDevServer;
let port: number;
beforeAll(async () => {
  port = await freePort();
  server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
  await server.listen();
}, 120_000);
afterAll(async () => {
  if (server?.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
  await server?.close();
});

const sit = async (page: Page) => {
  await page.click("#sit");
  await page.waitForFunction(() => (window as unknown as Live).vrPoker.seated() && document.body.dataset.page === "seated");
};

// Stop at the very next decision, settlement or end. Passing the offer without a key
// press must not make the player stake the keys. A missed key must not be tried again.
const next = (page: Page, until: "decision" | "settlement" | "end" = "decision") =>
  page.evaluate((until) => {
    const api = (window as unknown as Live).vrPoker;
    for (let i = 0; i < 8000; i++) {
      const w = api.step(1);
      (window as unknown as Live).record(w);
      const { view, pending, over } = w.game;
      if (!view || w.hands.autoplay || !api.seated() || w.mode !== "live") throw Error("Lost the player's live seat");
      if (over || (until !== "end" && view.nightOver) || (until === "decision" && pending?.actor === "You")) {
        const ring = w.things.list.find(t => t.kind === "keys")!;
        const { lostAt, dealerHasRingAt } = window as unknown as Live;
        return {
          tick: w.tick, hand: view.handNumber, bank: view.seats.You.dollars, keys: view.player.hasKeys,
          what: pending?.what, keysHand: view.keysHand, reason: view.nightEndReason, over,
          nights: w.talk.memory.nightsPlayed, bust: w.talk.memory.lastNightBust,
          ring: { owner: ring.owner, p: ring.p, spot: ring.data.spot ?? null, lostAt, dealerHasRingAt },
        };
      }
    }
    throw Error("No " + until + " within 8000 ticks");
  }, until);

const aim = async (page: Page, target: "keys" | "card" | "stack" | [number, number]) => {
  const point = await page.evaluate(({ target, felt }) => {
    const api = (window as unknown as Live).vrPoker;
    const things = api.state().things.list;
    const row = things.filter(t => t.kind === "card" && t.owner === "You" && t.data.spot === "row");
    const [x, y] = api.mouseAt(target === "keys" ? things.find(t => t.kind === "keys")!.p
      : target === "card" ? row[Math.floor(row.length / 2)]!.p
      : target === "stack" ? things.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
        .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0]!.p
      : [target[0], felt, target[1]]);
    const box = document.querySelector("#view")!.getBoundingClientRect();
    const u = box.left + (1 + x) * box.width / 2;
    const v = box.top + (1 - y) * box.height / 2;
    return { u, v, hit: document.elementFromPoint(u, v)?.id };
  }, { target, felt: config.seat.tableHeightM });
  expect(point.hit).toBe("view");
  await page.mouse.move(point.u, point.v, { steps: 5 });
};

const watchKeys = (page: Page, ticks: number) => page.evaluate((ticks) => {
  const api = (window as unknown as Live).vrPoker;
  let w = api.state();
  let stakes = 0;
  let tookKeys = false;
  let firstRest: number[] | undefined;
  for (let i = 0; i < ticks; i++) {
    w = api.step(1);
    (window as unknown as Live).record(w);
    if (w.hands.autoplay || !api.seated()) throw Error("Lost human control");
    if (w.hands.moves.some(m => m.do === "stake_keys")) stakes++;
    if (w.hands.left.holds === "keys" || w.hands.right.holds === "keys") tookKeys = true;
    if (!firstRest && w.game.view?.stage === "keys_offer") {
      const ring = w.things.list.find(t => t.kind === "keys")!;
      if (ring.where === "table" && !ring.heldBy && !ring.data.path && ring.asleep) firstRest = [...ring.p];
    }
  }
  const k = w.things.list.find(t => t.kind === "keys")!;
  return { tick: w.tick, held: k.heldBy, tookKeys, asleep: k.asleep, radius: Math.hypot(k.p[0], k.p[2]), stakes,
    firstRest, p: k.p, owner: k.owner, spot: k.data.spot ?? null,
    grips: [w.hands.left.holds, w.hands.right.holds], pot: w.game.view!.potDollars,
    stage: w.game.view!.stage, keys: w.game.view!.player.hasKeys, pending: w.hands.reading.some(m => m.input.do === "stake_keys") };
}, ticks);

const carryKeys = async (page: Page) => {
  await aim(page, "keys");
  await watchKeys(page, 20);
  await page.mouse.down();
  expect(await watchKeys(page, 92)).toMatchObject({ held: "left", stakes: 0 });
  await aim(page, [0, 0.1]);
  expect(await watchKeys(page, 135)).toMatchObject({ held: "left", stakes: 0 });
};

const expectRingHome = async (page: Page) => {
  const ring = await watchKeys(page, 0);
  expect(ring).toMatchObject({ owner: "You", held: null, asleep: true, keys: true, spot: null });
  expect(Math.hypot(ring.p[0] + 0.39, ring.p[2] - 0.2)).toBeLessThan(0.001);
};

// B8974: same pointer press on the ring, first staked in the middle, then won back at home.
const pressKeys = async (page: Page) => {
  await aim(page, "keys");
  await watchKeys(page, 20);
  await page.mouse.down();
  const grip = await watchKeys(page, 120);
  if (grip.held) {
    await aim(page, [-0.29, 0.33]);
    await watchKeys(page, 60);
  }
  await page.mouse.up();
  expect(await watchKeys(page, 160)).toMatchObject({ held: null, stakes: 0 });
  return grip;
};

const play = async (seed: number, choice: (page: Page, offerTick: number) => Promise<void>, secondShow?: (page: Page) => Promise<void>) => {
  const { page, close, consoleLines }: { page: Page; close(): Promise<void>; consoleLines: string[] } = await launch({ frameLimit: true });
  try {
    page.setDefaultTimeout(120_000);
    await page.addInitScript(() => {
      const live = window as unknown as Live;
      const set = Storage.prototype.setItem;
      live.writes = 0;
      Storage.prototype.setItem = function (k: string, v: string) {
        set.call(this, k, v);
        if (this === localStorage && k === "vr-poker.memory") live.writes++;
      };
      live.events = [];
      let total = 800, night = 1;
      live.record = w => {
        const view = w.game.view!;
        if (night !== view.nightNumber) { night = view.nightNumber; total = 800; }
        for (const e of w.game.happenings) {
          if (e.kind === "keys_lost") live.lostAt = w.tick;
          if (e.kind === "man_tops_up") {
            total += e.dollars;
            live.events.push(e.man + " adds " + e.dollars);
          } else if (e.kind === "ante_paid" && night === 2 && e.seat === "You") live.events.push("ante " + e.dollars);
          else if (e.kind === "keys_matched") live.events.push(e.man + " matches " + e.dollars);
          else if (e.kind.startsWith("keys_") || e.kind === "night_ended" || e.kind === "move_refused") live.events.push(e.kind);
        }
        if (live.lostAt !== undefined && live.dealerHasRingAt === undefined) {
          const ring = w.things.list.find(t => t.kind === "keys")!;
          if (ring.owner === "Sal" && !ring.data.path && ring.asleep && ring.where === "table" && ring.p[2] < -0.2) {
            live.dealerHasRingAt = w.tick;
          }
        }
        if (view.totalDollars !== total) throw Error("Money changed without a top-up at " + w.tick);
      };
    });
    await page.goto(`http://127.0.0.1:${port}/?seed=${seed}&w=384&h=216`);
    await page.waitForFunction(() => (window as unknown as Live).vrPoker?.ready);
    await page.evaluate(() => (window as unknown as Live).vrPoker.ready);
    await sit(page);
    // The tie seed runs out on its third hand. All three seeds keep all five cards.
    const hands = seed === 38139 ? ["bdbbs", "bbdbbs", "ds"] : ["bbdbbs", "bbdbbs"];
    for (const [index, keys] of hands.entries()) {
      const hand = index + 1;
      const ante = await next(page);
      expect(ante).toMatchObject({ hand, what: "ante", bank: seed === 38139 ? [200, 110, 10][index] : hand === 1 ? 200 : 100, keys: true, nights: 0 });
      await page.keyboard.press("a");
      for (const key of keys) {
        const at = await next(page);
        expect(at).toMatchObject({ hand, what: key === "b" ? "turn" : key === "d" ? "draw" : "show", keysHand: false });
        if (secondShow && hand === 2 && key === "s") await secondShow(page);
        else await page.keyboard.press(key);
      }
    }
    const offer = await next(page);
    expect(offer).toMatchObject({ hand: hands.length + 1, what: "stake_keys", keysHand: true, bank: 0, keys: true, over: false, nights: 0 });
    await choice(page, offer.tick);
    expect(consoleLines.filter((line) => /^(pageerror|error):/.test(line))).toEqual([]);
  } finally {
    await close();
  }
};

describe("a natural bust at the desktop table", () => {
  it("stakes on a second drop, survives a tie, loses once and pays the next night's ante by hand", async () => {
    await play(38139, async page => {
      await aim(page, "keys");
      await watchKeys(page, 20);
      await page.mouse.down();
      expect(await watchKeys(page, 92)).toMatchObject({ held: "left", stakes: 0 });
      await aim(page, [-0.29, 0.33]);
      await watchKeys(page, 60);
      await page.mouse.up();
      expect(await watchKeys(page, 160)).toMatchObject({ stage: "keys_offer", held: null, keys: true, stakes: 0, pending: false });
      await carryKeys(page);
      expect(await watchKeys(page, 75)).toMatchObject({ held: "left", keys: true, stakes: 0, pending: false });
      await page.mouse.up();
      const stake = await watchKeys(page, 198);
      expect(stake).toMatchObject({ held: null, keys: false, owner: null, spot: "pot", stakes: 1 });
      // The second release is the stake, not any earlier destination saved on the object.
      expect(stake.firstRest).toEqual(stake.p);
      for (let deal = 0; deal < 2; deal++) {
        expect(await next(page)).toMatchObject({ hand: 4, what: "draw", keysHand: true, keys: false, bank: 0,
          ring: { p: stake.p, owner: null, spot: "pot" } });
        expect(await pressKeys(page)).toMatchObject({ held: null, tookKeys: false, keys: false, stakes: 0, pot: 150, p: stake.p });
        await page.keyboard.press("Space");
        await watchKeys(page, 120);
        expect(await next(page)).toMatchObject({ hand: 4, what: "show", keysHand: true, keys: false });
        await aim(page, "card");
        await watchKeys(page, 20);
        await page.mouse.down();
        expect((await watchKeys(page, 92)).grips).toContain("fan.You");
        await page.keyboard.press("f");
        await watchKeys(page, 80);
        await page.keyboard.press("f");
        await watchKeys(page, 135);
        await page.mouse.up();
        await watchKeys(page, 100);
      }
      expect(await next(page)).toMatchObject({ reason: "lost_keys_hand", keys: false, over: false, bank: 0, nights: 1, bust: true });
      const end = await next(page, "end");
      expect(end).toMatchObject({ reason: "lost_keys_hand", over: true, nights: 1, ring: { owner: "Sal", spot: null } });
      expect(end.ring.dealerHasRingAt).toBeGreaterThan(end.ring.lostAt!);
      expect(end.ring.dealerHasRingAt).toBeLessThan(end.tick);
      expect(end.ring.p[2]).toBeLessThan(-0.2);
      console.log("mouse keys, tie then loss", { stake: stake.p, end: end.tick, ...end.ring });
      await page.waitForFunction(() => !(window as unknown as Live).vrPoker.seated() && document.body.dataset.page === "first");
      await sit(page);
      const fresh = await page.evaluate(() => {
        const { vrPoker, events, writes } = window as unknown as Live;
        const w = vrPoker.state();
        return { night: w.game.view!.nightNumber, grips: [w.hands.left.holds, w.hands.right.holds],
          keys: w.things.list.filter(t => t.kind === "keys").map(t => [t.id, t.where, t.heldBy]),
          held: w.things.list.filter(t => t.heldBy === "left" || t.heldBy === "right").map(t => t.id),
          saved: JSON.parse(localStorage.getItem("vr-poker.memory")!).nightsPlayed, writes, events };
      });
      expect(fresh).toEqual({ night: 2, grips: [null, null], keys: [["keys", "table", null]], held: [], saved: 1, writes: 1,
        events: ["keys_offered", "keys_staked", "Donnie matches 50", "Vince matches 50", "Sal matches 50",
          "keys_hand_tied", "keys_lost", "night_ended"] });
      expect(await next(page)).toMatchObject({ hand: 1, what: "ante", bank: 200, keys: true, nights: 1 });
      await expectRingHome(page);
      await aim(page, "stack");
      await watchKeys(page, 20);
      await page.mouse.down();
      expect((await watchKeys(page, 92)).grips.some(Boolean)).toBe(true);
      await aim(page, [0, 0.1]);
      await watchKeys(page, 135);
      await page.mouse.up();
      await watchKeys(page, 160);
      expect(await next(page)).toMatchObject({ hand: 1, what: "turn", bank: 190, keys: true, nights: 1, over: false });
      expect(await pressKeys(page)).toMatchObject({ tookKeys: true, keys: true, stakes: 0 });
      expect(await page.evaluate(() => {
        const { writes, events, vrPoker } = window as unknown as Live;
        const w = vrPoker.state();
        return { writes, events, count: w.things.list.filter(t => t.kind === "keys").length, bank: w.game.view!.seats.You.dollars };
      })).toEqual({ writes: 1, events: [...fresh.events, "ante 10"], count: 1, bank: 190 });
    });
  }, 300_000);

  it("a mouse drop before Sal's offer is not a stake; a fresh release during it is", async () => {
    // B8966, seed 5: up at 16042, free at 16070, asleep by 16088, offer 16113.
    // Before the fix the page staked at 16147 without another input.
    await play(5, async (page) => {
      expect(await watchKeys(page, 200)).toMatchObject({ stage: "keys_offer", keys: true, stakes: 0, pending: false });
      await carryKeys(page);
      await page.mouse.up();
      expect(await watchKeys(page, 200)).toMatchObject({ keys: false, stakes: 1, held: null });
    }, async (page) => {
      await carryKeys(page);
      await page.keyboard.press("s");
      expect(await watchKeys(page, 1380)).toMatchObject({ stage: "none", held: "left" });
      await page.mouse.up();
      const early = await watchKeys(page, 46);
      expect(early).toMatchObject({ stage: "none", held: null, asleep: true, stakes: 0, pending: true });
      expect(early.radius).toBeLessThan(0.16);
    });
  }, 300_000);

  it("leaving the keys alone keeps them, finishes the farewell seated and starts night two on Sit down", async () => {
    await play(5, async (page, offerTick) => {
      const farewell = await next(page, "settlement");
      expect(farewell.tick - offerTick).toBe(config.game.keysHoldSeconds * config.clock.tickHz);
      expect(farewell).toMatchObject({ reason: "kept_keys", keys: true, over: false, bank: 0, nights: 1, bust: true });
      const end = await next(page, "end");
      expect(end).toMatchObject({ reason: "kept_keys", over: true, nights: 1 });
      expect(end.tick).toBeGreaterThan(farewell.tick);
      await page.waitForFunction(() => !(window as unknown as Live).vrPoker.seated() && document.body.dataset.page === "first");
      await sit(page);
      const fresh = await page.evaluate(() => {
        const w = (window as unknown as Live).vrPoker.state();
        return { tick: w.tick, night: w.game.view?.nightNumber, nights: w.talk.memory.nightsPlayed, bank: w.game.view?.seats.You.dollars,
          over: w.game.over, reason: w.game.view?.nightEndReason, autoplay: w.hands.autoplay };
      });
      expect(fresh).toMatchObject({ night: 2, nights: 1, bank: 200, over: false, reason: null, autoplay: false });
      expect(fresh.tick).toBeLessThan(end.tick);
      await page.waitForFunction((tick) => (window as unknown as Live).vrPoker.state().tick > tick, fresh.tick);
    });
  }, 300_000);

  it.each(["left", "right"] as const)("Y takes the keys once from the %s hand, even before button-up", async side => {
    await play(side === "left" ? 5 : 96, async page => {
      const pick = async () => {
        await aim(page, "keys");
        await watchKeys(page, 20);
        await page.mouse.down();
        return watchKeys(page, 92);
      };
      expect(await pick()).toMatchObject({ held: "left", keys: true, stakes: 0 });
      if (side === "right") {
        await aim(page, [0.29, 0.33]);
        await watchKeys(page, 95);
        await page.mouse.up();
        expect(await watchKeys(page, 195)).toMatchObject({ held: null, keys: true, stakes: 0 });
        await page.keyboard.press("Tab");
        await watchKeys(page, 10);
        expect(await pick()).toMatchObject({ held: "right", keys: true, stakes: 0 });
      }
      await page.keyboard.press("y");
      const handoff = await page.evaluate(() => {
        const api = (window as unknown as Live).vrPoker;
        const starts = new Set<unknown>();
        let staked = 0;
        for (let tick = 0; tick < 150; tick++) {
          const w = api.step(1);
          (window as unknown as Live).record(w);
          const keys = w.things.list.filter(t => t.kind === "keys");
          if (w.hands.autoplay || keys.length !== 1 || w.game.view!.player.hasKeys) throw Error("Not one human stake");
          if (w.game.happenings.some(e => e.kind === "keys_staked")) staked++;
          if (keys[0]!.data.path) starts.add(keys[0]!.data.pathT0);
          // The event is consumed by the table on its very next tick.
          if (tick && (keys[0]!.heldBy || w.hands.left.holds || w.hands.right.holds)) throw Error("Stale grip at " + w.tick);
        }
        const k = api.state().things.list.find(t => t.kind === "keys")!;
        return { staked, paths: starts.size, spot: k.data.spot, owner: k.owner, asleep: k.asleep, p: k.p };
      });
      expect(handoff).toMatchObject({ staked: 1, paths: 1, spot: "pot", owner: null, asleep: true });
      expect(Math.hypot(handoff.p[0], handoff.p[2])).toBeLessThan(0.16);
      await page.mouse.up();
      expect(await watchKeys(page, 180)).toMatchObject({ held: null, tookKeys: false, stakes: 0, keys: false,
        owner: null, spot: "pot", p: handoff.p });
      expect(await next(page)).toMatchObject({ hand: 3, what: "draw", keysHand: true, keys: false, bank: 0 });
      const matches = await page.evaluate(() => (window as unknown as Live).events);
      expect(matches).toEqual(["keys_offered", "keys_staked", "Donnie matches 50", "Vince matches 50",
        ...(side === "left" ? ["Sal adds 200"] : []), "Sal matches 50"]);
      expect(await page.evaluate(() => (window as unknown as Live).vrPoker.state().things.list.find(t => t.kind === "keys")!.p)).toEqual(handoff.p);
      expect(await pressKeys(page)).toMatchObject({ held: null, tookKeys: false, keys: false, stakes: 0 });
      if (side === "right") {
        await page.keyboard.press("d");
        expect(await next(page)).toMatchObject({ what: "show" });
        await page.keyboard.press("s");
        expect(await next(page)).toMatchObject({ what: "ante", keys: true, bank: 150 });
        await expectRingHome(page);
        expect(await pressKeys(page)).toMatchObject({ tookKeys: true, keys: true, stakes: 0 });
      }
    });
  }, 300_000);

  it("Y stakes the keys, winning returns them and the next ordinary ante spends only one stack", async () => {
    await play(96, async (page) => {
      await page.keyboard.press("y");
      expect(await next(page)).toMatchObject({ hand: 3, what: "draw", keysHand: true, keys: false, bank: 0 });
      expect(await pressKeys(page)).toMatchObject({ held: null, tookKeys: false, keys: false, stakes: 0 });
      await page.keyboard.press("d");
      expect(await next(page)).toMatchObject({ hand: 3, what: "show", keysHand: true, keys: false });
      await page.keyboard.press("s");
      expect(await next(page)).toMatchObject({ hand: 4, what: "ante", bank: 150, keys: true, keysHand: false, nights: 0, over: false });
      await expectRingHome(page);
      expect(await pressKeys(page)).toMatchObject({ held: "left", tookKeys: true, keys: true, stakes: 0 });
      await page.keyboard.press("a");
      expect(await next(page)).toMatchObject({ hand: 4, what: "turn", bank: 140, keys: true, nights: 0, over: false });
    });
  }, 300_000);
});
