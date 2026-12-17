// HE DODGES TILL THE HAND IS OVER, THEN COOLS OFF ONE STEP A HAND (kit/13-SHOP.md, section 6: "Each man takes it in
// `shop.tempers.steps` steps and cools off by one step after `shop.tempers.coolAfterHands` hand without being
// bothered"; "Vince, when there is nothing to take ...: until the hand is over he dodges or blocks every reach
// toward him"; "Hitting never changes the cards or the bets". The lead's B10296, Dec 17, 2026: "an actual input to a
// reversible action then a full recovery in the game").
//
// THE NIGHT'S ROW plays night.later, seed 1987, through every system (startNight). The hands are the hands' own
// scripted source with the right wrist led by this file to the crown of Vince's head AS DRAWN
// (world.men.Vince.headDrawn, read anew before each landing), the way tests/talk.vincedodge-hands.test.ts leads it.
// Nothing of the world is written, no `shop.hands:` or `shop.use:` is pressed, no gag is played and no event is
// given to the engine: the shop hears each landing itself. The hands end by the game's own rule: the player pays
// his ante and lays his five cards past the line at his turn (the moves' own presses), hand after hand.
//
// THE NIGHT BESIDE IT is the same night with the same presses and the hand left at its rest.
// Until this file the cooling was held only on an engine made alone (tests/shop.temper.test.ts) and the hand's end
// after a dodge only by a press (tests/talk.vincedodge.test.ts). Asserted by ticks; no wall time. A headset: UNKNOWN.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { DODGE_GESTURE } from "../src/scenes/men/dodge";

vi.setConfig({ testTimeout: 900_000 });
const STEPS = config.shop.tempers.steps;
const COOL_AFTER = Math.max(1, config.shop.tempers.coolAfterHands);
/** Metres past the top of his head as drawn, along the head's own up: on his hair. */
const CROWN_PAST_TOP_M = 0.02;
/** One landing: ticks to his crown, on it, home, and at the hand's rest after (more than the temper's own 1.5 s and his stroke at his hair). */
const THERE = 40, ON = 40, HOME = 40, AFTER = 250;
const LANDING_TICKS = THERE + ON + HOME + AFTER;
/** The longest a hand of the game may take here, in ticks, before the row gives up. */
const HAND_AT_MOST = 9000;

const rot = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

interface Landing {
  from: number;
  temperBefore: number;
  dodgingBefore: boolean;
  /** What the shop heard of the hand itself. */
  heard: string[];
  /** The shop's events of a hand or a temper that the game was given, with his temper after each. */
  said: { event: string; temper: number }[];
  /** The rows of a reach he dodged. */
  rows: string[];
  /** The shop's sounds, by name and place. */
  sounds: string[];
  /** His gestures that were cued in the landing. */
  gestures: string[];
  temperAfter: number;
  dodgingAfter: boolean;
}
interface HandEnd { tick: number; hand: number; temper: number; dodging: boolean; dodgingStepBefore: boolean; shop: string }

/** The shop's slice as the room reads it, without what a tick stamps for one step. */
const shopOf = (world: World): string => {
  const s = world.shop as unknown as Record<string, unknown>;
  return JSON.stringify({ temper: s.temper, vinceDodging: s.vinceDodging, marks: s.marks, hair: s.hair, held: s.held, bought: s.bought, orders: s.orders, serve: s.serve, lighterLit: s.lighterLit, boomboxPlaying: s.boomboxPlaying, flare: s.flare, prints: s.prints, takeOff: s.takeOff ?? null });
};

/** The whole route, played once. `led`: the wrist is led to his crown; else the same ticks pass with the hand at rest. */
const route = (led: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let path: { from: number; to: Vec3 } | null = null;
  const extra: string[] = [];
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      if (path) {
        const k = n - path.from;
        const hand = inputs.hands.right;
        const rest = [...hand.wrist.p] as Vec3;
        if (k >= 0 && k < THERE + ON + HOME) {
          const p = k < THERE ? lerp(rest, path.to, (k + 1) / THERE) : k < THERE + ON ? path.to : lerp(path.to, rest, (k - THERE - ON + 1) / HOME);
          hand.wrist = { p, q: hand.wrist.q };
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const temper = (): number => world.shop.temper.Vince;
  /** The game, hand by hand, with no tick in it: what was dealt, paid, bet, shown and won. */
  const game: string[] = [];
  const gameWithTicks: string[] = [];
  const ends: HandEnd[] = [];
  const presses: string[] = [];
  let playing = false, wait = 0, dodgingWas = false, soundsFrom = 0, cued = "";
  let onStep: (() => void) | null = null;
  const step = (): void => {
    if (playing) {
      const pend = world.game.pending as unknown as { actor: string; what: string } | null;
      if (wait <= 0 && pend && pend.actor === "You") {
        extra.push(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
        presses.push(`${world.tick} ${pend.what}`);
        wait = 60;
      }
      wait--;
    }
    night.engine.step(1);
    for (const e of world.game.happenings) {
      gameWithTicks.push(JSON.stringify(e));
      const { tick: _tick, ...rest } = e as unknown as Record<string, unknown>;
      game.push(JSON.stringify(rest));
      if (e.kind === "hand_ended") ends.push({ tick: world.tick, hand: ends.length + 1, temper: temper(), dodging: world.shop.vinceDodging, dodgingStepBefore: dodgingWas, shop: shopOf(world) });
    }
    dodgingWas = world.shop.vinceDodging;
    onStep?.();
  };
  /** One landing on his crown and home again, or the same ticks at rest. */
  const land = (): Landing => {
    const h = world.men.Vince.headDrawn;
    expect(h, "world.men.Vince.headDrawn").toBeDefined();
    const up = rot(h!.q, [0, h!.halfM[1] + CROWN_PAST_TOP_M, 0]);
    path = led ? { from: n, to: [h!.p[0] + up[0], h!.p[1] + up[1], h!.p[2] + up[2]] } : null;
    const got: Landing = { from: world.tick, temperBefore: temper(), dodgingBefore: world.shop.vinceDodging, heard: [], said: [], rows: [], sounds: [], gestures: [], temperAfter: -1, dodgingAfter: false };
    const heardFrom = night.set.shop.heardByHands().length;
    let said = night.set.shop.dispatchedEvents().length;
    soundsFrom = night.set.shop.engine().sounds.length;
    cued = "";
    onStep = () => {
      const all = night.set.shop.dispatchedEvents();
      for (; said < all.length; said++) if (all[said]!.event.startsWith("hands.") || all[said]!.event.startsWith("temper.")) got.said.push({ event: all[said]!.event, temper: temper() });
      if (world.shop.vinceDodged) got.rows.push(world.shop.vinceDodged.event);
      const g = world.men.Vince.gesture;
      const key = g ? `${g.id} ${g.cue}` : "";
      if (g && key !== cued && g.cue >= got.from) got.gestures.push(g.id);
      cued = key;
    };
    for (let i = 0; i < LANDING_TICKS; i++) step();
    onStep = null;
    path = null;
    got.heard = night.set.shop.heardByHands().slice(heardFrom).map((x) => `${x.by}:${x.what}`);
    got.sounds = night.set.shop.engine().sounds.slice(soundsFrom).map((s) => `${s.id}@${s.source ?? ""}`);
    got.temperAfter = temper();
    got.dodgingAfter = world.shop.vinceDodging;
    return got;
  };
  /** The game's own hand played to its end. */
  const playHand = (): HandEnd => {
    const had = ends.length;
    playing = true;
    for (let i = 0; i < HAND_AT_MOST && ends.length === had; i++) step();
    playing = false;
    if (ends.length === had) throw new Error(`the hand did not end in ${HAND_AT_MOST} ticks; pending ${JSON.stringify(world.game.pending)}`);
    return ends[ends.length - 1]!;
  };

  for (let i = 0; i < 30; i++) step();
  const atStart = shopOf(world);
  // Three landings bring him to his last step; the fourth, in the same hand, he blocks.
  const first = [land(), land(), land()];
  const blocked = land();
  // The hand he was bothered in, then hands in which he is left alone until he has cooled off, and one more.
  const bothered = playHand();
  const alone: HandEnd[] = [];
  for (let i = 0; i < STEPS * COOL_AFTER + 1; i++) alone.push(playHand());
  for (let i = 0; i < 200; i++) step();
  const again = land();
  return { world, atStart, first, blocked, bothered, alone, again, game, gameWithTicks, presses, ends, atEnd: shopOf(world) };
};

describe("a real hand on Vince's hair: he dodges till the hand is over, cools off a step a hand, and is as he was (kit/13-SHOP.md, section 6)", () => {
  const led = route(true);
  const beside = route(false);

  it("three landings raise hands.hair.vince three times: his temper goes 1, 2, 3, the ruffle sounds at him each time, and from the third he dodges", () => {
    console.log(`MEASURE the three landings: ${led.first.map((l) => `from tick ${l.from}: ${l.said.map((s) => `${s.event} (${s.temper})`).join(", ")}; sounds ${l.sounds.join(", ")}; gestures ${l.gestures.join(", ") || "none"}; dodging after ${l.dodgingAfter}`).join(" | ")}`);
    expect(led.first.map((l) => l.temperBefore)).toEqual([0, 1, 2]);
    expect(led.first.map((l) => l.temperAfter)).toEqual([1, 2, 3]);
    for (const l of led.first) {
      expect(l.heard, "the shop heard the hand itself, once").toEqual(["touch:hair_ruffle.Vince"]);
      expect(l.said.filter((s) => s.event.startsWith("hands.")).map((s) => s.event)).toEqual(["hands.hair.vince"]);
      expect(l.sounds).toEqual(["hair.ruffle@Vince"]);
      expect(l.rows, "no reach is dodged before his last step").toEqual([]);
      expect(l.dodgingBefore).toBe(false);
    }
    expect(led.first.map((l) => l.dodgingAfter)).toEqual([false, false, true]);
    expect(STEPS, "this row is written for the three steps of shop.tempers.steps").toBe(3);
  });

  it("a fourth landing in the same hand is blocked: the shop hears the hand, the game is given nothing, nothing sounds, one row of a dodged reach, his open palm", () => {
    const l = led.blocked;
    console.log(`MEASURE the blocked landing from tick ${l.from}: ${JSON.stringify(l)}`);
    expect(l.dodgingBefore).toBe(true);
    expect(l.heard).toEqual(["touch:hair_ruffle.Vince"]);
    expect(l.said).toEqual([]);
    expect(l.sounds).toEqual([]);
    expect(l.rows).toEqual(["hands.hair.vince"]);
    expect(l.gestures).toEqual([DODGE_GESTURE]);
    expect(l.temperAfter).toBe(STEPS);
    expect(l.dodgingAfter).toBe(true);
  });

  it("on the tick the game ends that hand he no longer dodges; his temper stands at the last step: the hand he was bothered in cools nothing", () => {
    console.log(`MEASURE the hands' ends: ${led.ends.map((e) => `hand ${e.hand} tick ${e.tick} temper ${e.temper} dodging ${e.dodging}`).join("; ")}`);
    expect(led.bothered.hand).toBe(1);
    expect(led.bothered.dodgingStepBefore, "he dodged to the step before the hand's end").toBe(true);
    expect(led.bothered.dodging).toBe(false);
    expect(led.bothered.temper).toBe(STEPS);
  });

  it("left alone he cools off one step at the end of each shop.tempers.coolAfterHands hand, to 0, and stays there; he does not dodge again", () => {
    const want = led.alone.map((_e, i) => Math.max(0, STEPS - Math.floor((i + 1) / COOL_AFTER)));
    expect(led.alone.map((e) => e.temper)).toEqual(want);
    expect(want[want.length - 2], "the row plays on until he is at 0").toBe(0);
    expect(want[want.length - 1], "and one hand more").toBe(0);
    expect(led.alone.map((e) => e.dodging)).toEqual(led.alone.map(() => false));
    expect(led.alone.map((e) => e.dodgingStepBefore)).toEqual(led.alone.map(() => false));
  });

  it("the shop's slice is then what it is in the night beside it, whose hand stayed at rest, at the end of the same hand: nothing of it is left", () => {
    const last = led.alone[led.alone.length - 1]!;
    const lastBeside = beside.alone[beside.alone.length - 1]!;
    expect(last.hand).toBe(lastBeside.hand);
    expect(last.shop).toBe(lastBeside.shop);
    // And while he was at his last step the two slices did differ (the row is no empty one).
    expect(led.bothered.shop).not.toBe(beside.bothered.shop);
    expect(JSON.parse(last.shop).temper).toEqual({ Sal: 0, Vince: 0, Donnie: 0 });
  });

  it("hitting never changes the cards or the bets: the game's happenings of all the hands but its lines and its note of the hand itself, ticks left out, are those of the night beside it, and the player's presses were the same moves", () => {
    // Two kinds are the talk's and the shop's own and are read apart: `line_said` (he answers the hand, and a line of
    // the game's waits for his) and `thing_done` (the game's note that the hand landed). All the rest is the game:
    // what was dealt, paid, bet, drawn, shown and won, by whom and in what order.
    const cardsAndBets = (all: string[]): string[] => all.filter((e) => !e.startsWith('{"kind":"line_said"') && !e.startsWith('{"kind":"thing_done"'));
    const noted = (all: string[]): string[] => all.filter((e) => e.startsWith('{"kind":"thing_done"')).map((e) => (JSON.parse(e) as { name: string }).name);
    const withTicks = cardsAndBets(led.gameWithTicks).filter((e, i) => e !== cardsAndBets(beside.gameWithTicks)[i]).length;
    console.log(`MEASURE the game: ${cardsAndBets(led.game).length} happenings of cards and bets led, ${cardsAndBets(beside.game).length} beside; ${withTicks} of them on another tick; noted led ${noted(led.game).join(", ")}; lines led ${led.game.length - cardsAndBets(led.game).length - noted(led.game).length}, beside ${beside.game.length - cardsAndBets(beside.game).length}; the presses led ${led.presses.join(", ")}`);
    expect(led.ends.length).toBe(1 + STEPS * COOL_AFTER + 1);
    expect(cardsAndBets(led.game).length).toBeGreaterThan(led.ends.length * 20);
    expect(cardsAndBets(led.game)).toEqual(cardsAndBets(beside.game));
    expect(led.presses.map((p) => p.split(" ")[1])).toEqual(beside.presses.map((p) => p.split(" ")[1]));
    // The game's own note of the hand: each landing that landed, his second step, and none for the blocked one.
    expect(noted(led.game)).toEqual(["hands.hair.vince", "hands.hair.vince", "temper.vince.2", "hands.hair.vince", "hands.hair.vince"]);
    expect(noted(beside.game)).toEqual([]);
  });

  it("at 0 a hand on his hair is the first again: it lands, his temper is 1, the ruffle sounds, he begins the same gesture as at the first landing and dodges nothing", () => {
    const a = led.again, f = led.first[0]!;
    console.log(`MEASURE the landing after he has cooled off, from tick ${a.from}: ${JSON.stringify(a)}`);
    expect(a.temperBefore).toBe(0);
    expect(a.dodgingBefore).toBe(false);
    expect(a.heard).toEqual(f.heard);
    expect(a.said).toEqual(f.said);
    expect(a.sounds).toEqual(f.sounds);
    expect(a.gestures).toEqual(f.gestures);
    expect(a.gestures.length, "he answers the hand in his hair").toBeGreaterThan(0);
    expect(a.rows).toEqual([]);
    expect(a.temperAfter).toBe(1);
    expect(a.dodgingAfter).toBe(false);
  });

  it("the night beside it, its hand at rest: the shop hears no hand, his temper stays 0 and he never dodges", () => {
    for (const l of [...beside.first, beside.blocked, beside.again]) {
      expect(l.heard).toEqual([]);
      expect(l.said).toEqual([]);
      expect(l.rows).toEqual([]);
      expect(l.temperAfter).toBe(0);
    }
    expect(beside.ends.map((e) => e.temper)).toEqual(beside.ends.map(() => 0));
    expect(beside.ends.map((e) => e.dodging || e.dodgingStepBefore)).toEqual(beside.ends.map(() => false));
    expect(beside.atEnd).not.toBe(led.atEnd);
  });
});
