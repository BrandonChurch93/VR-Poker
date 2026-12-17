// A MARK ON A MAN LASTS THROUGH WHAT HE SAYS ABOUT IT (src/shop/markhold.ts; the lead's mail, Dec 15, 2026). Pure
// rows on the rule, and a real night: night.later, seed 1987, the extinguisher bought by the card's press and
// blasted at Vince. Asserted by ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import type { SpokenLine } from "../src/core/world";
import { MARK_HOLD, MARK_MOMENTS, markHeldStep, newMarkHeld } from "../src/shop/markhold";
import { readTheList, silentLengths } from "../src/sound/testing/listread";

const use = (a: Record<string, unknown>): string => `shop.use:${JSON.stringify(a)}`;
const line = (momentId: string, startTick: number, endTick: number, speaker: SpokenLine["speaker"] = "Vince", cutTick: number | null = null): SpokenLine => ({ lineId: "x", speaker, what: "line", startTick, endTick, cutTick, momentId });

describe("markHeldStep (no night)", () => {
  const FADE = 480;
  it("put on with his line not said: whole for waitTicks at the most; his line said: until is its end + the fade; after: nothing, and never past waitTicks + maxLineTicks + the fade", () => {
    const h = newMarkHeld();
    const said = new Set<string>();
    // Put on tick 413: the game's own end 893.
    expect(markHeldStep(h, "soot", "Vince", 893, 413, FADE, [], said)).toBe(413 + MARK_HOLD.waitTicks + FADE);
    // The game's own mark runs out on 893: the drawn one stands.
    expect(markHeldStep(h, "soot", "Vince", null, 893, FADE, [], said)).toBe(413 + MARK_HOLD.waitTicks + FADE);
    // Another man's line of the same moment and his own line of another moment change nothing.
    expect(markHeldStep(h, "soot", "Vince", null, 1000, FADE, [line(MARK_MOMENTS.soot.Vince, 990, 1100, "Sal"), line("B1.m01", 990, 1100)], said)).toBe(413 + MARK_HOLD.waitTicks + FADE);
    expect(said.size).toBe(0);
    // His line, ticks 1592 to 1671 (the men's builder's measure).
    expect(markHeldStep(h, "soot", "Vince", null, 1592, FADE, [line(MARK_MOMENTS.soot.Vince, 1592, 1671)], said)).toBe(1671 + FADE);
    expect(said.has(MARK_MOMENTS.soot.Vince)).toBe(true);
    for (let t = 1593; t < 1671 + FADE; t++) expect(markHeldStep(h, "soot", "Vince", null, t, FADE, t <= 1671 ? [line(MARK_MOMENTS.soot.Vince, 1592, 1671)] : [], said)).toBe(1671 + FADE);
    expect(markHeldStep(h, "soot", "Vince", null, 1671 + FADE, FADE, [], said)).toBeNull();
    // Put on again the same night: his line is said once a night, so the game's own length.
    expect(markHeldStep(h, "soot", "Vince", 3480, 3000, FADE, [], said)).toBe(3480);
    expect(markHeldStep(h, "soot", "Vince", null, 3480, FADE, [], said)).toBeNull();
  });
  it("his line never comes: the mark is whole to since + waitTicks and gone the fade's length later; a line that would never end holds it maxLineTicks; taken off before its time (a new night) the drawn one goes too", () => {
    const h = newMarkHeld();
    const said = new Set<string>();
    let last = -1;
    for (let t = 100; t < 100 + MARK_HOLD.waitTicks + FADE + 5; t++) {
      const u = markHeldStep(h, "frost", "Sal", t < 100 + FADE ? 100 + FADE : null, t, FADE, [], said);
      if (u !== null) last = t;
    }
    expect(last).toBe(100 + MARK_HOLD.waitTicks + FADE - 1);
    const g = newMarkHeld();
    markHeldStep(g, "frost", "Donnie", 200 + FADE, 200, FADE, [], said);
    expect(markHeldStep(g, "frost", "Donnie", 200 + FADE, 300, FADE, [line(MARK_MOMENTS.frost.Donnie, 300, 999_999, "Donnie")], said)).toBe(300 + MARK_HOLD.maxLineTicks + FADE);
    const k = newMarkHeld();
    markHeldStep(k, "soot", "Sal", 500 + FADE, 500, FADE, [], new Set());
    expect(markHeldStep(k, "soot", "Sal", null, 520, FADE, [], new Set())).toBeNull();
  });
});

describe("a real night: the extinguisher at Vince", () => {
  it.each(["silent lengths", "the list read"])("%s: his frost stands on every tick of G4.23, then thaws over the whole fade; played twice, the same", async (timing) => {
    const times = timing === "the list read" ? await readTheList() : silentLengths();
    console.log(times.said);
    const fade = Math.round(config.shop.frostThawSeconds * config.clock.tickHz);
    const play = () => {
      const night = startNight({ preset: "night.later", seed: 1987, script: [{ tick: 30, presses: ["shop.buy:extinguisher"] }] });
      const w = night.engine.world;
      // A press on Buy is not a delivery. Keep the two intervals of the old
      // gesture, but start only once this order has finished sliding across.
      const stop = night.startTick + 20 * config.clock.tickHz;
      while (!w.shop.bought.length && w.tick < stop) night.engine.step(1);
      expect(w.shop.bought.map(b => b.item)).toEqual(["extinguisher"]);
      const delivery = w.shop.bought[0]!;
      expect(w.things.list.some(t => t.kind === delivery.item && t.data.bought === delivery.uid)).toBe(true);
      expect(w.shop.marks.Vince.frostUntil).toBeNull();
      const pin = w.tick + 1;
      night.setSource(scriptedSource([
        { tick: pin, presses: [use({ item: "extinguisher", kind: "pull_pin" })] },
        { tick: pin + 13, presses: [use({ item: "extinguisher", kind: "blast", men: ["Vince"] })] },
        { tick: pin + 15, presses: [use({ item: "extinguisher", kind: "release" })] },
      ], config));
      let on = -1;
      let off = -1;
      let said: { startTick: number; endTick: number } | null = null;
      const during: (number | null)[] = [];
      const latest = pin + 15 + MARK_HOLD.waitTicks + MARK_HOLD.maxLineTicks + fade + 2;
      while (w.tick < latest) {
        night.engine.step(1);
        const until = w.shop.marks.Vince.frostUntil;
        if (until !== null && on < 0) on = w.tick;
        if (until === null && on >= 0 && off < 0) off = w.tick;
        const l = w.talk.speaking.find((x) => x.speaker === "Vince" && x.momentId === MARK_MOMENTS.frost.Vince);
        if (l) {
          said = { startTick: l.startTick, endTick: l.endTick };
          during.push(until);
        }
      }
      return { delivered: delivery.tick, pin, on, off, said, during };
    };
    const got = play();
    expect(got.pin).toBeGreaterThan(got.delivered);
    expect(got.on).toBe(got.pin + 14);
    expect(got.said).not.toBeNull();
    expect(got.said!.startTick).toBeGreaterThanOrEqual(got.on - 1);
    expect(got.during.length).toBeGreaterThan(0);
    // From the first tick the shop sees the line on, the mark's end is the line's end + the fade.
    for (const until of got.during.slice(1)) expect(until).toBe(got.said!.endTick + fade);
    expect(got.during[0]).not.toBeNull();
    expect(got.off).toBeGreaterThanOrEqual(got.said!.endTick + fade);
    expect(got.off).toBeLessThanOrEqual(got.said!.endTick + fade + 2);
    expect(got.off - got.on).toBeLessThanOrEqual(MARK_HOLD.waitTicks + MARK_HOLD.maxLineTicks + fade + 2);
    console.log(`MEASURE the frost on Vince: on with world.tick ${got.on}, his line G4.23 on ticks ${got.said!.startTick} to ${got.said!.endTick}, the mark's end ${got.said!.endTick + fade}, off with world.tick ${got.off} (the game's own length would have ended it on ${got.on - 1 + fade})`);
    expect(play()).toEqual(got);
  }, 120_000);
});
