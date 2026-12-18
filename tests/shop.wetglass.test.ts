// A FULL GLASS THROWN AT A MAN IS THE DRINK IN HIS FACE, ONCE; A DRY ONE BOUNCES OFF HIM (the lead's B8621, Dec 16,
// 2026; found by the player's hands on lead/gameplay 6d1c26d8: "table rows hit and spill on the same tick, but the
// shop says hands.throw.sal, not hands.drink.sal").
//
// kit/13-SHOP.md, section 6: "Pours or throws a drink in a man's face | the drink's own rows | He is wet for
// shop.dryOffSeconds". The table empties the glass on the tick of the hit and says it with one row "spill" on the
// man (src/scenes/table/things.ts, splashOn); the shop reads that row (src/shop/hears.ts, throwsHeard), not the
// fill the table has already taken to 0.
//
// The throw is a real one, as tests/table.peanutreplies.test.ts throws: the glass held, let go with a speed at his
// head as drawn, no row written by the test. Everything is asserted by ticks and by counts; no sound is made here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { noTurn, type Vec3 } from "../src/core/world";
import { hold, makeThing, release } from "../src/scenes/table";
import { SPLASH } from "../src/scenes/table/things";

type Man = "Sal" | "Vince" | "Donnie";
const key = (man: Man) => man.toLowerCase();

const start = (ticks = 300) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  night.engine.step(ticks);
  return night;
};

/** One throw of `id` (or of a new glass holding `fill`) at `man`, T seconds of flight, read for `ticks` ticks. */
const toss = (night: ReturnType<typeof start>, man: Man, fill: number, id: string | null = null, ticks = 150) => {
  const w = night.engine.world;
  const { p: eye } = w.hands.head;
  const from: Vec3 = [eye[0] * 0.5, eye[1] - 0.2, eye[2] - 0.35];
  const to = w.men[man].headDrawn!.p;
  const T = 0.35;
  const v: Vec3 = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + (9.81 * T) / 2, (to[2] - from[2]) / T];
  const glass = id === null ? makeThing(w.things, "glass", from, { owner: "You" }) : w.things.list.find((t) => t.id === id)!;
  if (id === null) glass.data.fill = fill;
  else {
    // The same glass taken up again where it lies: no hand's row is written, the fill is the table's own.
    glass.asleep = false;
  }
  expect(hold(w.things, glass.id, "right", { p: from, q: noTurn() })).toBeTruthy();
  release(w.things, glass.id, v);
  w.hands.more.right.lastHeld = glass.id;
  w.hands.more.right.letGoAt = w.tick;
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const heardBefore = night.set.shop.heardByHands().length;
  const soundsBefore = w.sound.events.length;
  const rows: string[] = [];
  for (let i = 0; i < ticks; i++) {
    const tick = w.tick;
    night.engine.step(1);
    for (const h of w.things.happened) if (h.id === glass.id && (h.what === "hit" || h.what === "spill") && h.on === man) rows.push(`${tick} ${h.what} ${h.on}${h.what === "spill" ? ` ${Number(h.speed).toFixed(2)}` : ` ${Number(h.speed) >= SPLASH.mps ? "fast" : "slow"}`}`);
  }
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event).filter((e) => e.startsWith("hands."));
  const heard = night.set.shop.heardByHands().slice(heardBefore).map((h) => `${h.tick} ${h.by} ${h.what}`);
  const sounds = w.sound.events.slice(soundsBefore).filter((s) => s.action === "play" && (s.id === "liquid.thrown" || s.id === "liquid.poured" || s.id === "hit.body")).map((s) => s.id);
  return { glass, rows, events, heard, sounds };
};

describe("a glass thrown at a man: the drink is credited by the table's spill, once, and a dry glass is a thing that bounces off him (B8621)", () => {
  it.each(["Sal", "Vince", "Donnie"] as const)("%s: the full glass is hands.drink once with liquid.thrown and no hands.throw; thrown again, dry, it is hands.throw once with hit.body and no hands.drink", (man) => {
    // B11013: at 300 Vince's rebound breaks on the floor (separate case below).
    // At 502, the measured right-controller release, it comes back intact on the felt.
    const night = start(man === "Vince" ? 502 : 300);
    const wet = toss(night, man, 0.5);
    // the table: one hit and one spill of the half it held, on the same tick, on him; the glass is empty after it
    const hit = wet.rows.find((r) => / hit /.test(r));
    const spill = wet.rows.filter((r) => / spill /.test(r));
    expect(hit, wet.rows.join("; ")).toBeDefined();
    expect(spill, wet.rows.join("; ")).toEqual([`${hit!.split(" ")[0]} spill ${man} 0.50`]);
    expect(hit).toBe(`${hit!.split(" ")[0]} hit ${man} fast`);
    expect(wet.glass.data.fill).toBe(0);
    // the shop: the drink in his face, heard once on the tick of the hit; nothing bounced off him
    expect(wet.heard).toEqual([`${hit!.split(" ")[0]} throw drink_splash.${man}`]);
    expect(wet.events).toEqual([`hands.drink.${key(man)}`]);
    expect(wet.sounds).toEqual(["liquid.thrown"]);
    // he is wet with it: the shop's own mark has its end
    const marks = (night.engine.world.shop as unknown as { marks?: Record<string, { wetUntil?: number | null }> }).marks?.[man];
    expect(typeof marks?.wetUntil, JSON.stringify(marks)).toBe("number");
    // the same glass, now dry, thrown again: it bounces off him, no drink is credited a second time
    if (man === "Vince") {
      expect(wet.glass.where).toBe("table");
      expect(wet.glass.data.broken).not.toBe(true);
    }
    const dry = toss(night, man, 0, wet.glass.id);
    expect(dry.glass).toBe(wet.glass);
    const hitDry = dry.rows.find((r) => / hit /.test(r));
    expect(hitDry, dry.rows.join("; ")).toBeDefined();
    expect(dry.rows.filter((r) => / spill /.test(r))).toEqual([]);
    expect(dry.heard).toEqual([`${hitDry!.split(" ")[0]} throw throw_other.${man}`]);
    expect(dry.events).toEqual([`hands.throw.${key(man)}`]);
    expect(dry.sounds).toEqual(["hit.body"]);
    console.log(`MEASURED ${man}: full glass ${wet.rows.join(", ")} -> ${wet.events.join(", ")} (${wet.sounds.join(", ")}); dry glass ${dry.rows.join(", ")} -> ${dry.events.join(", ")} (${dry.sounds.join(", ")})`);
  });

  it("Vince at tick 300: one drink, then a floor break; the same shards cannot be picked up", () => {
    const night = start();
    const { glass, rows, events, heard, sounds } = toss(night, "Vince", 0.5);
    expect(rows).toEqual(["316 hit Vince fast", "316 spill Vince 0.50"]);
    expect(heard).toEqual(["316 throw drink_splash.Vince"]);
    expect(events).toEqual(["hands.drink.vince"]);
    expect(sounds).toEqual(["liquid.thrown"]);
    expect(glass.data).toMatchObject({ fill: 0, broken: true, brokeOn: "floor", brokeTick: 346, brokeFill: 0 });
    expect(glass.where).toBe("shards");
    expect(hold(night.engine.world.things, glass.id, "right", { p: [...glass.p], q: noTurn() })).toBe(false);
    expect(glass.heldBy).toBeNull();
    expect(glass.where).toBe("shards");
  });

  it("a glass never filled, thrown at Sal: hands.throw once, no drink, no spill", () => {
    const night = start();
    const dry = toss(night, "Sal", 0);
    expect(dry.rows.filter((r) => / spill /.test(r))).toEqual([]);
    expect(dry.rows.some((r) => / hit /.test(r)), dry.rows.join("; ")).toBe(true);
    expect(dry.events).toEqual(["hands.throw.sal"]);
    expect(dry.sounds).toEqual(["hit.body"]);
  });
});
