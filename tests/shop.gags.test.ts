// The shop's gags (src/shop/gags.ts): one for each event of script/shop_events.json, named by the event. The
// address's `gag=` and the presets `shop.<thing>` and `gag.<event>` play them. A gag is a row of presses given to
// a night, so what is read here is a whole night: the game, the shop and Talk together, from sitting down.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { readAddress, type Known } from "../src/core/address";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { EVENTS_WITH_NO_GAG, gagNames, handsOfPress, handsPress, isGag, presetOfGag, SHOP_GAGS, useOfPress, usePress } from "../src/shop/gags";
import { SHOP_EVENTS } from "../src/talk/data";

const hz = config.clock.tickHz;

/** A gag played through in a night of its own preset. */
const play = (name: string) => {
  const gag = SHOP_GAGS[name];
  const night = startNight({ preset: presetOfGag(name) });
  const startTick = night.engine.world.tick;
  /** moment → the tick its last line said so far ends on */
  const saidUntil = new Map<string, number>();
  const ticks = gag.seconds * hz;
  for (let t = 0; t < ticks; t++) {
    night.engine.step(1);
    for (const l of night.engine.world.talk.speaking) if (l.momentId) saidUntil.set(l.momentId, Math.max(saidUntil.get(l.momentId) ?? 0, l.endTick));
  }
  return { gag, night, startTick, saidUntil, endTick: startTick + ticks };
};

describe("the shop's gags", () => {
  it("there is one gag for each of the 125 events of script/shop_events.json, and it has the event's name", () => {
    expect(SHOP_EVENTS.length).toBe(125);
    expect(EVENTS_WITH_NO_GAG).toEqual([]);
    expect(gagNames()).toEqual(SHOP_EVENTS.map((e) => e.event));
    for (const name of gagNames()) expect(isGag(name)).toBe(true);
    expect(isGag("cigar")).toBe(false);
    expect(isGag("toString")).toBe(false);
  });

  it("each bought thing has the preset shop.<thing>, every other gag has gag.<event>, and each starts at tick 0 of a later night", () => {
    for (const it of SHOP_ITEMS) expect(gamePresets[`shop.${it.id}`]?.gag).toBe(`buy.${it.id}`);
    for (const name of gagNames()) {
      const preset = gamePresets[presetOfGag(name)];
      expect(preset, name).toBeTruthy();
      expect(preset.gag).toBe(name);
      expect(preset.seconds).toBe(SHOP_GAGS[name].seconds);
      expect(preset.reached).toBeUndefined();
      expect(preset.memory?.nightsPlayed).toBeGreaterThan(0);
    }
    // 18 things, 107 other events. The other presets under `shop.` are the card's plays by hand (`shop.card.<play>`,
    // src/shop/cardhands.ts), and there is nothing else under it.
    const underShop = Object.keys(gamePresets).filter((n) => n.startsWith("shop."));
    expect(underShop.filter((n) => !n.startsWith("shop.card.")).sort()).toEqual(SHOP_ITEMS.map((it) => `shop.${it.id}`).sort());
    expect(underShop.filter((n) => !n.startsWith("shop.card.")).length).toBe(18);
    expect(underShop.filter((n) => n.startsWith("shop.card.")).sort()).toEqual(["shop.card.held", "shop.card.in-hand", "shop.card.where-it-lies"]);
    expect(Object.keys(gamePresets).filter((n) => n.startsWith("gag.")).length).toBe(107);
  });

  it("the address takes a gag's name, mends a near one and refuses any other", () => {
    const known: Known = {
      modes: ["live", "autopilot", "capture"],
      stubModes: ["probe", "face"],
      tiers: ["rough", "preview", "film"],
      presets: Object.keys(gamePresets),
      views: ["none"],
      cameras: ["eyes", "wide"],
      lines: ["A1.01"],
      gags: gagNames(),
      defaults: { mode: "live", tier: "rough", preset: "night.first", view: "none", camera: "eyes", seed: 1987, width: 1280, height: 720, captions: true },
    };
    expect(readAddress("?gag=use.flare.strike", known).gag).toBe("use.flare.strike");
    expect(readAddress("?gag=use.flare.strik", known).gag).toBe("use.flare.strike");
    const none = readAddress("?gag=cigar", known);
    expect(none.gag).toBeNull();
    expect(none.notes.some((n) => n.includes("gag=cigar"))).toBe(true);
  });

  it("a press is a use or a hand only when it is whole and names a thing, a kind and a man the shop knows", () => {
    expect(useOfPress(usePress({ item: "flare", kind: "strike" }))).toEqual({ item: "flare", kind: "strike" });
    expect(handsOfPress(handsPress({ kind: "slap", man: "Sal" }))).toEqual({ kind: "slap", man: "Sal" });
    for (const bad of ["shop.use:", "shop.use:{", 'shop.use:{"item":"flare"}', 'shop.use:{"item":"flare","kind":"eat"}', 'shop.use:{"item":"cigar","kind":"strike"}', 'shop.use:{"item":"beer","kind":"pour_on_man","man":"You"}', 'shop.use:["flare","strike"]', 'shop.use:{"item":"toString","kind":"strike"}']) expect(useOfPress(bad), bad).toBeNull();
    for (const bad of ["shop.hands:", 'shop.hands:{"kind":"slap"}', 'shop.hands:{"kind":"slap","man":"You"}', 'shop.hands:{"kind":"kick","man":"Sal"}', 'shop.hands:{"kind":"grab","man":"Sal","thing":"hat"}', 'shop.hands:{"kind":"throw_cash","man":"Sal","stacks":0}', 'shop.hands:{"kind":"constructor","man":"Sal"}']) expect(handsOfPress(bad), bad).toBeNull();
  });

  it("a thing that was not served tonight cannot be used, one that is in the room from the start can, and a refused press changes nothing", () => {
    const night = startNight({ preset: "night.later", script: [{ tick: 20, presses: [usePress({ item: "flare", kind: "strike" }), "shop.use:{", usePress({ item: "lighter", kind: "flame_at_man", man: "Sal" })] }] });
    for (let t = 0; t < 40; t++) night.engine.step(1);
    expect(night.set.shop.refusedPresses().map((r) => r.why)).toEqual(["not served tonight", "not a use"]);
    expect(night.set.shop.dispatchedEvents().map((e) => e.event)).toEqual(["use.lighter.flame.sal"]);
    expect(night.engine.world.shop.bought).toEqual([]);
  });

  it("a name that is no gag is not played and the night says so", () => {
    const night = startNight({ preset: "night.later", gag: "cigar" });
    expect(night.notes.some((n) => n.includes("gag=cigar"))).toBe(true);
    expect(night.set.shop.gag()).toBeNull();
  });

  it("a take of a gag holds the gag's name only when one was asked for, and plays back to the same world", () => {
    const ticks = gamePresets["shop.flare"].seconds * hz;
    const take = makeWorldTake({ preset: "night.later", seed: config.seed, ticks, gag: "buy.flare" });
    expect(take.gag).toBe("buy.flare");
    expect(worldAt(take, ticks - 1).shop.bought.map((b) => b.item)).toEqual(["flare"]);
    const plain = makeWorldTake({ preset: "shop.flare", seed: config.seed, ticks });
    expect("gag" in plain).toBe(false);
    expect(worldAt(plain, ticks - 1).shop.bought.map((b) => b.item)).toEqual(["flare"]);
  });

  // Each gag, in a night of its own: every press is taken, the event it is named for is raised, and where the event
  // has a moment of the script, a line of that moment is said and is over before the take ends.
  it.each(gagNames())("gag %s: its presses are all taken, its event is raised, and the men's answer is said inside the take", (name) => {
    const { gag, night, saidUntil, endTick } = play(name);
    expect(night.notes).toEqual([]);
    expect(night.set.shop.refusedPresses()).toEqual([]);
    expect(night.set.shop.gag()).toEqual({ name, done: gag.steps.length, steps: gag.steps.length });
    const own = night.set.shop.dispatchedEvents().find((e) => e.event === name);
    expect(own, `${name} was not raised`).toBeTruthy();
    const row = SHOP_EVENTS.find((e) => e.event === name)!;
    expect(own!.moment ?? null).toBe(row.moment ?? null);
    if (row.moment) {
      expect(saidUntil.has(row.moment), `no line of ${row.moment} was said`).toBe(true);
      expect(saidUntil.get(row.moment)!).toBeLessThanOrEqual(endTick);
    }
    // Delivery history, not the number still on the floor. Only the fifth
    // request in buy.short is unaffordable; Sal finishes the fourth in time.
    const bought = gag.steps.filter((st) => st.press.startsWith("shop.buy:")).map((st) => st.press.slice("shop.buy:".length));
    expect(night.engine.world.shop.bought.map((b) => b.item)).toEqual(name === "buy.short" ? bought.slice(0, -1) : bought);
  });

  it.each(["stake", "keep", "leave"] as const)("buy.short: four prices, one refusal, then %s at the keys offer", (choice) => {
    const night = startNight({ preset: presetOfGag("buy.short") });
    const w = night.engine.world;
    const price = SHOP_ITEMS.find((i) => i.id === "boombox")!.price;
    const finish = w.tick + SHOP_GAGS["buy.short"].seconds * hz;
    let fourth: string | undefined;
    while (w.tick < finish && !w.game.over) {
      if (!fourth && w.game.pending?.actor === "You" && w.game.pending.what === "stake_keys") {
        expect(w.game.view?.seats.You.dollars).toBe(0);
        expect(w.shop.bought.map((b) => b.item)).toEqual(["boombox", "boombox", "boombox"]);
        expect(w.shop.held).toMatchObject([{ uid: "bought.4", item: "boombox", stacks: price / config.game.stackValue }]);
        fourth = w.shop.held[0].uid;
        if (choice !== "keep") night.setSource(scriptedSource([{ tick: w.tick, moves: [{ do: choice === "stake" ? "stake_keys" : "leave" }] }], config));
      }
      night.engine.step(1);
    }

    expect(fourth).toBeTruthy();
    expect(night.set.shop.gag()).toEqual({ name: "buy.short", done: 5, steps: 5 });
    const events = night.set.game.night()!.events;
    expect(events.filter((e) => e.kind === "thing_done" && e.name === "buy.short")).toHaveLength(1);
    expect(events.filter((e) => e.kind === "money_spent")).toMatchObject(
      Array.from({ length: 4 }, () => ({ to: "house", what: "boombox", dollars: price, stacks: price / config.game.stackValue })),
    );
    expect(w.shop.orders).toEqual([]);
    expect(w.shop.held).toEqual([]);
    expect(w.shop.serve).toBeNull();
    const offers = events.filter((e) => e.kind === "keys_offered");
    expect(offers).toHaveLength(1);
    const returned = night.set.shop.engine().givenBack;
    const ended = events.filter((e) => e.kind === "night_ended");
    const box = w.things.list.find((t) => t.id === fourth);
    if (choice === "leave") {
      // Leave immediately, while Sal still owes the player the box. The
      // player_left and night_ended receipts describe the same single refund.
      expect(events.filter((e) => e.kind === "keys_kept" || e.kind === "keys_staked")).toEqual([]);
      expect(events.filter((e) => e.kind === "player_left")).toMatchObject([{ dollars: price, givenBack: price }]);
      expect(w.shop.bought.map((b) => b.item)).toEqual(["boombox", "boombox", "boombox"]);
      expect(box).toBeUndefined();
      expect(returned).toMatchObject([{ uid: fourth, item: "boombox", dollars: price }]);
      expect(w.game.over).toBe(true);
      expect(ended).toMatchObject([{ reason: "left", givenBack: price, playerDollars: price }]);
      expect(w.game.view?.seats.You.dollars).toBe(price);
      expect(w.shop.card.dollars).toBe(price);
      return;
    }

    expect(w.shop.bought.map((b) => b.item)).toEqual(["boombox", "boombox", "boombox", "boombox"]);
    const delivered = w.shop.bought[3];
    expect(delivered.uid).toBe(fourth);
    expect(box).toMatchObject({ kind: "boombox", where: "floor" });
    expect(returned).toEqual([]);
    // The game stamps an event on its input tick; the shop records the
    // resulting world tick. Compare on the latter clock, not by wall time.
    expect(delivered.tick).toBeGreaterThan(offers[0].tick + 1);
    if (choice === "stake") {
      expect(events.filter((e) => e.kind === "keys_staked")).toHaveLength(1);
      expect(events.filter((e) => e.kind === "keys_kept")).toHaveLength(0);
    } else {
      const kept = events.filter((e) => e.kind === "keys_kept");
      expect(kept).toHaveLength(1);
      expect(kept[0].tick - offers[0].tick).toBe(Math.round(config.game.keysHoldSeconds * hz));
      expect(delivered.tick).toBeLessThan(kept[0].tick + 1);
      expect(w.game.over).toBe(true);
      expect(ended).toMatchObject([{ reason: "kept_keys", playerDollars: 0 }]);
      expect(ended[0].givenBack).toBeUndefined();
      expect(w.game.view?.seats.You.dollars).toBe(0);
      expect(w.shop.card.dollars).toBe(0);
    }
  });
});
