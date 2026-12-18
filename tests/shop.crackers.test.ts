// One cracker pulled off the string by the hand and thrown (kit/13-SHOP.md, section 5: "pull one off and throw it").
// The index finger closed on the held, unlit string is the pull (src/shop/hears.ts, worksHeard); the shop names one
// `firecracker` made out of the string and the table makes it (world.shop.made); thrown at a man it is the string's
// own use, use.firecrackers.single.<man>, and that cracker is sent away as gone off (world.shop.gone). In ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Inputs, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { createShopEngine, CRACKERS_ON_A_STRING } from "../src/shop/engine";
import { useOfPress, usePress } from "../src/shop/gags";
import { actOfThrownThing, CRACKER_GOES_OFF_MPS, crackersLanded, FLIGHT_SECONDS, newWorkMemory, throwsHeard, worksHeard } from "../src/shop/hears";
import { usePieces, USES_LOOK, type UsesShown } from "../src/shop/uses";

const HZ = config.clock.tickHz;
const newWorld = (): World => emptyWorld(config, config.seed, "capture", "hand.before-draw");
const pinched = (pinch: number): Inputs => ({ hands: { left: { pinch: 0 }, right: { pinch } } }) as unknown as Inputs;

describe("the string in the hand (worksHeard)", () => {
  it("the index finger closed anew on the unlit string pulls one cracker off, once for each closing; in the lighter's flame it is lit instead, and a lit string gives none", () => {
    const world = newWorld();
    const mem = newWorkMemory();
    const string = makeThing(world.things, "firecrackers", [0.2, TABLE.feltY + 0.2, 0.3], { id: "bought.1" });
    world.hands.right.holds = string.id;
    string.heldBy = "right";
    string.where = "hand";
    world.hands.right.gripBlend = 1;
    const tick = (pinch: number): string[] => worksHeard(world, pinched(pinch), mem).map((u) => `${u.item}.${u.kind}`);
    expect(tick(1)).toEqual([]); // the closing that took it works nothing
    expect(tick(0)).toEqual([]);
    expect(tick(1)).toEqual(["firecrackers.pull_single"]);
    expect(tick(1)).toEqual([]); // held closed: no second pull
    expect(tick(0)).toEqual([]);
    expect(tick(1)).toEqual(["firecrackers.pull_single"]);
    // the lit lighter in the other hand, its flame at the string: the string is lit, and no cracker comes off it after
    const lighter = makeThing(world.things, "lighter", [0.22, TABLE.feltY + 0.2, 0.3], { id: "t.lighter" });
    world.hands.left.holds = lighter.id;
    world.hands.left.gripBlend = 1;
    world.shop.lighterLit = true;
    // A grip read on one side alone is stale: the lighter still lies on the table.
    expect(tick(0)).toEqual([]);
    lighter.heldBy = "left";
    lighter.where = "hand";
    expect(tick(0)).toEqual(["firecrackers.light_string"]);
    expect(tick(1)).toEqual([]);
    world.hands.left.holds = null;
    lighter.heldBy = null;
    lighter.where = "table";
    // The lighter let go of with its flame up: its lid shuts (tests/shop.lightershut.test.ts). No cracker comes off the lit string.
    expect(tick(0)).toEqual(["lighter.shut"]);
    expect(tick(1)).toEqual([]);
  });
});

describe("a cracker thrown at a man (actOfThrownThing)", () => {
  it("is the string's own use and names the row that made it; the string thrown whole is any other thing", () => {
    expect(actOfThrownThing({ kind: "firecracker", data: { made: "made.3", from: "bought.1" } }, "Vince")).toEqual({ use: { item: "firecrackers", kind: "throw_single", man: "Vince", cracker: "made.3" } });
    expect(actOfThrownThing({ kind: "firecracker", data: {} }, "Vince")).toEqual({ use: { item: "firecrackers", kind: "throw_single", man: "Vince" } });
    expect(actOfThrownThing({ kind: "firecrackers", data: {} }, "Vince")).toEqual({ hand: { kind: "throw_other", man: "Vince" } });
    // both are uses a press may name
    expect(useOfPress(usePress({ item: "firecrackers", kind: "pull_single" }))).toEqual({ item: "firecrackers", kind: "pull_single" });
    expect(useOfPress(usePress({ item: "firecrackers", kind: "throw_single", man: "Sal", cracker: "made.1" }))).toEqual({ item: "firecrackers", kind: "throw_single", man: "Sal", cracker: "made.1" });
  });
});

describe("a cracker the hand threw that came down on anything but a man (crackersLanded)", () => {
  it("goes off once, at CRACKER_GOES_OFF_MPS or faster, within the flight; not one set down, not one no hand of his threw, not the string, and not one already answered at a man", () => {
    const world = newWorld();
    const cracker = makeThing(world.things, "firecracker", [0.3, TABLE.feltY + 0.01, 0.2], { id: "made.1", data: { made: "made.1", from: "bought.1" } });
    const string = makeThing(world.things, "firecrackers", [0.1, TABLE.feltY + 0.01, 0.2], { id: "bought.1" });
    const more = world.hands.more as unknown as Record<"left" | "right", { lastHeld: string | null; letGoAt: number }>;
    const says = (id: string, what: "landed" | "hit", on: string, speed: number): void => {
      world.things.happened = [{ what, id, at: [0.3, TABLE.feltY, 0.2], speed, on }];
    };
    const heard = new Set<string>();
    const at = (tick: number): string[] => crackersLanded(world, tick, HZ, heard).map((c) => `${c.thing} of ${c.made}`);
    // no hand let it go: nothing
    says(cracker.id, "landed", "felt", 4);
    expect(at(100)).toEqual([]);
    more.right.lastHeld = cracker.id;
    more.right.letGoAt = 100;
    // set down or let fall a finger's width
    says(cracker.id, "landed", "felt", CRACKER_GOES_OFF_MPS - 0.01);
    expect(at(110)).toEqual([]);
    // on a man: the throw's own answer, not this
    says(cracker.id, "hit", "Sal", 4);
    expect(at(110)).toEqual([]);
    // thrown, come down on the felt: it goes off, once for the flight
    says(cracker.id, "landed", "felt", CRACKER_GOES_OFF_MPS);
    expect(at(120)).toEqual(["made.1 of made.1"]);
    expect(at(121)).toEqual([]);
    // a new flight, off the wall, then too late
    more.right.letGoAt = 400;
    says(cracker.id, "hit", "wall", 5);
    expect(at(400 + FLIGHT_SECONDS * HZ + 1)).toEqual([]);
    expect(at(410)).toEqual(["made.1 of made.1"]);
    // a flight answered at a man is not answered again where it falls after
    more.right.letGoAt = 800;
    says(cracker.id, "hit", "Vince", 5);
    expect(throwsHeard(world, 810, HZ, heard).map((t) => t.act)).toEqual([{ use: { item: "firecrackers", kind: "throw_single", man: "Vince", cracker: "made.1" } }]);
    says(cracker.id, "landed", "floor", 5);
    expect(at(820)).toEqual([]);
    // the string thrown whole does not go off
    more.left.lastHeld = string.id;
    more.left.letGoAt = 900;
    says(string.id, "landed", "floor", 5);
    expect(at(910)).toEqual([]);
    expect(() => crackersLanded({} as World, 1, HZ, heard)).not.toThrow();
  });
});

describe("through the game: the shop names it, the table makes it and sends it away", () => {
  it("one pulled off, then thrown down on the felt by the hand: the table says it landed, crackers.single is asked for where it lies, the room hears a bang, a pop is drawn there, and the cracker is sent away; no event is raised", () => {
    const night = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:firecrackers"] }, { tick: 900, presses: [usePress({ item: "firecrackers", kind: "pull_single" })] }] });
    const w = night.engine.world;
    for (let i = 0; i < 1000; i++) night.engine.step(1);
    const cracker = w.things.list.find((t) => t.kind === "firecracker" && t.where !== "away");
    expect(cracker, "the pulled-off cracker in the room").toBeTruthy();
    if (!cracker) return;
    const before = night.set.shop.dispatchedEvents().length;
    const sounds = w.sound.events.length;
    // the hand's own say: it let this cracker go on this tick; the cracker a hand's height over the felt, going down
    const more = w.hands.more as unknown as Record<"left" | "right", { lastHeld: string | null; letGoAt: number }>;
    const said: string[] = [];
    const gone: string[] = [];
    let bang: number | null = null;
    let pops = 0;
    cracker.p = [0.1, TABLE.feltY + 0.3, 0.15];
    cracker.v = [0, -2.5, 0];
    cracker.asleep = false;
    const letGo = w.tick;
    for (let i = 0; i < 90; i++) {
      more.right.lastHeld = cracker.id;
      more.right.letGoAt = letGo;
      night.engine.step(1);
      for (const h of w.things.happened) if (h.id === cracker.id) said.push(`${h.what} on ${h.on} at ${h.speed.toFixed(2)} @${w.tick}`);
      for (const id of w.shop.gone) gone.push(`${id} @${w.tick}`);
      if (bang === null && w.shop.bangTick !== null && w.shop.bangTick >= letGo) bang = w.shop.bangTick;
      const shown: UsesShown = { flame: false, spray: false, fire: 0, flash: 0, pops: 0, blast: false, cloud: 0, rocket: 0 };
      Object.assign(shown, usePieces(w, w.tick, () => true, config));
      pops = Math.max(pops, shown.pops);
    }
    const rows = w.sound.events.slice(sounds).filter((r) => r.id === "crackers.single");
    console.log(`MEASURED a pulled-off cracker thrown down on the felt: the table's rows ${said.join(", ")}; crackers.single ${rows.map((r) => `@${r.tick} from ${String(r.source)} at ${(r.at ?? []).map((v) => v.toFixed(2)).join(",")}`).join("; ")}; gone ${gone.join(", ")}; bang tick ${bang}; most pops drawn in a tick ${pops}`);
    expect(said.length).toBeGreaterThan(0);
    expect(rows).toHaveLength(1);
    expect(rows[0].source).toBe("firecracker");
    expect(Math.hypot((rows[0].at as number[])[0] - 0.1, (rows[0].at as number[])[2] - 0.15)).toBeLessThan(0.1);
    expect(gone.map((g) => g.split(" @")[0])).toEqual([cracker.data?.made]);
    expect(bang).toBe(rows[0].tick);
    expect(pops).toBe(1);
    expect(cracker.where).toBe("away");
    expect(night.set.shop.dispatchedEvents().length).toBe(before);
  });

  it("two pulled off, one thrown at Sal: two crackers lie where the string is, each with its made name; the thrown one is gone, crackers.single is asked for at Sal and use.firecrackers.single.sal is raised once; no other is made", () => {
    const script = [
      { tick: 30, presses: ["shop.buy:firecrackers"] },
      { tick: 900, presses: [usePress({ item: "firecrackers", kind: "pull_single" })] },
      { tick: 960, presses: [usePress({ item: "firecrackers", kind: "pull_single" })] },
      { tick: 1100, presses: [usePress({ item: "firecrackers", kind: "throw_single", man: "Sal", cracker: "made.1" })] },
    ];
    const night = startNight({ preset: "night.later", script });
    const w = night.engine.world;
    const made: string[] = [];
    const gone: string[] = [];
    let crackersAt1090 = -1;
    for (let i = 0; i < 1300; i++) {
      night.engine.step(1);
      for (const m of w.shop.made) made.push(`${m.id} ${m.kind} x${m.count} from ${m.from} @${w.tick}`);
      for (const id of w.shop.gone) gone.push(`${id} @${w.tick}`);
      if (w.tick === 1090) crackersAt1090 = w.things.list.filter((t) => t.kind === "firecracker" && t.where !== "away").length;
    }
    const string = w.things.list.find((t) => t.kind === "firecrackers");
    const crackers = w.things.list.filter((t) => t.kind === "firecracker");
    const events = night.set.shop.dispatchedEvents().map((e) => (typeof e === "string" ? e : (e as { event: string }).event));
    const singles = w.sound.events.filter((r) => r.id === "crackers.single");
    console.log(`MEASURED two crackers pulled off and one thrown: made ${made.join("; ")}; gone ${gone.join("; ")}; crackers in the room on tick 1090: ${crackersAt1090}; at the end: ${crackers.map((t) => `${t.id} ${t.where}`).join(", ")}; crackers.single asked for on ${singles.map((r) => `tick ${r.tick} from ${String(r.source)}`).join(", ")}`);
    expect(string?.where, "the string stays").not.toBe("away");
    expect(made.map((m) => m.split(" @")[0])).toEqual([`made.1 firecracker x1 from ${string?.id}`, `made.2 firecracker x1 from ${string?.id}`]);
    expect(crackersAt1090).toBe(2);
    expect(gone.map((g) => g.split(" @")[0])).toEqual(["made.1"]);
    expect(crackers.filter((t) => t.where !== "away").map((t) => t.data?.made)).toEqual(["made.2"]);
    expect(singles).toHaveLength(1);
    expect(singles[0].source).toBe("Sal");
    expect(events.filter((e) => e.startsWith("use.firecrackers."))).toEqual(["use.firecrackers.single.sal"]);
  });

  it("a string gives no more crackers than go off when it is lit, and a new night counts again", () => {
    expect(CRACKERS_ON_A_STRING).toBe(USES_LOOK.stringPops);
    const night = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:firecrackers"] }] });
    const w = night.engine.world;
    for (let i = 0; i < 900; i++) night.engine.step(1);
    const engine = night.set.shop.engine();
    const string = w.things.list.find((t) => t.kind === "firecrackers");
    expect(string).toBeTruthy();
    let named = 0;
    for (let i = 0; i < CRACKERS_ON_A_STRING + 3; i++) {
      engine.useItem({ item: "firecrackers", kind: "pull_single" }, { uid: (string as { id: string }).id, kind: "firecrackers" });
      night.engine.step(1);
      named += w.shop.made.filter((m) => m.kind === "firecracker").length;
    }
    expect(named).toBe(CRACKERS_ON_A_STRING);
    // a pull that names no string in the room makes nothing
    const lone = createShopEngine();
    lone.useItem({ item: "firecrackers", kind: "pull_single" });
    lone.useItem({ item: "firecrackers", kind: "pull_single" }, { uid: "bought.77", kind: "firecrackers" });
    const other = startNight({ preset: "night.later" }).engine.world;
    lone.syncWorld(other);
    expect(other.shop.made).toEqual([]);
  });
});
