// THE SHOP HEARS WHAT THE HANDS DO (the lead's B2793, Dec 7, 2026: "For each thing the shop sells and each hand on a
// man to which kit/13-SHOP.md gives a use: one row that plays the night with the hands' own events only (no script
// press, no gag) and expects the press").
//
// What a row plays. The night is night.later, seed 1987. The player's hands are the hands' own scripted source
// (src/hands/sources/scripted.ts: take, toss) or, for a bare hand on a man, that source with the right wrist led to
// the man by this file, tick by tick. Nothing here presses `shop.use:` or `shop.hands:` and no gag is played.
// The one press a row of the eighteen makes is the card's own `shop.buy:<item>`, so that the thing is on the felt:
// buying by a fingertip is held by other rows (tests/shop.touch*), and the use is what is read here.
//
// What a row expects: after the hands' act the shop has heard it: a press `shop.use:` or `shop.hands:` stands in
// world.hands.presses on some tick, or the shop has raised an event (ShopSystem.dispatchedEvents) after the act
// began. Either way of joining passes a row: a press made for the act, or a function of the shop that reads the
// table's own row (world.things.happened: what "hit", on a man's name).
//
// Every row here was run as a plain row first and seen failing on 466abdfb, Dec 7, 2026, 1:27 PM MT, 28 of 28, and
// stood as an expected failure (it.fails, as tests/shop.print.test.ts keeps its own). A join that makes one pass
// turns it red, and its `it.fails` is then taken off in the same commit. The shop's own join (src/shop/hears.ts: the
// table's row "hit" on a man, of the thing a hand let go last) met 15 of them; they are plain rows now and name
// the event. The rows still marked NOT MET wait on the hands or the table.
//
// What each row prints when it fails: what the hands and the table DID raise for the act (how many ticks the hand
// held the thing, the table's rows for it, whether the hand was held back), so the gap is read from the row itself.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { FLIGHT_SECONDS, throwsHeard } from "../src/shop/hears";

type Man = "Sal" | "Vince" | "Donnie";
interface Lead { from: number; ticks: number; hold: number; to: Vec3 }

/** A night whose inputs are the hands' own scripted source from the first tick; `press` is pressed once, on tick 30. */
const nightByHands = (press: string | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (press !== null && n === 30) inputs.presses.push(press);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        // The right wrist goes to the place and comes back, at one speed each way, and stays `hold` ticks between.
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const p = inputs.hands.right.wrist.p;
        inputs.hands.right.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: inputs.hands.right.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return { night, world, hands, leadRight: (to: Vec3, ticks: number, hold: number) => (lead = { from: n, ticks, hold, to }) };
};

/** Plays `ticks` ticks and reads what the hands, the table and the shop raised in them. */
const play = (n: ReturnType<typeof nightByHands>, ticks: number, thing: string | null, hand: HandSide) => {
  const { night, world } = n;
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const presses: string[] = [];
  const tableRows: string[] = [];
  let held = 0;
  let heldBack = 0;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    if (thing !== null && world.hands[hand].holds === thing) held++;
    if ((world.hands as unknown as { more?: Record<HandSide, { blocked?: boolean }> }).more?.[hand]?.blocked) heldBack++;
    for (const h of world.things.happened) if (h.id === thing && h.what !== "spill") tableRows.push(`${h.what} on ${h.on}`);
    for (const p of world.hands.presses) if (p.startsWith("shop.use:") || p.startsWith("shop.hands:")) presses.push(p);
  }
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return { heard: [...presses, ...events], held, heldBack, tableRows: [...new Set(tableRows)] };
};

const eyesOf = (world: World, man: Man): Vec3 => tablePort.layout(world).menEyes[man];

/** Buys the thing by the card's own press, waits until it lies still, and has the left hand take it and toss it at Vince. */
const boughtThrownAtVince = (item: string) => {
  const n = nightByHands(`shop.buy:${item}`);
  const { night, world, hands } = n;
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
  night.engine.step(120);
  const eyes = eyesOf(world, "Vince");
  const steps: ScriptStep[] = [{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }];
  hands.add(steps);
  return play(n, 480, id, "left");
};
/** The room's own thing, taken by the left hand and tossed at the man. */
const roomsThrownAt = (thing: string, man: Man) => {
  const n = nightByHands(null);
  n.night.engine.step(30);
  const eyes = eyesOf(n.world, man);
  n.hands.add([{ do: "take", hand: "left", thing }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  return play(n, 480, thing, "left");
};

describe("each of the eighteen things, bought, taken in the hand and thrown at Vince by the hands' own take and toss: the shop hears it (kit/13-SHOP.md, sections 5 and 6)", () => {
  // The thing hits him (the table's row "hit" on Vince) and the shop raises the event of that throw, once.
  const heard: readonly [string, string][] = [
    ["lighter", "hands.throw.vince"],
    ["whiskey_bottle", "hands.throw.vince"],
    ["beer", "hands.throw.vince"],
    ["dice", "hands.throw.vince"],
    ["peanuts", "hands.throw.vince"],
    ["darts", "use.darts.hit.vince"],
    ["quarters", "hands.throw.vince"],
    ["hairspray", "hands.throw.vince"],
    ["flare", "hands.throw.vince"],
    ["firecrackers", "hands.throw.vince"],
    ["bottle_rocket", "hands.throw.vince"],
    ["clippers", "hands.throw.vince"],
    ["tonic", "hands.throw.vince"],
  ];
  it.each(heard)("%s: the shop raises %s once", (item, event) => {
    const got = boughtThrownAtVince(item);
    expect(got.tableRows, `the table wrote no hit on Vince for the ${item}; the hand held it ${got.held} ticks`).toContain("hit on Vince");
    expect(got.heard.filter((e) => e === event), `the shop heard of the ${item} thrown at Vince: ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
  });

  // Not met: the hand never holds the glass, the camera or the ball; the boombox and the extinguisher do not reach him.
  it.fails.each(["glass", "ball", "camera", "boombox", "extinguisher"])("%s: NOT MET (B2793)", (item) => {
    const got = boughtThrownAtVince(item);
    expect(got.heard, `the shop heard nothing of the ${item} thrown at Vince. The hand held it ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}`).not.toEqual([]);
  });

  it("every one of the eighteen has its row above", () => {
    expect([...heard.map((h) => h[0]), "glass", "ball", "camera", "boombox", "extinguisher"].sort()).toEqual(SHOP_ITEMS.map((item) => item.id).sort());
  });
});

describe("the room's own things and a man's own thing, by the hands' own take and toss (kit/13-SHOP.md, section 6)", () => {
  const rows: readonly [string, string, Man, string][] = [
    ["a die of the room thrown at Donnie (a thing that bounces off him)", "dice.0", "Donnie", "hands.throw.donnie"],
    ["the room's lighter thrown at Sal", "lighter", "Sal", "hands.throw.sal"],
  ];
  it.each(rows)("%s", (_name, thing, man, event) => {
    const got = roomsThrownAt(thing, man);
    expect(got.tableRows, `the table wrote no hit on ${man} for ${thing}; the hand held it ${got.held} ticks`).toContain(`hit on ${man}`);
    expect(got.heard.filter((e) => e === event), `the shop heard of ${thing} thrown at ${man}: ${got.heard.join(", ") || "nothing"}`).toEqual([event]);
  });

  it.fails("the player's own glass thrown at Vince (a drink in a man's face): NOT MET (B2793)", () => {
    const got = roomsThrownAt("glass.You", "Vince");
    expect(got.heard, `the shop heard nothing of glass.You thrown at Vince. The hand held it ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}`).not.toEqual([]);
  });

  it.fails("the hand takes hold of Vince's own glass (he holds on, pulls back or covers it): NOT MET (B2793)", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    n.hands.add([{ do: "take", hand: "left", thing: "glass.Vince" }, { do: "rest", hand: "left" }]);
    const got = play(n, 360, "glass.Vince", "left");
    expect(got.heard, `the shop heard nothing of a hand on Vince's glass. The hand held it ${got.held} ticks; the table's rows for it: ${got.tableRows.join(", ") || "none"}`).not.toEqual([]);
  });

  it("a thing no hand of the player let go is no throw of his: a die that hits a man by itself is not heard", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    // The table's own row, as it writes it for a hit on a man, of a thing the hands never held.
    n.world.things.happened.push({ what: "hit", id: "dice.1", at: [0, 1, 0], speed: 1, on: "Donnie" });
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, new Set())).toEqual([]);
    // The same row of the thing a hand let go a moment ago is a throw, heard once.
    n.world.hands.more.left.lastHeld = "dice.1";
    n.world.hands.more.left.letGoAt = n.world.tick - 10;
    const heard = new Set<string>();
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, heard).map((t) => t.act)).toEqual([{ use: { item: "dice", kind: "throw_at_man", man: "Donnie" } }]);
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, heard)).toEqual([]);
    // And not when the hand let it go longer ago than a flight lasts.
    n.world.hands.more.left.letGoAt = n.world.tick - FLIGHT_SECONDS * config.clock.tickHz - 1;
    expect(throwsHeard(n.world, n.world.tick, config.clock.tickHz, new Set())).toEqual([]);
  });
});

describe("a bare hand on a man: the right wrist led to him (kit/13-SHOP.md, section 6)", () => {
  // Where the wrist is led: from the man's eyes (the table's layout), down to the cheek or the shoulder, up to the crown.
  const rows: readonly [string, Man, Vec3, number, number][] = [
    ["a slap on Vince's cheek: the hand comes fast and goes", "Vince", [0.06, -0.04, 0], 8, 2],
    ["a pat on Donnie's shoulder: the hand comes slowly and rests", "Donnie", [-0.02, -0.28, 0.14], 40, 30],
    ["a pat on Sal's bald head: the hand comes slowly and rests on the crown", "Sal", [0, 0.1, 0.02], 50, 40],
    ["Donnie's hair messed up: the hand rests on the crown of his head", "Donnie", [-0.02, 0.1, 0], 40, 60],
  ];
  it.fails.each(rows)("%s: NOT MET (B2793)", (_name, man, off, ticks, hold) => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    const eyes = eyesOf(n.world, man);
    n.leadRight([eyes[0] + off[0], eyes[1] + off[1], eyes[2] + off[2]], ticks, hold);
    const got = play(n, 2 * ticks + hold + 120, null, "right");
    expect(got.heard, `the shop heard nothing of the hand on ${man}. The hands held the clay hand back (world.hands.more.right.blocked) on ${got.heldBack} ticks`).not.toEqual([]);
  });
});

describe("a peanut by hands (the talk's rows C6.m01 peanut.eat and C6.m05 peanut.in_glass)", () => {
  const peanuts = (world: World) => world.things.list.filter((t) => t.kind === "peanut" && t.where !== "away").map((t) => t.id);

  it.fails("a peanut is taken out of the bowl and let go over Sal's glass: peanut.in_glass is sent: NOT MET (B2793)", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    // The hand goes into the bowl and closes: the bowl is the only thing there for a take to name today.
    n.hands.add([{ do: "take", hand: "right", thing: "peanut_bowl" }, { do: "rest", hand: "right" }]);
    play(n, 240, "peanut_bowl", "right");
    const ids = peanuts(n.world);
    expect(ids, "no thing of kind peanut is in the room after the hand went into the bowl: there is no peanut for a hand to take").not.toEqual([]);
    const glass = n.world.things.list.find((t) => t.id === "glass.Sal")!;
    n.hands.add([{ do: "take", hand: "left", thing: ids[0] }, { do: "put", hand: "left", at: [glass.p[0], glass.p[2]], on: "glass.Sal" }, { do: "rest", hand: "left" }]);
    const got = play(n, 480, ids[0], "left");
    expect(got.heard, `the shop heard nothing of the peanut in Sal's glass; the table's rows for it: ${got.tableRows.join(", ") || "none"}`).toContain("peanut.in_glass");
  });

  it.fails("a peanut is taken out of the bowl and brought to the player's mouth: peanut.eat is sent: NOT MET (B2793)", () => {
    const n = nightByHands(null);
    n.night.engine.step(30);
    n.hands.add([{ do: "take", hand: "right", thing: "peanut_bowl" }, { do: "rest", hand: "right" }]);
    play(n, 240, "peanut_bowl", "right");
    const ids = peanuts(n.world);
    expect(ids, "no thing of kind peanut is in the room after the hand went into the bowl: there is no peanut for a hand to take").not.toEqual([]);
    n.hands.add([{ do: "take", hand: "right", thing: ids[0] }]);
    play(n, 180, ids[0], "right");
    const head = n.world.hands.head.p;
    n.leadRight([head[0], head[1] - 0.07, head[2] - 0.06], 40, 20);
    const got = play(n, 240, ids[0], "right");
    const things = n.world.game.happenings.filter((h) => (h as { name?: string }).name === "peanut.eat").length;
    expect(things, `nothing sent peanut.eat; the shop heard: ${got.heard.join(", ") || "nothing"}`).toBe(1);
  });
});
