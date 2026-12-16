// SAL ANSWERS WHAT THE PLAYER DOES TO HIM WITH HIS BODY'S OWN MOVE (the register's rows sal.answer.*; the lead's
// B8028, Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so: his body file holds a performance for each thing of script/shop_events.json that is done to him
// (a slap, a pat, a dart, the clippers...) and no code started one: the puppet answered `thing_done` with a look.
// Now: a thing named in ANSWER_EVENTS starts the puppet's action "answer" when he is free, as any reaction; its
// variant is the thing's place in that list (no stream is read) and its length the performance's own. Sal's
// fine is a live transfer instead. Vince and Donnie have no such performances: they lean back or turn to
// the player with what their files hold (the lead's B8047; tests/men.bodyanswers.test.ts).
//
// The rows read ticks, steps and names only; seconds are printed, never asserted against a wall clock.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { readAnswer } from "../src/scenes/men/answers.tool";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { performanceAt, playedFor } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS, ANSWER_EVENTS, ANSWER_WAITS, FINE_ANSWER, answers, answerVariant } from "../src/scenes/sal/puppet/actions";
import { respond } from "../src/scenes/sal/puppet/respond";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const STEPS = (seconds as unknown as { steps: Record<string, number> }).steps;
const DRAWN = (seconds as unknown as { drawn: Record<string, Record<string, (number | null)[]>> }).drawn["sal"]!;
const EVENTS = (JSON.parse(readFileSync(join(__dirname, "..", "script", "shop_events.json"), "utf8")) as { events: { event: string; man: string | null }[] }).events;
const clipOf = (event: string): string => `sal.answer.${event}.1`;
const thing = (name: string, man: "Sal" | "Vince" | "Donnie" | null) => ({ kind: "thing_done", name, man, tick: 100, hand: 1 }) as never;
/** The things whose moment has a line of his 2 s on whose act is to sit still: that act takes over the answer's last steps. */
const ACT_AFTER: Readonly<Record<string, string>> = { "use.hairspray.fire.sal": "act G4.08", "use.extinguisher.blast.sal": "act G4.22" };
const told = { seatsIn: ["You", "Donnie", "Vince", "Sal"] } as never;

describe("Sal's answers to what the player does to him", () => {
  it("accounts for every answer in the file, including the one replaced by a live transfer", () => {
    const toSal = new Set(EVENTS.filter((e) => e.man === "Sal").map((e) => e.event));
    expect(new Set(ANSWER_EVENTS).size).toBe(ANSWER_EVENTS.length);
    for (const event of ANSWER_EVENTS) {
      expect(toSal.has(event), event).toBe(true);
      expect(STEPS[clipOf(event)], event).toBeGreaterThan(0);
      expect(ANSWER_WAITS[event], event).toBeUndefined();
    }
    for (const [event, why] of Object.entries(ANSWER_WAITS)) {
      expect(toSal.has(event), event).toBe(true);
      expect(why.length, event).toBeGreaterThan(40);
    }
    const inFile = Object.keys(STEPS).filter((n) => n.startsWith("sal.answer.")).sort();
    expect([...ANSWER_EVENTS, FINE_ANSWER, ...Object.keys(ANSWER_WAITS)].map(clipOf).sort()).toEqual(inFile);
    console.log(`MEASURED: ${inFile.length} answers in Sal's file: ${ANSWER_EVENTS.length} started, one replaced by a live transfer, ${Object.keys(ANSWER_WAITS).length} wait.`);
  });

  it("the fine notification alone gives a look, never a clip, a generic body reaction or a second take", () => {
    expect(FINE_ANSWER).toBe("temper.sal.3");
    expect(EVENTS.some((e) => e.event === FINE_ANSWER && e.man === "Sal")).toBe(true);
    expect(ANSWER_WAITS[FINE_ANSWER]).toBeUndefined();
    expect(answerVariant(FINE_ANSWER)).toBe(-1);
    expect(answers("Sal", FINE_ANSWER)).toBe(false);
    expect(respond(thing(FINE_ANSWER, "Sal"), "Sal", told)).toEqual([{ look: "You" }]);
    for (const other of ["Vince", "Donnie"] as const) expect(respond(thing(FINE_ANSWER, "Sal"), other, told)).toEqual([]);
  });

  it("is a reaction whose performance is the thing's place in the list and whose length is the performance's own", () => {
    const def = ACTIONS["answer"]!;
    expect(def.kind).toBe("react");
    // One variant of the puppet's: the thing done picks the performance, nothing is drawn (actions.ts, byArgs).
    expect(def.variants).toBe(1);
    expect(def.byArgs).toBe(ANSWER_EVENTS.length);
    expect(DRAWN["answer"]).toHaveLength(1);
    expect((seconds as unknown as { drawnByArgs: Record<string, Record<string, (number | null)[]>> }).drawnByArgs["sal"]!["answer"]).toHaveLength(ANSWER_EVENTS.length);
    ANSWER_EVENTS.forEach((event, v) => {
      expect(def.variantOf!([event]), event).toBe(v);
      expect(answerVariant(event)).toBe(v);
      const drawnSeconds = STEPS[clipOf(event)]! / (seconds as unknown as { stepHz: number }).stepHz;
      expect(def.seconds([event]), event).toBeCloseTo(drawnSeconds, 5);
      expect(def.seconds([event], { unit: "sal", variant: v }), event).toBeCloseTo(drawnSeconds, 5);
      expect(playedFor("answer", v, new Set(Object.keys(STEPS)))).toMatchObject({ kind: "PLAYS", name: clipOf(event) });
    });
    // A name that is no answer picks a place inside the list and plays nothing out of it.
    expect(def.variantOf!(["no such thing"])).toBe(0);
    expect(playedFor("answer", ANSWER_EVENTS.length, new Set(Object.keys(STEPS))).name).toBeNull();
  });

  it("is what he does about a thing done to him; a thing that waits and a thing done to no man get a look, as before; Vince and Donnie have no answer in their files (their body move: tests/men.bodyanswers.test.ts)", () => {
    for (const event of ANSWER_EVENTS) {
      expect(answers("Sal", event), event).toBe(true);
      expect(respond(thing(event, "Sal"), "Sal", told), event).toEqual([{ action: "answer", args: [event], look: "You" }]);
      // The other two men do nothing about a thing done to Sal.
      expect(respond(thing(event, "Sal"), "Vince", told), event).toEqual([]);
      expect(respond(thing(event, "Sal"), "Donnie", told), event).toEqual([]);
    }
    for (const event of Object.keys(ANSWER_WAITS)) expect(respond(thing(event, "Sal"), "Sal", told), event).toEqual([{ look: "You" }]);
    expect(respond(thing("use.dice.roll", null), "Sal", told)).toEqual([{ look: "You" }]);
    for (const [man, key] of [["Vince", "vince"], ["Donnie", "donnie"]] as const) {
      for (const e of EVENTS.filter((x) => x.man === man)) {
        expect(answers(man, e.event), e.event).toBe(false);
        // No "answer" is started for him: his file holds none (the lead's B8047: he moves with what it does hold).
        expect(respond(thing(e.event, man), man, told).some((r) => r.action === "answer"), e.event).toBe(false);
      }
      expect(answers(man, `hands.slap.${key}`)).toBe(false);
    }
  });

  it("starts on the puppet step after the thing, in a night, and his body draws the answer for its whole length; the night without the thing has no answer", async () => {
    await readTheList();
    const AT = 60;
    const event = "hands.slap.sal";
    const play = (withThing: boolean): { since: number; until: number; variant: number; names: string[]; lookAt: (string | null)[] } => {
      const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: withThing ? [{ tick: AT, moves: [{ do: "thing", name: event, man: "Sal" }] }] : [] } as never);
      const world = night.engine.world as World;
      const start = world.tick;
      const out = { since: -1, until: -1, variant: -1, names: [] as string[], lookAt: [] as (string | null)[] };
      const names = new Set(Object.keys(STEPS));
      for (let n = 0; n < AT + 200; n += 1) {
        night.engine.step(1);
        const s = world.men.Sal!;
        if (s.action !== "answer") continue;
        if (out.since < 0) Object.assign(out, { since: s.actionSince - start, until: s.actionUntil - start, variant: s.variant });
        expect(s.args).toEqual([event]);
        expect(s.busyUntil).toBeNull();
        if (world.tick < s.actionUntil) {
          const now = performanceAt(s, world.tick, k, names);
          expect(now).toMatchObject({ name: clipOf(event), as: "PLAYS", step: Math.floor((world.tick - s.actionSince) / k) });
          out.names.push(now.name);
          out.lookAt.push(s.lookAt);
        }
      }
      return out;
    };
    const none = play(false), slapped = play(true);
    expect(none.since).toBe(-1);
    expect(slapped.since).toBeGreaterThan(AT);
    expect(slapped.since - AT).toBeLessThanOrEqual(k + 1);
    expect(slapped.since % k).toBe(0);
    expect(slapped.variant).toBe(answerVariant(event));
    expect(slapped.until - slapped.since).toBe(STEPS[clipOf(event)]! * k);
    expect(slapped.names).toHaveLength(slapped.until - slapped.since);
    expect(slapped.lookAt.every((l) => l === "You")).toBe(true);
    console.log(`MEASURED (night.first, seed 1987, the thing on tick ${AT}): "answer" from tick ${slapped.since} to ${slapped.until}, ${slapped.until - slapped.since} ticks (${((slapped.until - slapped.since) / clockNumbers(config).tickHz).toFixed(2)} s), variant ${slapped.variant}.`);
  }, 120_000);

  it("is played whole when the same thing is done again while it plays (a tool held on him), starts again when it is done after it, and is cut by another thing's answer", async () => {
    await readTheList();
    const AT = 60;
    const first = "use.extinguisher.blast.sal", other = "hands.slap.sal";
    const len = STEPS[clipOf(first)]! * k;
    // The shop lets one name through again 90 ticks after the last (src/shop/temper.ts); this answer is longer.
    expect(len).toBeGreaterThan(90 + k);
    const starts = (again: number, name: string): { since: number; until: number; variant: number }[] => {
      const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [{ tick: AT, moves: [{ do: "thing", name: first, man: "Sal" }] }, { tick: AT + again, moves: [{ do: "thing", name, man: "Sal" }] }] } as never);
      const world = night.engine.world as World;
      const start = world.tick;
      const out: { since: number; until: number; variant: number }[] = [];
      for (let n = 0; n < AT + again + 60; n += 1) {
        night.engine.step(1);
        const s = world.men.Sal!;
        if (s.action === "answer" && out[out.length - 1]?.since !== s.actionSince - start) out.push({ since: s.actionSince - start, until: s.actionUntil - start, variant: s.variant });
      }
      return out;
    };
    const held = starts(90, first), after = starts(len + 2 * k, first), cut = starts(40, other);
    expect(held).toHaveLength(1);
    expect(held[0]!.until - held[0]!.since).toBe(len);
    expect(after).toHaveLength(2);
    expect(after[1]!.since).toBeGreaterThanOrEqual(after[0]!.until);
    expect(after.map((a) => a.variant)).toEqual([answerVariant(first), answerVariant(first)]);
    expect(cut.map((a) => a.variant)).toEqual([answerVariant(first), answerVariant(other)]);
    expect(cut[1]!.since).toBeLessThan(cut[0]!.until);
    console.log(`MEASURED (night.first, seed 1987): ${first} at tick ${AT} and again 90 ticks on: one answer, ticks ${held[0]!.since} to ${held[0]!.until}; again ${len + 2 * k} ticks on: a second from tick ${after[1]!.since}; ${other} 40 ticks on: cuts it at tick ${cut[1]!.since}.`);
  }, 120_000);

  it("is drawn by the built man of the rough tier for every thing of the list, his hands empty and his cards in his hand, with no hand under the table's top", async () => {
    await readTheList();
    const seated = await seatThree("rough", false);
    try {
      let reads = 0, deepest = Infinity;
      const taken: string[] = [];
      for (const [preset, at] of [["night.first", 60], ["hand.before-draw", 40]] as const) {
        for (const event of ANSWER_EVENTS) {
          const r = readAnswer(seated, event, preset, 1987, at);
          const where = `${event} in ${preset}`;
          expect(r.startsAfter, where).toBeGreaterThan(0);
          expect(r.startsAfter, where).toBeLessThanOrEqual(k + 1);
          expect(r.ticks, where).toBe(STEPS[clipOf(event)]! * k);
          if (r.cutBy === null) {
            // The tick it starts on and its last are read too: every tick but the last is drawn as the answer.
            expect(r.drawn, where).toBeGreaterThanOrEqual(r.ticks - 1);
          } else {
            // Two things are followed, 2 s on, by a line of his whose act is to sit still (G4.08 sooty, G4.22
            // frosted: tests/men.acts.test.ts): that act takes over the answer's last steps home. Nothing else cuts one.
            expect(r.cutBy, where).toBe(ACT_AFTER[event]);
            expect(r.ticks - r.drawn, where).toBeLessThanOrEqual(5 * k);
            taken.push(`${event} by "${r.cutBy}" ${r.ticks - r.drawn} ticks before its end`);
          }
          expect(r.underL + r.underR, where).toBe(0);
          reads += r.reads;
          deepest = Math.min(deepest, r.deepestMm);
        }
      }
      expect(taken.length).toBeLessThanOrEqual(Object.keys(ACT_AFTER).length);
      console.log(`MEASURED (rough, seed 1987): ${ANSWER_EVENTS.length} answers in 2 settings, ${reads} ticks drawn, 0 with a hand under the top; the lowest point of a hand ${deepest.toFixed(1)} mm over it. Taken over by the act of the line that follows: ${taken.join("; ") || "none"}.`);
    } finally {
      seated.leave();
    }
  }, 600_000);
});
