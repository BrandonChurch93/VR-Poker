// VINCE AND DONNIE MOVE THEIR BODIES AT A THING DONE TO THEM (the lead's B8047, Dec 15, 2026: "Prioritize actual
// behaviour and answers on Vince and Donnie as well as the dealer").
//
// What was so: their body files hold no performance for a thing done to them (the register's 62 rows
// `<man>.answer.*` are stand-ins and stay stand-ins), and the puppet answered `thing_done` with a look of the eyes.
// Now: by the thing's name the man leans back from it (a hit, a burn, a spray, a cut, a throw) or turns his body
// to the player (a touch, a grab, a picture, the tonic, his temper), with the performances his file does hold
// ("lean back": <man>.action.lean-back; "lean in": <man>.action.look-at-the-player). Reactions: only when he is
// free, cutting nothing, holding no game. A bang at the table done to no man makes all three start back.
//
// The rows read ticks and steps only.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { drawnAt } from "../src/scenes/men/drawn";
import { BOOK as DONNIE_BOOK, playedFor as donniePlays } from "../src/scenes/donnie/built/played";
import donnieSeconds from "../src/scenes/donnie/built/seconds.json";
import { ACTIONS, ANSWER_EVENTS, ANSWER_WAITS } from "../src/scenes/sal/puppet/actions";
import { bodyAnswerOf, respond, STARTLES } from "../src/scenes/sal/puppet/respond";
import { BOOK as VINCE_BOOK, playedFor as vincePlays } from "../src/scenes/vince/built/played";
import vinceSeconds from "../src/scenes/vince/built/seconds.json";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const EVENTS = (JSON.parse(readFileSync(join(__dirname, "..", "script", "shop_events.json"), "utf8")) as { events: { event: string; man: string | null }[] }).events;
const thing = (name: string, man: "Sal" | "Vince" | "Donnie" | null) => ({ kind: "thing_done", name, man, tick: 100, hand: 1 }) as never;
const told = { seatsIn: [] } as never;
const NAMES = {
  Vince: new Set(Object.keys((vinceSeconds as unknown as { steps: Record<string, number> }).steps)),
  Donnie: new Set(Object.keys((donnieSeconds as unknown as { steps: Record<string, number> }).steps)),
} as const;
const PLAYS = { Vince: vincePlays, Donnie: donniePlays } as const;
const BOOKS = { Vince: VINCE_BOOK, Donnie: DONNIE_BOOK } as const;
const PART = { "lean back": "lean-back", "lean in": "look-at-the-player" } as const;

describe("Vince's and Donnie's bodies at a thing done to them", () => {
  it("every thing the shop's list says is done to Vince or Donnie starts one of two moves, and his file holds a performance of it", () => {
    const counts = { Vince: { "lean back": 0, "lean in": 0 }, Donnie: { "lean back": 0, "lean in": 0 } };
    for (const man of ["Vince", "Donnie"] as const) {
      const his = EVENTS.filter((x) => x.man === man);
      expect(his.length, man).toBe(31);
      for (const e of his) {
        const move = bodyAnswerOf(e.event);
        expect(respond(thing(e.event, man), man, told), e.event).toEqual([{ action: move, args: [e.event], look: "You" }]);
        // A reaction: it holds no game and begins only when he is free.
        expect(ACTIONS[move]!.kind).toBe("react");
        for (let v = 0; v < ACTIONS[move]!.variants; v += 1) {
          const played = PLAYS[man](move, v, NAMES[man]);
          expect(played.name, `${man} ${move} ${v}`).toMatch(new RegExp(`^${man.toLowerCase()}\\.action\\.${PART[move]}\\.\\d+$`));
          expect(NAMES[man].has(played.name!)).toBe(true);
        }
        counts[man][move] += 1;
        // The other men do nothing about it.
        for (const other of ["Sal", "Vince", "Donnie"] as const) if (other !== man) expect(respond(thing(e.event, man), other, told), e.event).toEqual([]);
      }
      // Both moves are used: neither man answers everything the same way.
      expect(counts[man]["lean back"]).toBeGreaterThanOrEqual(10);
      expect(counts[man]["lean in"]).toBeGreaterThanOrEqual(10);
    }
    console.log(`MEASURED: of 31 things done to each, lean back / turn to the player: Vince ${counts.Vince["lean back"]} / ${counts.Vince["lean in"]}, Donnie ${counts.Donnie["lean back"]} / ${counts.Donnie["lean in"]}`);
    // By the name: what hits, burns, sprays, cuts or is thrown; and what touches, grabs, flashes or pours.
    for (const stem of ["use.darts.hit", "use.extinguisher.blast", "use.hairspray.fire", "hands.slap", "hands.fist", "use.clippers.hair"]) expect(bodyAnswerOf(`${stem}.vince`), stem).toBe("lean back");
    // A thing thrown at him: he ducks under it (src/scenes/men/handanswer.ts), and the duck's base is the turn, not the start back.
    expect(bodyAnswerOf("hands.throw.vince")).toBe("lean in");
    for (const stem of ["hands.pat", "hands.grab.glass", "use.camera.shot", "use.tonic.grow", "hands.cash"]) expect(bodyAnswerOf(`${stem}.donnie`), stem).toBe("lean in");
    expect(bodyAnswerOf("temper.vince.2")).toBe("lean in");
  });

  it("Sal's answers stand as they stood, and a bang done to no man makes all three start back", () => {
    for (const event of ANSWER_EVENTS) expect(respond(thing(event, "Sal"), "Sal", told), event).toEqual([{ action: "answer", args: [event], look: "You" }]);
    for (const event of Object.keys(ANSWER_WAITS)) expect(respond(thing(event, "Sal"), "Sal", told), event).toEqual([{ look: "You" }]);
    for (const name of STARTLES) {
      expect(EVENTS.some((x) => x.event === name && x.man === null), name).toBe(true);
      for (const man of ["Sal", "Vince", "Donnie"] as const) expect(respond(thing(name, null), man, told), name).toEqual([{ action: "lean back", look: "You" }]);
    }
    for (const name of ["use.dice.roll", "use.boombox.play", "use.darts.bull", "buy.beer"]) for (const man of ["Sal", "Vince", "Donnie"] as const) expect(respond(thing(name, null), man, told), name).toEqual([{ look: "You" }]);
  });

  it("in a night: a dart in Vince and a pat on Donnie begin the move on the puppet step after, drawn from his file step by step; the night without the thing has none there", async () => {
    await readTheList();
    const AT = 60;
    for (const [man, event, move] of [["Vince", "use.darts.hit.vince", "lean back"], ["Donnie", "hands.pat.donnie", "lean in"]] as const) {
      const play = (withThing: boolean): { since: number; until: number; names: Set<string>; ticks: number; busy: boolean } => {
        const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: withThing ? [{ tick: AT, moves: [{ do: "thing", name: event, man }] }] : [] } as never);
        const world = night.engine.world as World;
        const start = world.tick;
        const out = { since: -1, until: -1, names: new Set<string>(), ticks: 0, busy: false };
        for (let n = 0; n < AT + 160; n += 1) {
          night.engine.step(1);
          const s = world.men[man]!;
          if (s.action !== move || world.tick >= s.actionUntil) continue;
          if (out.since < 0) Object.assign(out, { since: s.actionSince - start, until: s.actionUntil - start });
          if (s.actionSince - start !== out.since) continue;
          const drawn = drawnAt(BOOKS[man], s, world.tick, k, NAMES[man]);
          out.names.add(String((drawn as unknown as { name: string }).name));
          out.ticks += 1;
          if (s.busyUntil !== null) out.busy = true;
          expect(s.lookAt).toBe("You");
        }
        return out;
      };
      const none = play(false), done = play(true);
      expect(none.since, `${man} without the thing`).toBe(-1);
      expect(done.since - AT, man).toBeGreaterThan(0);
      expect(done.since - AT, man).toBeLessThanOrEqual(k + 1);
      expect(done.ticks, man).toBe(done.until - done.since);
      expect(done.busy).toBe(false);
      expect([...done.names].some((name) => name.startsWith(`${man.toLowerCase()}.action.${PART[move]}.`)), `${man}: ${[...done.names].join(", ")}`).toBe(true);
      console.log(`MEASURED (night.first, seed 1987, ${event} on tick ${AT}): ${man} "${move}" from tick ${done.since} to ${done.until}; drawn: ${[...done.names].join(", ")}`);
    }
  }, 120_000);
});
