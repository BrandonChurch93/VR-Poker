// THE SHOP WRITES ITS SLICE OF THE WORLD ANEW ONLY WHERE WHAT IT SAYS HAS CHANGED (the lead's B2078, 4).
//
// `ShopEngine.syncWorld` runs on every tick and wrote every part of `world.shop` anew each time: the card's face,
// the list of the things bought (one object to a thing, the whole night's list on every tick), the orders, what
// the shop holds, the plates' lists, the tempers, the three men's marks, the hair, the prints, the serve.
// MEASURED by the shop's builder on the scratch merge c832752d with HeapProfiler sampling every 4096 bytes,
// collected objects counted, night.first seed 2, captions, autoplay, capture, 7,200 ticks, one reading:
// `syncWorld` 10.50 MB of 70.12 MB made in src/shop.
//
// Now a part of the slice is kept, the same object, while it says what the engine says, and is made anew, whole,
// on the tick it says something else. A part the world has handed out is never written into: a reader that kept
// last tick's part still reads last tick's values in it.
//
// HOW IT COUNTS: the counting harness of tests/ui.steady-alloc (the page's builder), as tests/shop.hit-alloc
// carries it: src/shop/engine.ts is turned to JavaScript, every array and every object written in it is wrapped in
// a counter, and the counted copy is loaded beside the real one. What it takes from any other file it takes from
// the real file. What is counted is every `[...]`, `{...}`, `new`, map, filter, slice, concat and splice that runs
// inside the file between the call of syncWorld and its return, and nothing made outside it.
//
// WHAT THE WORLD MUST SAY: `asItStood` below is the writing as it stood before this file (B2078, 4), read off the
// engine's own fields. Every row holds the world's slice against it, part by part, after every sync.
//
// THE KEY (as the lead's B2078, 3 asked of the card's regions): a part is kept by every value in it. The last
// rows change each value of each part in the engine between two syncs and want the new value in the world, and
// they load two copies of the file that keep without looking (the test of a record, the test of a list, each
// swapped for `true`) and see the old values stay there.
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ShopSlice, type World } from "../src/core/world";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS } from "../src/shop/catalog";
import type { ShopEngine } from "../src/shop/engine";

const req = createRequire(import.meta.url);
type Counts = { arrays: number; objects: number };
const counts: Counts = { arrays: 0, objects: 0 };
interface Counted { ShopEngine: new (options?: { startTick?: number }) => ShopEngine; cleanup: () => void }

/** The counted copy of the engine's file. With `without`, that one test of the kept parts is swapped for `true`. */
const loadCounted = async (without?: string): Promise<Counted> => {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-shop-sync-alloc-"));
  const g = globalThis as unknown as Record<string, unknown>;
  g.__shopSyncCArr = (v: unknown) => { counts.arrays++; return v; };
  g.__shopSyncCObj = (v: unknown) => { counts.objects++; return v; };
  // The real files the engine takes from: loaded here and handed to the counted copy.
  const real: Record<string, Record<string, unknown>> = {
    "../core/config": await import("../src/core/config"),
    "../core/world": await import("../src/core/world"),
    // The hands' one place where a hold ends (the lead's B9158 and B9184: the shop calls it on the step it launches a
    // rocket out of a hand). The real file, as every other the engine takes from; what it makes is not the engine's.
    "../hands/release": await import("../src/hands/release"),
    "../scenes/room/index": await import("../src/scenes/room/index"),
    "../scenes/table/bought": await import("../src/scenes/table/bought"),
    "../scenes/table/kinds": await import("../src/scenes/table/kinds"),
    "../sound/places": await import("../src/sound/places"),
    "../sound/tuning": await import("../src/sound/tuning"),
    "./cap": await import("../src/shop/cap"),
    "./takeoff": await import("../src/shop/takeoff"),
    "./plate": await import("../src/shop/plate"),
    "./buying": await import("../src/shop/buying"),
    "./catalog": await import("../src/shop/catalog"),
    "./flare": await import("../src/shop/flare"),
    "./rocket": await import("../src/shop/rocket"),
    "./memory": await import("../src/shop/memory"),
    "./comeback": await import("../src/shop/comeback"),
    "./items": await import("../src/shop/items"),
    "./menu": await import("../src/shop/menu"),
    "./temper": await import("../src/shop/temper"),
    "./stockcutter": await import("../src/shop/stockcutter"),
    "./jolt": await import("../src/shop/jolt"),
    "./things": await import("../src/shop/things"),
    "./uses": await import("../src/shop/uses"),
    "./returns": await import("../src/shop/returns"),
    "./printout": await import("../src/shop/printout"),
    "./markhold": await import("../src/shop/markhold"),
  };
  g.__shopSyncReal = real;
  let raw = fs.readFileSync(path.join(root, "src/shop/engine.ts"), "utf8");
  if (without !== undefined) {
    if (raw.split(without).length !== 2) throw new Error(`src/shop/engine.ts does not hold "${without}" exactly once: the row cannot take that test out`);
    raw = raw.replace(without, "true");
  }
  const { code } = esbuild.transformSync(raw, { loader: "ts", target: "es2022", format: "esm" });
  const ast = parseSync("engine.mjs", code).program;
  const ms = new MagicString(code);
  for (const stmt of ast.body as Array<{ type: string; start: number; end: number; source?: { type: string; value: string }; specifiers?: Array<{ type: string; imported?: { name: string }; local: { name: string } }> }>) {
    if (stmt.type !== "ImportDeclaration" || stmt.source?.type !== "Literal") continue;
    const from = stmt.source.value;
    if (!(from in real)) throw new Error(`src/shop/engine.ts imports ${from}: the row hands it only ${Object.keys(real).join(", ")}`);
    const takes = (stmt.specifiers ?? []).map((s) => {
      if (s.type !== "ImportSpecifier" || !s.imported) throw new Error(`src/shop/engine.ts: an import of ${from} that is not by name`);
      if (!(s.imported.name in real[from])) throw new Error(`src/shop/engine.ts: ${from} has no ${s.imported.name}`);
      return `${JSON.stringify(s.imported.name)}: ${s.local.name}`;
    });
    ms.overwrite(stmt.start, stmt.end, `const { ${takes.join(", ")} } = globalThis.__shopSyncReal[${JSON.stringify(from)}];`);
  }
  walk(ast as never, {
    enter(node: { type: string; start: number; end: number; callee?: { type: string; computed?: boolean; property?: { name?: string } } }) {
      if (node.type === "ArrayExpression") {
        ms.prependLeft(node.start, "globalThis.__shopSyncCArr((");
        ms.appendRight(node.end, "))");
      } else if (node.type === "ObjectExpression") {
        ms.prependLeft(node.start, "globalThis.__shopSyncCObj((");
        ms.appendRight(node.end, "))");
      } else if (
        node.type === "NewExpression" ||
        (node.type === "CallExpression" && node.callee?.type === "MemberExpression" && !node.callee.computed && ["map", "filter", "slice", "concat", "splice"].includes(node.callee.property?.name ?? ""))
      ) {
        ms.prependLeft(node.start, "globalThis.__shopSyncCArr((");
        ms.appendRight(node.end, "))");
      }
    },
  } as never);
  fs.writeFileSync(path.join(dir, "engine.mjs"), ms.toString());
  const mod = (await import(path.join(dir, "engine.mjs"))) as { ShopEngine: Counted["ShopEngine"] };
  return { ShopEngine: mod.ShopEngine, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
};

/** The engine's own fields, the private ones too, as the writing reads them. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Inside = any;

/** The parts of world.shop that syncWorld writes and that stay from tick to tick (not the three lists of one tick). */
const PARTS = ["cardOpen", "card", "bought", "orders", "held", "full", "short", "takeOff", "temper", "vinceDodging", "boomboxPlaying", "tapeDoorOpen", "tapeDoorMovedAtTick", "tapeDoorOpenAtMove", "flare", "marks", "hair", "lighterLit", "blast", "flashTick", "bangTick", "prints", "serve"] as const;
type Part = (typeof PARTS)[number];

/**
 * The writing as it stood (src/shop/engine.ts before B2078, 4), read off the engine after its sync: what each part
 * of world.shop must say. The flare and the blast are the engine's own two after the sync, as the old lines wrote
 * them (`{ ...this.flareShown }`, `{ ...this.blastShown }`).
 */
const asItStood = (e: Inside): Pick<ShopSlice, Part> => {
  const fullTicks = secondsToTicks(SHOP_FULL_PLATE_SECONDS, e.config);
  const serving = e.buying.queue.find((o: Inside) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding");
  const marks = {} as ShopSlice["marks"];
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    const m = e.recovery.men[man];
    // The drawn frost and soot are the held ones (src/shop/markhold.ts): the engine keeps them as it writes them.
    marks[man] = { frostUntil: e.marksHeld[man].frost.until, sootUntil: e.marksHeld[man].soot.until, wetUntil: m.wetUntilTick };
  }
  const hair = e.recovery.hair;
  return {
    cardOpen: e.menu.open,
    card: { view: e.menu.view, category: e.menu.category, selected: e.menu.selectedItemId, hovered: e.menu.hoveredItemId ?? null, focus: e.menu.detailFocus ?? null, dollars: e.availableDollars },
    bought: e.buying.purchaseHistory.map((h: Inside) => ({ uid: h.uid, item: h.itemId, tick: h.tick })),
    orders: e.buying.queue.filter((o: Inside) => o.phase === "queued" || o.phase === "waiting").map((o: Inside) => ({ uid: o.uid, item: o.itemId, tick: o.orderedAtTick })),
    held: e.buying.queue.filter((o: Inside) => o.paid && o.phase !== "delivered").map((o: Inside) => ({ uid: o.uid, item: o.itemId, stacks: o.paidStacks })),
    full: [...e.fullAt].filter(([, tick]: [string, number]) => e.tick >= tick && e.tick - tick < fullTicks).map(([item, tick]: [string, number]) => ({ item, tick })),
    short: [...e.shortAt].filter(([, tick]: [string, number]) => e.tick >= tick && e.tick - tick < fullTicks).map(([item, tick]: [string, number]) => ({ item, tick })),
    takeOff: e.takeOff.field ? { thing: e.takeOff.field.thing, since: e.takeOff.field.since } : null,
    temper: { Sal: e.temper.temper.Sal, Vince: e.temper.temper.Vince, Donnie: e.temper.temper.Donnie },
    vinceDodging: e.temper.vinceDodgingThisHand,
    boomboxPlaying: e.recovery.room.boomboxPlaying,
    tapeDoorOpen: e.recovery.room.tapeDoorOpen,
    tapeDoorMovedAtTick: e.recovery.room.tapeDoorMovedAtTick,
    tapeDoorOpenAtMove: e.recovery.room.tapeDoorOpenAtMove,
    flare: e.flareShown ? { ...e.flareShown } : null,
    marks,
    hair: { salBald: hair.salBald, salSidesCut: hair.salSidesCut, salNewHairCut: hair.salNewHairCut, donnieMulletCut: hair.donnieMulletCut, donnieMustacheWhole: hair.donnieMustacheWhole, vinceHairCut: hair.vinceHairCut },
    lighterLit: e.recovery.room.lighterLit,
    blast: e.blastShown ? { ...e.blastShown } : null,
    flashTick: e.recovery.room.lastCameraFlashTick,
    bangTick: e.recovery.room.startledAtTick,
    prints: e.recovery.room.prints.map((p: Inside) => ({ id: p.id, tick: p.tick, developedAt: p.developedAtTick, subject: p.subject })),
    serve: serving ? { uid: serving.uid, item: serving.itemId, phase: serving.phase, since: serving.phaseSinceTick } : null,
  };
};

/** The world's parts as text, key order and all (a chain of a night reads the world so). */
const said = (shop: Pick<ShopSlice, Part>): Record<Part, string> => {
  const out = {} as Record<Part, string>;
  for (const p of PARTS) out[p] = JSON.stringify(shop[p]);
  return out;
};

/** One sync, counted: what it made, and whether the world says what the writing as it stood would. */
const sync = (e: ShopEngine, world: World, cursor: { at: number }): Counts => {
  const gone = [...(e as Inside).gone];
  const made = [...(e as Inside).made];
  const spends = [...e.pendingSpends];
  const before = { ...counts };
  cursor.at = e.syncWorld(world, cursor.at);
  const did = { arrays: counts.arrays - before.arrays, objects: counts.objects - before.objects };
  expect(said(world.shop), `tick ${e.tick}: the world's parts against the writing as it stood`).toEqual(said(asItStood(e)));
  expect([world.shop.gone, world.shop.made, world.shop.spends], `tick ${e.tick}: the three lists of one tick`).toEqual([gone, made, spends]);
  return did;
};

const things = SHOP_ITEMS.map((i) => i.id);
/**
 * A shop with the card up, six things ordered and served, and the evening gone quiet: nothing in the queue. With
 * `held` (every row but the one that loads the faulty copies) each sync is held against the writing as it stood.
 */
const quietEvening = (Engine: Counted["ShopEngine"], held = true): { e: ShopEngine; world: World; cursor: { at: number }; busy: Counts; busyTicks: number } => {
  const e = new Engine({ startTick: 0 });
  const world = emptyWorld(config, 2, "capture", "night.first");
  const cursor = { at: 0 };
  const busy = { arrays: 0, objects: 0 };
  let busyTicks = 0;
  const tick = (): void => {
    e.step();
    busyTicks += 1;
    if (!held) {
      cursor.at = e.syncWorld(world, cursor.at);
      return;
    }
    const did = sync(e, world, cursor);
    busy.arrays += did.arrays;
    busy.objects += did.objects;
  };
  e.pickUpCard();
  tick();
  for (let n = 0; n < 6; n++) {
    expect(e.buyDirect(things[n]).order !== null, `the buy of ${things[n]} is an order`).toBe(true);
    for (let k = 0; k < 40; k++) tick();
  }
  for (let k = 0; k < 3000 && e.buying.queue.length > 0; k++) tick();
  expect(e.buying.queue.length, "orders still in the queue").toBe(0);
  expect(e.buying.purchaseHistory.length, "things bought").toBe(6);
  return { e, world, cursor, busy, busyTicks };
};

describe("the shop writes a part of its slice of the world anew only when what it says has changed (B2078, 4)", () => {
  let c: Counted;
  beforeAll(async () => { c = await loadCounted(); });
  afterAll(() => { c?.cleanup(); delete (globalThis as unknown as Record<string, unknown>).__shopSyncReal; });

  it("on a tick on which nothing of the shop's has changed a sync makes no array and no object, with six things bought and the card up; the world says what the writing as it stood said on every tick", () => {
    const { e, world, cursor, busy, busyTicks } = quietEvening(c.ShopEngine);
    let arrays = 0;
    let objects = 0;
    let ticksThatMade = 0;
    const kept = PARTS.map((p) => world.shop[p]);
    const QUIET = 600;
    for (let k = 0; k < QUIET; k++) {
      e.step();
      const did = sync(e, world, cursor);
      arrays += did.arrays;
      objects += did.objects;
      if (did.arrays + did.objects > 0) ticksThatMade += 1;
    }
    console.log(`MEASURED (tests/shop.syncworld-alloc.test.ts): the ${busyTicks} ticks of six buys and their serves: syncWorld made ${busy.arrays} arrays and ${busy.objects} objects (${(busy.arrays / busyTicks).toFixed(2)} and ${(busy.objects / busyTicks).toFixed(2)} a tick); the ${QUIET} quiet ticks after: ${arrays} arrays and ${objects} objects, on ${ticksThatMade} of the ticks`);
    expect({ arrays, objects, ticksThatMade }).toEqual({ arrays: 0, objects: 0, ticksThatMade: 0 });
    // kept: the very same parts the world held before the quiet ticks
    PARTS.forEach((p, i) => {
      if (typeof kept[i] === "object" && kept[i] !== null) expect(world.shop[p] === kept[i], `${p}: the world holds the same part after ${QUIET} quiet ticks`).toBe(true);
    });
  });

  it("a part the world has handed out is never written into: after a change the old part still says the old values and the world holds a new one", () => {
    const { e, world, cursor } = quietEvening(c.ShopEngine);
    const old = { card: world.shop.card, bought: world.shop.bought, temper: world.shop.temper, hair: world.shop.hair, sal: world.shop.marks.Sal };
    const oldSaid = JSON.stringify(old);
    expect(e.buyDirect(things[7]).order !== null, `the buy of ${things[7]} is an order`).toBe(true);
    for (let k = 0; k < 3000 && e.buying.queue.length > 0; k++) {
      e.step();
      sync(e, world, cursor);
    }
    (e as Inside).menu.hoveredItemId = things[3];
    (e as Inside).temper.temper.Sal = 2;
    (e as Inside).recovery.hair.salBald = !old.hair.salBald;
    (e as Inside).recovery.men.Sal.wetUntilTick = e.tick + 50;
    sync(e, world, cursor);
    expect(JSON.stringify(old), "the parts taken before the changes").toBe(oldSaid);
    expect([world.shop.card === old.card, world.shop.bought === old.bought, world.shop.temper === old.temper, world.shop.hair === old.hair, world.shop.marks.Sal === old.sal]).toEqual([false, false, false, false, false]);
    expect([world.shop.card.hovered, world.shop.bought.length, world.shop.temper.Sal, world.shop.hair.salBald, world.shop.marks.Sal.wetUntil]).toEqual([things[3], 7, 2, !old.hair.salBald, e.tick + 50]);
  });

  /**
   * Every value of every part, changed in the engine between two syncs: [what, which test of the kept parts the
   * world's new value hangs on, the change]. "record": a part of one record that stays a record (the card, the
   * tempers, a man's marks, the hair, a named take-off, a shown flare, a shown blast, the serve). "list": a list of
   * rows (bought, orders, held, full, short, prints). "neither": a value written straight (cardOpen, lighterLit,
   * the two ticks, the two flags) or a part that comes or goes whole (none to one, one to none).
   */
  const CHANGES: [string, "record" | "list" | "both" | "neither", (e: Inside) => void][] = [
    ["cardOpen", "neither", (e) => { e.menu.open = !e.menu.open; }],
    ["card.view and card.selected", "record", (e) => { e.menu.view = "detail"; e.menu.selectedItemId = things[2]; }],
    ["card.category", "record", (e) => { e.menu.category = "Bad ideas"; }],
    ["card.hovered", "record", (e) => { e.menu.hoveredItemId = things[4]; }],
    ["card.focus", "record", (e) => { e.menu.detailFocus = "back"; }],
    ["card.dollars", "record", (e) => { e.wallet.looseStacks += 1; }],
    ["bought, one more", "list", (e) => { e.buying.purchaseHistory.push({ ...e.buying.purchaseHistory[0], uid: "bought.77", tick: e.tick }); }],
    ["bought, one less", "list", (e) => { e.buying.purchaseHistory.pop(); }],
    ["bought.uid", "list", (e) => { e.buying.purchaseHistory[1] = { ...e.buying.purchaseHistory[1], uid: "bought.78" }; }],
    ["bought.item", "list", (e) => { e.buying.purchaseHistory[2] = { ...e.buying.purchaseHistory[2], itemId: things[9] }; }],
    ["bought.tick", "list", (e) => { e.buying.purchaseHistory[3] = { ...e.buying.purchaseHistory[3], tick: e.buying.purchaseHistory[3].tick + 1 }; }],
    ["full, one more", "list", (e) => { e.fullAt.set(things[5], e.tick); }],
    ["full.tick", "list", (e) => { e.fullAt.set(things[5], e.tick - 1); }],
    ["full.item", "list", (e) => { e.fullAt.delete(things[5]); e.fullAt.set(things[6], e.tick - 1); }],
    ["short, one more", "list", (e) => { e.shortAt.set(things[8], e.tick); }],
    ["short.tick", "list", (e) => { e.shortAt.set(things[8], e.tick - 2); }],
    ["short.item", "list", (e) => { e.shortAt.delete(things[8]); e.shortAt.set(things[9], e.tick - 2); }],
    ["takeOff, named", "neither", (e) => { e.takeOff.field = { thing: "bought.1", since: e.tick }; }],
    ["takeOff.thing", "record", (e) => { e.takeOff.field = { ...e.takeOff.field, thing: "bought.2" }; }],
    ["takeOff.since", "record", (e) => { e.takeOff.field = { ...e.takeOff.field, since: e.tick - 3 }; }],
    ["takeOff, none", "neither", (e) => { e.takeOff.field = null; }],
    ["temper.Sal", "record", (e) => { e.temper.temper.Sal += 1; }],
    ["temper.Vince", "record", (e) => { e.temper.temper.Vince += 1; }],
    ["temper.Donnie", "record", (e) => { e.temper.temper.Donnie += 1; }],
    ["vinceDodging", "neither", (e) => { e.temper.vinceDodgingThisHand = !e.temper.vinceDodgingThisHand; }],
    ["boomboxPlaying", "neither", (e) => { e.recovery.room.boomboxPlaying = !e.recovery.room.boomboxPlaying; }],
    ["flare, lit", "neither", (e) => { e.recovery.room.flareLitUntilTick = e.tick + 400; }],
    ["flare.until", "record", (e) => { e.recovery.room.flareLitUntilTick = e.tick + 500; }],
    ["flare.thing", "record", (e) => { e.flareStruckThing = "bought.3"; }],
    ["flare, put out", "record", (e) => { e.recovery.room.flareLitUntilTick = null; }],
    // The drawn frost and soot are the held ones (src/shop/markhold.ts): the change is to the field the writing reads.
    ["marks.Sal.frostUntil", "record", (e) => { e.marksHeld.Sal.frost.until = e.tick + 9; }],
    ["marks.Sal.sootUntil", "record", (e) => { e.marksHeld.Sal.soot.until = e.tick + 9; }],
    ["marks.Sal.wetUntil", "record", (e) => { e.recovery.men.Sal.wetUntilTick = e.tick + 9; }],
    ["marks.Vince.frostUntil", "record", (e) => { e.marksHeld.Vince.frost.until = e.tick + 9; }],
    ["marks.Vince.sootUntil", "record", (e) => { e.marksHeld.Vince.soot.until = e.tick + 9; }],
    ["marks.Vince.wetUntil", "record", (e) => { e.recovery.men.Vince.wetUntilTick = e.tick + 9; }],
    ["marks.Donnie.frostUntil", "record", (e) => { e.marksHeld.Donnie.frost.until = e.tick + 9; }],
    ["marks.Donnie.sootUntil", "record", (e) => { e.marksHeld.Donnie.soot.until = e.tick + 9; }],
    ["marks.Donnie.wetUntil", "record", (e) => { e.recovery.men.Donnie.wetUntilTick = e.tick + 9; }],
    ["hair.salBald", "record", (e) => { e.recovery.hair.salBald = !e.recovery.hair.salBald; }],
    ["hair.salSidesCut", "record", (e) => { e.recovery.hair.salSidesCut = !e.recovery.hair.salSidesCut; }],
    ["hair.salNewHairCut", "record", (e) => { e.recovery.hair.salNewHairCut = !e.recovery.hair.salNewHairCut; }],
    ["hair.donnieMulletCut", "record", (e) => { e.recovery.hair.donnieMulletCut = !e.recovery.hair.donnieMulletCut; }],
    ["hair.donnieMustacheWhole", "record", (e) => { e.recovery.hair.donnieMustacheWhole = !e.recovery.hair.donnieMustacheWhole; }],
    ["hair.vinceHairCut", "record", (e) => { e.recovery.hair.vinceHairCut = !e.recovery.hair.vinceHairCut; }],
    ["lighterLit", "neither", (e) => { e.recovery.room.lighterLit = !e.recovery.room.lighterLit; }],
    ["blast, begun", "neither", (e) => { e.recovery.room.extinguisherBlasting = true; }],
    ["blast, ended", "record", (e) => { e.recovery.room.extinguisherBlasting = false; }],
    ["flashTick", "neither", (e) => { e.recovery.room.lastCameraFlashTick = e.tick; }],
    ["bangTick", "neither", (e) => { e.recovery.room.startledAtTick = e.tick; }],
    ["prints, one more", "list", (e) => { e.recovery.room.prints.push({ id: "print.1", tick: e.tick, developedAtTick: e.tick + 90, subject: "Sal" }); }],
    ["prints.id", "list", (e) => { e.recovery.room.prints[0] = { ...e.recovery.room.prints[0], id: "print.2" }; }],
    ["prints.tick", "list", (e) => { e.recovery.room.prints[0] = { ...e.recovery.room.prints[0], tick: e.tick - 1 }; }],
    ["prints.developedAt", "list", (e) => { e.recovery.room.prints[0] = { ...e.recovery.room.prints[0], developedAtTick: e.tick + 91 }; }],
    ["prints.subject", "list", (e) => { e.recovery.room.prints[0] = { ...e.recovery.room.prints[0], subject: null }; }],
    ["orders, held and serve: a buy and its serve, tick by tick", "both", (e) => { if (e.buyDirect(things[10]).order === null) throw new Error(`the buy of ${things[10]} is no order: the row would read nothing`); }],
  ];

  /**
   * Runs every change on a quiet evening; the names of the changes after which the world did not say the new values.
   * Each change is judged alone: before it the world is set to say what the engine says, in parts of its own.
   */
  const stale = (Engine: Counted["ShopEngine"], held = true): string[] => {
    const { e, world, cursor } = quietEvening(Engine, held);
    const out: string[] = [];
    const read = (what: string): void => {
      cursor.at = e.syncWorld(world, cursor.at);
      const got = said(world.shop);
      const want = said(asItStood(e));
      if (PARTS.some((p) => got[p] !== want[p])) out.push(what);
    };
    for (const [what, , change] of CHANGES) {
      Object.assign(world.shop, JSON.parse(JSON.stringify(asItStood(e))));
      const before = JSON.stringify(said(asItStood(e)));
      change(e as Inside);
      // the change is one the writing sees (else the row would read nothing)
      if (!what.startsWith("flare") && !what.startsWith("blast")) expect(JSON.stringify(said(asItStood(e))), `${what}: the change shows in the writing as it stood`).not.toBe(before);
      read(what);
      // the same sync again keeps what the first wrote; the buy is stepped to its serve's end
      read(what);
      for (let k = 0; what.startsWith("orders") && k < 3000 && e.buying.queue.length > 0; k++) {
        e.step();
        read(what);
      }
    }
    return [...new Set(out)];
  };

  it(`between two syncs each of ${CHANGES.length} changes in the engine, one to every value of every part, gives the new values in the world`, () => {
    expect(stale(c.ShopEngine)).toEqual([]);
  });

  it("the key is every value: a copy of the file that keeps a record without looking leaves old values in the world, and so does a copy that keeps a list without looking", async () => {
    const got: Record<string, string[]> = {};
    for (const without of ["sameRecord(now, was)", "sameRows(now, count, was)"]) {
      const copy = await loadCounted(without);
      try {
        got[without] = stale(copy.ShopEngine, false);
      } finally {
        copy.cleanup();
      }
    }
    console.log(`MEASURED (tests/shop.syncworld-alloc.test.ts): changes that leave old values in the world on a copy that keeps without looking: a record ${got["sameRecord(now, was)"].length} of ${CHANGES.length} (${got["sameRecord(now, was)"].join("; ")}); a list ${got["sameRows(now, count, was)"].length} of ${CHANGES.length} (${got["sameRows(now, count, was)"].join("; ")})`);
    const named = (...tags: string[]): string[] => CHANGES.filter(([, tag]) => tags.includes(tag)).map(([what]) => what);
    expect(got["sameRecord(now, was)"], "a record kept without looking: the changes named record and both, and no other").toEqual(named("record", "both"));
    expect(got["sameRows(now, count, was)"], "a list kept without looking: the changes named list and both, and no other").toEqual(named("list", "both"));
    expect([named("record", "both").length, named("list", "both").length, named("neither").length]).toEqual([30, 17, 10]);
  });
});
