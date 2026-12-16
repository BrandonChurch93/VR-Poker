// THE PLAYER'S KNUCKLES ON THE TABLE (the table's row "knock", src/scenes/table/queries.ts, knockAt; HAND_KNOCK and
// knocksOfHands of src/sound/things.ts; the skip in stepGame of src/sound/system.ts; the lead's B8249 and his mail of
// Dec 15, 2026, 11:53 PM MT: "go ahead on contact gaps and free triggers for events with available assets").
//
// WHAT WAS: an empty hand that struck the felt or the rail was heard only when the game took it as a check, and then
// at the seat, on the tick the hand had come up again; a knock out of turn, facing a bet, or that kept all five at
// the draw was silent.
//
// WHAT IS ASKED, the table's own step and the sound's own step, tick by tick, the hand set as the table's own test
// sets it (tests/table.hands.test.ts, "a knock on the felt"):
//   1. a strike faster than the table's KNOCK.minSpeed: ONE "knock" row and ONE play of table.knock on that tick, at
//      the row's place, with no named source; a hand laid down slower: no row, no sound.
//   2. a second strike inside HAND_KNOCK.once of the first starts no second piece; one after it does.
//   3. the game's knock of the player's seat (a check; keeping all five) inside HAND_KNOCK.moveSeconds of his knuckles
//      is not played again; a man's check in the same ticks is; the player's with no hand in it (a key, the made-up
//      player) is, at his seat; and one that comes later than HAND_KNOCK.moveSeconds is.
//   4. HAND_KNOCK.moveSeconds is longer than the hands' tapLiftSeconds (the move goes out within it).
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds, a real hand. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type ThingHappening, type Vec3, type World } from "../src/core/world";
import { handsTuning } from "../src/hands/tuning";
import { HAND, KNOCK, TABLE, system as tableSystem } from "../src/scenes/table";
import { createSoundSystem, landingStepOf } from "../src/sound/system";
import { HAND_KNOCK } from "../src/sound/things";

const clock = clockNumbers();
const hz = clock.tickHz;
const NO_TURN: Quat = [0, 0, 0, 1];
const ONCE = Math.round(HAND_KNOCK.once * hz);
const MOVE = Math.round(HAND_KNOCK.moveSeconds * hz);
const AT: Vec3 = [0.05, 0, 0.36];

const night = (gameSounds: boolean) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const sound = createSoundSystem({ gameSounds });
  tableSystem.init(world, ctx);
  sound.init?.(world, ctx);
  const n = {
    world,
    tick: 0,
    knocks: [] as (ThingHappening & { tick: number })[],
    /** What the game says on the next tick stepped. */
    says: [] as unknown[],
    step: (ticks = 1) => {
      for (let i = 0; i < ticks; i++, n.tick++) {
        world.tick = n.tick;
        const inputs = stillInputs(n.tick, config);
        tableSystem.step(world, inputs, n.tick, ctx);
        for (const h of world.things.happened) if (h.what === "knock") n.knocks.push({ ...h, tick: n.tick });
        world.game.happenings = n.says as never;
        n.says = [];
        sound.step(world, inputs, n.tick, ctx);
        world.game.happenings = [];
        world.shop.gone = [];
        world.shop.made = [];
      }
    },
    plays: () => world.sound.events.filter((e) => e.action === "play" && e.id === HAND_KNOCK.id),
  };
  return n;
};
type Night = ReturnType<typeof night>;
const handAt = (n: Night, at: Vec3): void => {
  const o = HAND.gripOffset;
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: NO_TURN };
  n.world.hands.right.pinch = 0;
  n.world.hands.right.holds = null;
};
/** The empty right hand comes down on the felt at a steady speed and stops on it; then up again. */
const strike = (n: Night, speed: number): void => {
  for (let y = TABLE.feltY + 0.2; ; y -= speed / hz) {
    handAt(n, [AT[0], Math.max(y, TABLE.feltY + 0.01), AT[2]]);
    n.step(1);
    if (y <= TABLE.feltY + 0.01) break;
  }
};
const lift = (n: Night): void => {
  handAt(n, [AT[0], TABLE.feltY + 0.2, AT[2]]);
  n.step(1);
};
const check = (seat: string) => ({ kind: "move", seat, move: "check", stacks: 0 });
const kept = (seat: string) => ({ kind: "cards_swapped", seat, count: 0, why: null });

describe("the player's knuckles on the table", () => {
  it("a strike is one knock row and one table.knock on that tick at the place struck; a hand laid down is neither", () => {
    const n = night(false);
    handAt(n, [AT[0], TABLE.feltY + 0.2, AT[2]]);
    n.step(3);
    strike(n, 1.5);
    n.step(5);
    expect(n.knocks.length).toBe(1);
    const k = n.knocks[0]!;
    expect(k.id).toBe("hand:right");
    expect(k.on).toBe("felt");
    const plays = n.plays();
    console.log(`MEASURED table and sound stepped alone: knock row on tick ${k.tick} at ${k.at.map((v) => v.toFixed(3)).join(", ")}, ${k.speed.toFixed(2)} m/s on ${k.on}; table.knock plays: ${plays.map((p) => `${p.tick} gain ${p.gain.toFixed(2)}`).join("; ")}`);
    expect(plays.map((p) => p.tick)).toEqual([k.tick]);
    expect(plays[0]!.at).toEqual([k.at[0], k.at[1], k.at[2]]);
    expect(plays[0]!.source).toBeNull();
    expect(plays[0]!.loop).toBe(false);
    expect(plays[0]!.key).toBeNull();

    const slow = night(false);
    handAt(slow, [AT[0], TABLE.feltY + 0.2, AT[2]]);
    slow.step(3);
    strike(slow, KNOCK.minSpeed * 0.5);
    slow.step(5);
    expect(slow.knocks.length).toBe(0);
    expect(slow.plays().length).toBe(0);
  });

  it("a second strike inside the piece starts no second piece; a strike after it does", () => {
    const n = night(false);
    handAt(n, [AT[0], TABLE.feltY + 0.2, AT[2]]);
    n.step(3);
    strike(n, 1.5);
    lift(n);
    // Again as soon as the table reads a second knock of the same hand (the hands' knockAgainSeconds), inside `once`.
    while (n.tick - n.knocks[0]!.tick < Math.round(handsTuning.knockAgainSeconds * hz)) n.step(1);
    strike(n, 3);
    expect(n.knocks.length).toBe(2);
    expect(n.knocks[1]!.tick - n.knocks[0]!.tick).toBeLessThan(ONCE);
    expect(n.plays().map((p) => p.tick)).toEqual([n.knocks[0]!.tick]);
    lift(n);
    n.step(ONCE);
    strike(n, 1.5);
    expect(n.knocks.length).toBe(3);
    expect(n.plays().map((p) => p.tick)).toEqual([n.knocks[0]!.tick, n.knocks[2]!.tick]);
    console.log(`MEASURED knock rows on ticks ${n.knocks.map((k) => k.tick).join(", ")}; table.knock plays on ${n.plays().map((p) => p.tick).join(", ")}`);
  });

  it("the game's knock of the player's seat that follows his knuckles is the same knock: not played again", () => {
    for (const said of [check, kept]) {
      const n = night(true);
      handAt(n, [AT[0], TABLE.feltY + 0.2, AT[2]]);
      n.step(3);
      strike(n, 1.5);
      const struck = n.knocks[0]!.tick;
      lift(n);
      // A man's knock in the same ticks sounds at his seat. His CHECK is heard where the hand drawn of him lands
      // (the lead's B9146, Dec 16, 2026; stepKnock of src/sound/system.ts, tests/sound.checkknock.test.ts): his
      // `knock` is set here as the men's engine takes it up, the tick after, and the row is on its landing step.
      // His keeping all five (no card asked) is not held and sounds on its tick, as before.
      const sal = n.tick;
      n.says = [said("Sal")];
      n.step(1);
      const STEP = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
      if (said === check) Object.assign(n.world.men.Sal, { action: "knock", variant: 0, actionSince: n.tick, actionUntil: n.tick + 10 * STEP });
      const salHeard = said === check ? sal + 1 + landingStepOf("sal.action.check.1")! * STEP : sal;
      /** The rows asked for that are due by the last tick stepped, in the order they are written. */
      const due = (...rows: [number, string][]) => rows.filter(([tick]) => tick < n.tick).sort((a, b) => a[0] - b[0]).map(([tick, source]) => `${tick} ${source}`);
      // The player's move goes out when his hand has come up: at the far end of the window, still the same knock.
      while (n.tick < struck + MOVE) n.step(1);
      expect(n.tick).toBe(struck + MOVE);
      n.says = [said("You")];
      n.step(1);
      expect(n.plays().map((p) => `${p.tick} ${p.source}`)).toEqual(due([struck, "null"], [salHeard, "seat:Sal"]));
      // Later than the window it is a knock of its own (a key, a script): at his seat.
      n.step(1);
      const later = n.tick;
      expect(later).toBe(struck + MOVE + 2);
      n.says = [said("You")];
      n.step(1);
      expect(n.plays().map((p) => `${p.tick} ${p.source}`)).toEqual(due([struck, "null"], [salHeard, "seat:Sal"], [later, "seat:You"]));
      // To the end of his knock: the three rows, his one at his seat among them, and no more.
      n.step(12 * STEP);
      expect(n.tick).toBeGreaterThan(salHeard);
      expect(n.plays().map((p) => `${p.tick} ${p.source}`)).toEqual([[struck, "null"], [salHeard, "seat:Sal"], [later, "seat:You"]].sort((a, b) => Number(a[0]) - Number(b[0])).map(([tick, source]) => `${tick} ${source}`));
    }
    // With no hand in it at all: at his seat, on the game's tick.
    const n = night(true);
    n.step(3);
    n.says = [check("You")];
    n.step(1);
    n.step(40);
    n.says = [kept("You")];
    n.step(1);
    expect(n.plays().map((p) => `${p.tick} ${p.source}`)).toEqual(["3 seat:You", "44 seat:You"]);
  });

  it("the window is longer than the hands' own wait for the hand to come up", () => {
    expect(HAND_KNOCK.moveSeconds).toBeGreaterThan(handsTuning.tapLiftSeconds);
    expect(HAND_KNOCK.once).toBeGreaterThan(handsTuning.knockAgainSeconds);
  });
});
