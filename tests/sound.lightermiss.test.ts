// THE LIGHTER THAT DOES NOT CATCH, BY THE PLAYER'S OWN TWO HANDS (the lead's B8267, Dec 16, 2026: "build the missing
// lighter miss ... from real player actions if applicable (check kit, not forced triggers)"; his B8126: "no random
// failure on proper flick").
//
// THE ONE REAL MISS: kit/13-SHOP.md, section 5: the extinguisher's blast "puts out the flare, the lighter, the cigar".
// A lighter flicked while the player's other hand squeezes the extinguisher does not light. The shop's builder made
// that so (src/shop/items.ts, the use is noted "lighter_missed"; tests/shop.lightermiss.test.ts) and the lead's line
// of src/shop/engine.ts says it as an action: a row `{ what: "activity", cue: "lighter.miss" }` at the lighter. The
// sound listens (ACTIVITY_SOUNDS, src/sound/things.ts) and plays the list's row lighter.miss, "the wheel is struck
// and it does not catch". No chance is in it: out of the blast a flick lights, every time.
//
// WHAT IS ASKED, in a played night with no `shop.use:` press and no gag (the one press is the card's own
// `shop.buy:extinguisher`): the right hand takes the extinguisher, closes its index finger once (the pin) and again
// and holds (the blast); the left hand takes the table's own lighter and closes its index finger once. Then:
//   (1) the shop says lighter.miss once, and lighter.miss plays once, on that tick, at the lighter;
//   (2) on that flick no flame comes up, and lighter.strike, lighter.open and the flame's loop do not play;
//   (3) the right finger opened (the blast over), the left closes again: the flame comes up, lighter.strike and
//       lighter.open play once each on that tick, and lighter.miss has still played once;
//   (4) every action said in the night is heard (unheardActivities empty).
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds, a real hand's pinch. MEASURED in Node, by ticks.
// Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { ACTIVITY_SOUNDS, unheardActivities } from "../src/sound/things";

describe("the lighter flicked in the extinguisher's blast", () => {
  it("by two hands: one lighter.miss at the lighter and no flame; the blast let go, the next flick lights with the wheel and the lid", () => {
    expect(ACTIVITY_SOUNDS.filter((l) => l.cue === "lighter.miss")).toEqual([{ cue: "lighter.miss", id: "lighter.miss" }]);
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    const pinch = { left: 0, right: 0 };
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:extinguisher");
        inputs.hands.left.pinch = pinch.left;
        inputs.hands.right.pinch = pinch.right;
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const lit: number[] = [];
    const missed: { tick: number; at: Vec3 }[] = [];
    const opened: number[] = [];
    const unheard = new Set<string>();
    const uses: string[] = [];
    let was = false;
    const play = (ticks: number) => {
      for (let i = 0; i < ticks; i++) {
        const tick = world.tick;
        night.engine.step(1);
        const now = world.shop.lighterLit === true;
        if (now && !was) lit.push(tick);
        was = now;
        for (const h of world.things.happened as readonly { what: string; cue?: string; at: Vec3 }[]) {
          if (h.what !== "activity") continue;
          if (h.cue === "lighter.miss") missed.push({ tick, at: [h.at[0], h.at[1], h.at[2]] });
          if (h.cue === "lighter.open") opened.push(tick);
        }
        for (const cue of unheardActivities(world).keys()) unheard.add(cue);
        for (const p of world.hands.presses) if (p.startsWith("shop.use:") || p.startsWith("shop.hands:")) uses.push(`${tick} ${p}`);
      }
    };
    const before = new Set(world.things.list.map((t) => t.id));
    let ext: string | null = null;
    for (let i = 0; i < 2400 && ext === null; i++) {
      play(1);
      ext = world.things.list.find((t) => !before.has(t.id) && t.kind === "extinguisher" && t.asleep)?.id ?? null;
    }
    expect(ext, "no extinguisher to take in 2,400 ticks").not.toBeNull();
    expect(world.things.list.some((t) => t.id === "lighter"), "the table's own lighter lies there").toBe(true);
    play(120);
    hands.add([{ do: "take", hand: "right", thing: ext! }]);
    play(150);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    play(150);
    expect(world.hands.right.holds, "the right hand holds the extinguisher").toBe(ext);
    expect(world.hands.left.holds, "the left hand holds the lighter").toBe("lighter");
    const of = (sound: string) => world.sound.events.filter((e) => e.id === sound).map((e) => `${e.tick} ${e.action}`);
    const strikesBefore = of("lighter.strike").length;
    // the pin: the right finger closed and opened; the blast: closed again and held
    play(10);
    pinch.right = 1;
    play(10);
    pinch.right = 0;
    play(10);
    pinch.right = 1;
    play(20);
    const blasting = (night.engine.world as World).shop.blast !== null;
    // the flick in the blast: the left finger closed once, and opened
    const flickFrom = world.tick;
    pinch.left = 1;
    play(10);
    pinch.left = 0;
    play(20);
    const litInBlast = lit.filter((t) => t >= flickFrom);
    const missPlays = of("lighter.miss");
    const strikesInBlast = of("lighter.strike").length - strikesBefore;
    const flameInBlast = of("lighter.flame").filter((r) => Number(r.split(" ")[0]) >= flickFrom && r.endsWith("play"));
    // the blast let go; the next flick
    pinch.right = 0;
    play(30);
    const secondFrom = world.tick;
    pinch.left = 1;
    play(10);
    pinch.left = 0;
    play(30);
    console.log(`MEASURED the miss by hands (night.later, seed 1987): ${ext}; the blast drawn while squeezed: ${blasting}; the flick in the blast from tick ${flickFrom}: the shop's lighter.miss rows on ${missed.map((m) => m.tick).join(", ") || "none"}; lighter.miss ${missPlays.join(", ") || "none"}; flames in the blast ${litInBlast.length}, wheels ${strikesInBlast}; the second flick from tick ${secondFrom}: lit on ${lit.filter((t) => t >= secondFrom).join(", ") || "none"}; lighter.open rows ${opened.join(", ") || "none"}; lighter.strike ${of("lighter.strike").join(", ") || "none"}; lighter.open ${of("lighter.open").join(", ") || "none"}; presses of a use ${uses.length}`);
    // (1)
    expect(missed.length, "the shop says the miss once").toBe(1);
    expect(missed[0]!.tick).toBeGreaterThanOrEqual(flickFrom);
    expect(missPlays).toEqual([`${missed[0]!.tick} play`]);
    const heard = world.sound.events.find((e) => e.id === "lighter.miss")!;
    expect(heard.at).toEqual(missed[0]!.at);
    const lighter = world.things.list.find((t) => t.id === "lighter")!;
    expect(Math.hypot(heard.at![0] - lighter.p[0], heard.at![1] - lighter.p[1], heard.at![2] - lighter.p[2]), "at the lighter in the hand").toBeLessThan(0.3);
    // (2)
    expect(litInBlast).toEqual([]);
    expect(strikesInBlast).toBe(0);
    expect(flameInBlast).toEqual([]);
    expect(opened.filter((t) => t < secondFrom)).toEqual([]);
    // (3)
    const litAfter = lit.filter((t) => t >= secondFrom);
    expect(litAfter.length, "the flame came up once after the blast").toBe(1);
    expect(of("lighter.strike").slice(strikesBefore)).toEqual([`${litAfter[0]} play`]);
    expect(opened).toEqual([litAfter[0]]);
    expect(of("lighter.open")).toEqual([`${litAfter[0]} play`]);
    expect(of("lighter.miss").length).toBe(1);
    // (4)
    expect([...unheard]).toEqual([]);
  }, 120000);
});
