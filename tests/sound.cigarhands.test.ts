// THE PLAYER'S OWN CIGAR BY HIS REAL HANDS, HEARD IN THE WHOLE GAME (the lead's B8418, Dec 16, 2026: "prove as many
// free-hand sounds as possible, fix missing triggers at source"; his B8468: "keep all genuine ashtray events").
//
// WHAT IS ASKED: one night of the page's own systems (startNight, night.later, seed 1987: the engine, the table, the
// men, the shop, the sound), played by the hands' scripted source; no press, nothing set by hand, no row made up.
//   1. The empty right hand closes at the open cigar box; the shop makes the one cigar and the hand takes it.
//   2. The left hand takes the table's cutter, brings it to the cigar's mouth end and closes its index finger anew:
//      the shop says cigar.cut, and the sound plays cigar.cut once, on that tick, at the mouth end.
//   3. The cutter is put down; the left hand takes the table's lighter and flicks it; the cigar's foot is brought
//      to the flame: the shop says cigar.light, and the sound plays cigar.light once, on that tick.
//   4. The mouth end is brought to his mouth: the shop counts a draw (world.shop.cigar.drawTick). No sound of it:
//      the list has no row of the player's draw (cigar.draw is "the tip of Sal's cigar"); printed, the lead's to rule.
//   5. The lit foot is pressed in his ashtray: the shop puts it out (it says no cue) and the sound plays cigar.ash
//      once, on the tick it went out, at the ashtray; the foot is within the shop's own CIGAR.ashtrayM of it.
// A bar is a tick: each sound's row stands on the tick of the shop's own row or state. Seconds are not asked.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how any of it sounds, a person's hands. MEASURED in Node; a real
// headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { mouthOf } from "../src/scenes/table/peanut";
import { CIGAR, cigarEndsOf } from "../src/shop/cigar";
import { CIGAR_OUT_ID } from "../src/sound/things";

type Side = "left" | "right";
/** A wrist led to a place over so many ticks and held there after: its fingers closed, open, or as the source has them. */
interface Leg { side: Side; to: Vec3; ticks: number; close?: boolean; open?: boolean }

describe("the player's cigar by his real hands, in the whole game (night.later, seed 1987)", () => {
  it("taken from the box, cut, lit, drawn on and pressed out in the ashtray: cigar.cut, cigar.light and cigar.ash once each, each on the tick of the shop's own row or state", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    let legs: Leg[] = [];
    let legsFrom = 0;
    let legsStart: Partial<Record<Side, Vec3>> = {};
    let work: { from: number; ticks: number } | null = null;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        for (const side of ["left", "right"] as const) {
          const mine = legs.filter((l) => l.side === side);
          if (!mine.length) continue;
          let k = n - legsFrom;
          let i = 0;
          while (i < mine.length && k >= mine[i]!.ticks) k -= mine[i++]!.ticks;
          const hand = inputs.hands[side];
          const start = (legsStart[side] ??= [hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]]);
          const at = Math.min(i, mine.length - 1);
          const leg = mine[at]!;
          const a = at === 0 ? start : mine[at - 1]!.to;
          const u = i < mine.length ? (k + 1) / leg.ticks : 1;
          hand.wrist = { p: [a[0] + (leg.to[0] - a[0]) * u, a[1] + (leg.to[1] - a[1]) * u, a[2] + (leg.to[2] - a[2]) * u], q: hand.wrist.q };
          if (leg.close) {
            hand.curl = [1, 1, 1, 1, 1];
            hand.pinch = 1;
          }
          if (leg.open) {
            hand.curl = [0, 0, 0, 0, 0];
            hand.pinch = 0;
          }
        }
        if (work && n >= work.from && n < work.from + work.ticks) {
          // The left index finger open, closed, open, closed, open, open: sixths of the stay (as tests/sound.cigarsays.test.ts).
          const h = (n - work.from) / work.ticks;
          inputs.hands.left.pinch = h < 2 / 3 && Math.floor(h * 6) % 2 === 1 ? 1 : 0;
        }
        n++;
        return inputs;
      },
    } as unknown as InputSource);

    const said: { tick: number; cue: string; at: Vec3 }[] = [];
    let wasLit = false;
    const wentOut: number[] = [];
    const litOn: number[] = [];
    const play = (ticks: number) => {
      for (let i = 0; i < ticks; i++) {
        const tick = world.tick;
        night.engine.step(1);
        for (const h of world.things.happened as readonly { what: string; cue?: string; at: Vec3 }[]) if (h.what === "activity" && h.cue?.startsWith("cigar.")) said.push({ tick, cue: h.cue, at: h.at });
        const lit = world.shop.cigar?.lit === true;
        if (lit && !wasLit) litOn.push(tick);
        if (!lit && wasLit) wentOut.push(tick);
        wasLit = lit;
      }
    };
    const lead = (list: Leg[]) => {
      legs = list;
      legsFrom = n;
      legsStart = {};
    };
    const thing = (id: string) => world.things.list.find((t: Thing) => t.id === id)!;
    const ofKind = (kind: string) => world.things.list.find((t: Thing) => t.kind === kind && t.where !== "away")!;
    /** Where a held thing is drawn in the hand (the hands' own pose of it), or where the thing lies. */
    const placeOf = (side: Side, id: string): Vec3 => (world.hands.more?.[side]?.thing?.p as Vec3 | undefined) ?? thing(id).p;
    const heard = (id: string) => world.sound.events.filter((e) => e.id === id && e.action === "play");

    play(120);
    const box = ofKind("cigar_box");
    const tray = ofKind("ashtray");
    expect(world.shop.cigar ?? null, "no cigar before the hand goes to the box").toBeNull();

    // 1. The empty right hand goes over the box and closes: the shop makes the cigar; the hand takes it as any thing.
    const overBox: Vec3 = [box.p[0], box.p[1] + 0.08, box.p[2]];
    lead([{ side: "right", to: overBox, ticks: 60, open: true }, { side: "right", to: overBox, ticks: 40, close: true }]);
    play(110);
    lead([]);
    const id = world.shop.cigar?.thing as string;
    expect(typeof id, "the shop made a cigar").toBe("string");
    hands.add([{ do: "take", hand: "right", thing: id }]);
    play(150);
    expect(world.hands.right.holds, "the right hand holds the cigar").toBe(id);
    const cigar = thing(id);
    const ends = () => cigarEndsOf(world, cigar)!;
    /** Where the right wrist must go for an end of the cigar to stand at a place. */
    const wristFor = (end: "foot" | "mouth", at: Vec3): Vec3 => {
      const e = ends()[end];
      const w = world.hands.right.wrist.p;
      return [w[0] + at[0] - e[0], w[1] + at[1] - e[1], w[2] + at[2] - e[2]];
    };

    // 2. The cutter in the left hand, at the mouth end, its index finger closing anew.
    hands.add([{ do: "take", hand: "left", thing: "cigar_cutter" }]);
    play(150);
    expect(world.hands.left.holds, "the left hand holds the cutter").toBe("cigar_cutter");
    {
      const c = placeOf("left", "cigar_cutter");
      const w = world.hands.left.wrist.p;
      const m = ends().mouth;
      const to: Vec3 = [w[0] + m[0] - c[0], w[1] + m[1] - c[1], w[2] + m[2] - c[2]];
      lead([{ side: "left", to, ticks: 60 }, { side: "left", to, ticks: 200 }]);
      play(70);
      work = { from: n, ticks: 60 };
      play(90);
      lead([]);
    }
    expect(world.shop.cigar?.cut, "the shop says it is cut").toBe(true);
    const cuts = said.filter((s) => s.cue === "cigar.cut");
    expect(cuts.length, "the shop's row of the cut").toBe(1);
    expect(heard("cigar.cut").map((e) => e.tick)).toEqual([cuts[0]!.tick]);
    expect(heard("cigar.cut")[0]!.at, "at the mouth end").toEqual([cuts[0]!.at[0], cuts[0]!.at[1], cuts[0]!.at[2]]);

    // 3. The cutter put down, the lighter taken and flicked, the foot brought to the flame.
    hands.add([{ do: "drop", hand: "left" }]);
    play(120);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    play(150);
    expect(world.hands.left.holds, "the left hand holds the lighter").toBe("lighter");
    work = { from: n, ticks: 60 };
    play(90);
    expect(world.shop.lighterLit, "the lighter is lit").toBe(true);
    expect(litOn, "not lit before the flame").toEqual([]);
    {
      const l = placeOf("left", "lighter");
      const to = wristFor("foot", [l[0], l[1] + 0.04, l[2]]);
      lead([{ side: "right", to, ticks: 60, close: true }, { side: "right", to, ticks: 30, close: true }]);
      play(95);
    }
    expect(world.shop.cigar?.lit, "the shop says it is lit").toBe(true);
    const lights = said.filter((s) => s.cue === "cigar.light");
    expect(lights.length, "the shop's row of the lighting").toBe(1);
    expect(litOn).toEqual([lights[0]!.tick]);
    expect(heard("cigar.light").map((e) => e.tick)).toEqual([lights[0]!.tick]);
    expect(heard(CIGAR_OUT_ID), "no ash while it burns").toEqual([]);

    // 4. The mouth end to his mouth: a draw is counted, and nothing of the cigar's sounds on it.
    {
      const to = wristFor("mouth", mouthOf(world) as Vec3);
      lead([{ side: "right", to, ticks: 60, close: true }, { side: "right", to, ticks: 30, close: true }]);
      play(95);
    }
    const drawTick = world.shop.cigar?.drawTick ?? null;
    expect(drawTick, "the shop counted a draw").not.toBeNull();
    expect(world.sound.events.filter((e) => e.id.startsWith("cigar.") && e.tick >= lights[0]!.tick + 1), "no sound of the cigar's on the draw").toEqual([]);
    expect(world.shop.cigar?.lit, "still lit at his mouth").toBe(true);

    // 5. The lit foot pressed in the ashtray: out, and the ash is heard there on that tick.
    {
      const to = wristFor("foot", [tray.p[0], tray.p[1] + 0.03, tray.p[2]]);
      lead([{ side: "right", to, ticks: 80, close: true }, { side: "right", to, ticks: 40, close: true }]);
      play(125);
    }
    expect(world.shop.cigar?.lit, "the shop says it is out").toBe(false);
    expect(wentOut.length, "it went out once").toBe(1);
    const foot = ends().foot;
    const reach = Math.hypot(foot[0] - tray.p[0], foot[1] - tray.p[1], foot[2] - tray.p[2]);
    expect(reach, "the foot is at the ashtray by the shop's own number").toBeLessThanOrEqual(CIGAR.ashtrayM);
    expect(world.hands.right.holds, "the hand still holds it").toBe(id);
    const ash = heard(CIGAR_OUT_ID);
    expect(ash.map((e) => e.tick)).toEqual([wentOut[0]!]);
    expect(ash[0]!.at, "at the ashtray").toEqual([tray.p[0], tray.p[1], tray.p[2]]);
    // Held on there, out: no second ash.
    play(60);
    expect(heard(CIGAR_OUT_ID).length).toBe(1);
    expect(heard("cigar.cut").length).toBe(1);
    expect(heard("cigar.light").length).toBe(1);
    const hz = night.engine.ctx.clock.tickHz;
    console.log(`MEASURED the cigar by hands (night.later, seed 1987): ${id}; cigar.cut on tick ${cuts[0]!.tick}, cigar.light on tick ${lights[0]!.tick}, the draw counted on tick ${drawTick} (no sound: the list has none of the player's), out and cigar.ash on tick ${wentOut[0]} with the foot ${(reach * 1000).toFixed(0)} mm from the ashtray's middle; lit for ${((wentOut[0]! - lights[0]!.tick) / hz).toFixed(1)} s`);
  }, 120000);
});
