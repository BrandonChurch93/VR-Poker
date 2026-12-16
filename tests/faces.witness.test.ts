// Observer movement only. Every gesture comes from its own silent file.
// No claim for an unheard syllable or whistle.
import { readFileSync } from "node:fs";
import { beforeEach, expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type ManState, type World } from "../src/core/world";
import { ACT_SECONDS, WITNESS_ACTS, faceActsAt, firstRowSince, forgetActFiles, giveActFile } from "../src/faces/acts";
import { readPerformance } from "../src/faces/performance";
import { faceAt } from "../src/faces/face";
import { isEyeLook, isMouthShape } from "../src/faces/names";
import type { FaceWorld } from "../src/faces/types";
import { stepWitness, witnessAt } from "../src/faces/witness";
import type { HandKind, MoveMade } from "../src/game/events";
import { createNight } from "../src/game/night";
import { TURN_TO_PLAYER } from "../src/scenes/sal/puppet/actions";
import { menSystems } from "../src/scenes/sal/puppet/night";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { readTheList } from "../src/sound/testing/listread";
import { createBench } from "../src/talk/bench";
import { ticksToFiller } from "../src/talk/system";

const files = WITNESS_ACTS.map(({ id }) =>
  readPerformance(JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")), msg => { throw Error(msg); })!);
beforeEach(() => {
  forgetActFiles();
  files.forEach(giveActFile);
});
const start = 200, span = config.clock.tickHz * ACT_SECONDS, ease = config.clock.tickHz * config.faces.live.lineEaseSeconds;
const big = config.game.smallPotUnder / config.game.stackValue;
const table = (what: "push_pot" | "end_hand" | "name_pot" = "push_pot", win: HandKind = "pair", lose: HandKind = "high_card", potStacks = big) => {
  const w = emptyWorld(config, 2);
  w.game.pending = { what, actor: "Sal" };
  w.game.waitingSince = start - 1;
  w.game.happenings = [{ kind: what === "end_hand" ? "pot_pushed" : "pot_ended", tick: start - 1 }] as World["game"]["happenings"];
  w.game.view = { ...createNight({ seed: w.seed }).game.view(), stage: "pot", showdown: {
    endedBy: "showdown", winners: ["You"], potStacks, tie: null,
    shown: [{ seat: "You", handKind: win, name: win }, { seat: "Vince", handKind: lose, name: lose }],
  } };
  return w;
};
const move = (change: Partial<MoveMade> = {}) => {
  const w = emptyWorld(config, 2);
  w.game.view = { ...createNight({ seed: w.seed }).game.view(), stage: "before_draw",
    handNumber: 1, phase: "early", round: "before_draw" };
  w.game.happenings = [{ kind: "move", tick: start - 1, hand: 1, seat: "You", move: "raise",
    round: "before_draw", raisedWhose: "Sal", stacks: 2, dollars: 20, lastRaiseAllowed: false,
    allIn: false, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null, ...change }];
  w.men.Sal.cards = w.men.Donnie.cards = "held";
  return w;
};
const quiet = (radio = false, late = false) => {
  const w = emptyWorld(config, 2);
  w.game.view = { ...createNight({ seed: w.seed }).game.view(), stage: "ante",
    handNumber: late ? config.game.phases.lateFromHand : 1, phase: late ? "late" : "early" };
  if (radio) w.room.radio = { pieceId: config.music.radio[0]!.id, since: start - 100 };
  return w;
};
const advance = (w: World, man: "Sal" | "Donnie", tick = start, siren = false) =>
  stepWitness(w, man, tick, config, w.game.view?.stage === "ante" ? span - (tick - start) : null, siren);
const examples = [
  ["F1.07", "Sal", move(), "browDownLeft", 12],
  ["F1.09", "Sal", table(), "browInnerUp", 15],
  ["F1.36", "Donnie", table("end_hand"), "browInnerUp", 36],
  ["F1.37", "Donnie", table("push_pot", "three_of_a_kind", "two_pair"), "eyeSquintLeft", 14],
  ["F1.38", "Donnie", table("push_pot", "three_of_a_kind", "pair"), "browOuterUpLeft", 24],
  ["F1.39", "Donnie", quiet(), "browOuterUpRight", 13],
  ["F1.40", "Donnie", quiet(true), "browInnerUp", 14],
  ["F1.43", "Donnie", move({ raisedWhose: "Donnie" }), "eyeSquintLeft", 13],
  ["F1.46", "Donnie", quiet(true, true), "eyeSquintLeft", 33],
] as const;
const bare = <W extends FaceWorld>(world: W, man: "Sal" | "Donnie") =>
  ({ ...world, men: { ...world.men, [man]: { ...world.men[man], witness: undefined } } });

it("only another seat's shown loss; the push does not replay the announcement", () => {
  const w = table("push_pot", "flush", "pair"), view = w.game.view!, result = view.showdown!;
  const seen = (input: World, man: "Sal" | "Donnie" | "Vince" = "Donnie") => {
    const world = structuredClone(input);
    stepWitness(world, man, start, config);
    return world.men[man].witness?.id;
  };
  const change = (fields: Partial<typeof result>) =>
    ({ ...w, game: { ...w.game, view: { ...view, showdown: { ...result, ...fields } } } });
  expect(seen(w)).toBe("F1.38");
  for (const invalid of [
    { ...w, game: { ...w.game, view: null } }, { ...w, game: { ...w.game, pending: null } },
    { ...w, game: { ...w.game, happenings: [] } }, { ...w, game: { ...w.game, waitingSince: start - 2 } },
    { ...w, game: { ...w.game, view: { ...view, stage: "showdown" as const } } },
    change({ winners: [] }), change({ winners: ["You", "Vince"] }), change({ winners: ["Donnie"] }),
    change({ shown: result.shown.slice(0, 1) }), change({ shown: result.shown.slice(1) }),
    change({ endedBy: "everyone_folded" }), table("name_pot", "flush"), table("end_hand", "pair", "high_card", big - 1),
  ]) expect(seen(invalid)).toBeUndefined();
  for (const man of ["Sal", "Donnie"] as const) {
    const shown = [...result.shown, { seat: man, handKind: "two_pair" as const, name: "two pair" }];
    expect(seen(change({ shown }), man)).toBeUndefined();
    expect(seen(change({ winners: [man], shown }), man)).toBeUndefined();
  }
  expect(seen(w, "Vince")).toBeUndefined();
  expect(seen(table("end_hand"), "Sal")).toBeUndefined();
  expect(seen(table("push_pot"))).toBeUndefined();
  expect(seen(table("end_hand"))).toBe("F1.36");
  for (const loser of ["pair", "two_pair"] as const) {
    expect(seen(table("push_pot", "flush", loser))).toBe(loser === "two_pair" ? "F1.37" : "F1.38");
    expect(seen(table("end_hand", "flush", loser))).toBeUndefined();
  }
});

it("responds only to the public raise or free fold on this tick, never to private cards or the reason for the bet", () => {
  const seen = (w: World, man: "Donnie" | "Sal" = "Donnie") => {
    advance(w, man);
    return w.men[man].witness?.id;
  };
  expect(seen(move(), "Sal")).toBe("F1.07");
  expect(seen(move())).toBeUndefined();
  expect(seen(move({ move: "fold", raisedWhose: null, foldedWhenCheckWasFree: true }))).toBe("F1.43");
  expect(seen(move({ seat: "Vince", move: "fold", raisedWhose: null, foldedWhenCheckWasFree: true }))).toBeUndefined();
  for (const change of [
    { move: "fold" }, { move: "bet" }, { move: "call" }, { move: "check" },
    { seat: "Donnie" }, { tick: start - 2 }, { hand: 0 }, { round: "after_draw" },
  ] as const) expect(seen(move({ raisedWhose: "Donnie", ...change }))).toBeUndefined();
  for (const who of ["Donnie", "Sal", "You", "Vince"] as const) {
    const w = move({ raisedWhose: "Donnie" });
    for (const field of ["cards", "handKind", "handName", "strength", "bluffing"])
      Object.defineProperty(w.game.view!.seats[who], field, { get() { throw Error(field); } });
    for (const field of ["why", "readerWhy"])
      Object.defineProperty(w.game.happenings[0]!, field, { get() { throw Error(field); } });
    expect(seen(w)).toBe("F1.43");
  }
});

it("the talk's quiet clock is read-only; only a live, calm stretch has a cue, even on a tick with no speech", () => {
  const a = createBench({ seed: 2 }), b = createBench({ seed: 2 });
  expect(ticksToFiller(emptyWorld(config, 2))).toBeNull();
  expect(a.talk.ticksToFiller()).toBeNull();
  a.dealHand(1);
  b.dealHand(1);
  const duration = config.talk.fillerAfterSeconds * config.clock.tickHz;
  let previous: number | null = null, windows = 0;
  for (let i = 0; i < 4 * duration; ++i) {
    const left = a.talk.ticksToFiller();
    expect(a.talk.ticksToFiller()).toBe(left);
    if (left === span) {
      expect(previous).toBe(span + 1);
      ++windows;
    }
    if (a.talk.siren()) expect(left).toBeNull();
    previous = left;
    a.run(1 / config.clock.tickHz);
  }
  b.run(4 * config.talk.fillerAfterSeconds);
  expect(windows).toBeGreaterThan(0);
  expect(a.said).toEqual(b.said);
  expect(a.tick()).toBe(b.tick());
  expect(a.talk.ticksToFiller()).toBe(b.talk.ticksToFiller());
});

it("skips a missed beat, goes still for the visible tell before the puppet updates, and yields to the street and tape", () => {
  for (const left of [null, span + 1, span - 1, 0]) {
    const w = quiet(true);
    stepWitness(w, "Donnie", start, config, left);
    expect(w.men.Donnie.witness).toBeUndefined();
  }
  const tell = (w: World) => {
    const v = w.game.view!;
    w.game.view = { ...v, seats: { ...v.seats, Donnie: { ...v.seats.Donnie, tellsShowing: ["donnie_goes_quiet"] } } };
  };
  const blockers = [
    tell, (w: World) => { w.men.Donnie.tells = ["donnie_goes_quiet"]; },
    (w: World) => { w.shop.boomboxPlaying = true; },
    (w: World) => { w.game.over = true; },
  ];
  for (const block of blockers) for (const when of [0, 6]) {
    const w = quiet(true);
    if (when) advance(w, "Donnie");
    block(w);
    advance(w, "Donnie", start + when);
    if (when) expect(w.men.Donnie.witness?.cut).toBe(start + when);
    else expect(w.men.Donnie.witness).toBeUndefined();
  }
  const hum = quiet(true);
  advance(hum, "Donnie");
  hum.room.radio.pieceId = null;
  advance(hum, "Donnie", start + 1);
  expect(hum.men.Donnie.witness?.cut).toBe(start + 1);
  for (const [, man, raw] of examples) {
    const w = structuredClone(raw);
    advance(w, man, start, true);
    expect(w.men[man].witness).toBeUndefined();
    advance(w, man);
    advance(w, man, start + 8, true);
    expect(w.men[man].witness?.cut).toBe(start + 8);
  }
});

it("missed cue, early cut, release, seek: no late revival after a dip, gesture, puff or speech", () => {
  for (const [id, man, raw, key] of examples) {
    const blockers: Partial<ManState>[] = [
      { action: man === "Sal" ? "puff his cigar" : "sip" },
      { lineId: "A13.08", lineSince: start, lineUntil: start + 45 },
      { faceLineId: "A13.08" },
      { gesture: { id: "H1.17", cue: start - 1, since: start, until: start + 65 } },
      { startledAt: start },
    ];
    if (man === "Donnie") blockers.push({ dip: { id: "H1.06", cue: start - 2 } }, { dip: { id: "G4.16", cue: start - 2, since: start } });
    for (const blocker of blockers) for (const when of [0, 10]) {
      const w = structuredClone(raw), free = w.men[man];
      let previous = 0;
      for (let n = 0; n <= span; ++n) {
        const tick = start + n;
        const blocked = blocker.startledAt ? { startledAt: tick } :
          blocker.lineId ? { ...blocker, lineSince: tick } : blocker;
        const s = w.men[man] = { ...free, ...(n === when ? blocked : {}), witness: w.men[man].witness,
          lastLullHand: w.men[man].lastLullHand };
        const { witness, ...ordinary } = s;
        // This is the sole memory of an idle aside. A blocked start never uses
        // the hand; a cut after it starts cannot give the opportunity back.
        if (when && (id === "F1.39" || id === "F1.40" || id === "F1.46")) ordinary.lastLullHand = w.game.view!.handNumber;
        const original = JSON.stringify(ordinary);
        advance(w, man, tick);
        const { witness: recorded, ...rest } = w.men[man];
        expect(JSON.stringify(rest)).toBe(original);
        if (n === 0) expect(recorded?.id).toBe(when ? id : undefined);
        if (when && n === when) expect(recorded?.cut).toBe(tick);
        const value = witnessAt(w, man, tick, config)?.values[key] ?? 0;
        if (when && n === when) expect(value).toBeGreaterThan(0);
        if (n > when) expect(value).toBeLessThanOrEqual(previous);
        if (!when || n >= when + ease) expect(recorded).toBeUndefined();
        if (n === when + 4 || n === when + ease + 2)
          expect(witnessAt(JSON.parse(JSON.stringify(w)), man, tick, config)).toEqual(witnessAt(w, man, tick, config));
        previous = value;
        w.game.happenings = [];
      }
    }
  }
});

// B9114. Sal's frown at a raise of his bet (F1.07) under his own turn to the player.
it("F1.07 runs whole under Sal's turn to the player and under nothing else; no other direction gets the pass", () => {
  expect(TURN_TO_PLAYER).toBe("turn to the player");
  // The turn begins on the cue's own tick, or a few ticks into the frown: either way the frown runs its span.
  for (const when of [0, 1, 3]) {
    const w = move(), seen: number[] = [];
    for (let n = 0; n <= span; ++n) {
      if (n === when) w.men.Sal.action = TURN_TO_PLAYER;
      const before = JSON.stringify({ ...w.men.Sal, witness: undefined });
      advance(w, "Sal", start + n);
      // Nothing of Sal but the face's marker is written: the turn is neither held, cut nor asked for.
      expect(JSON.stringify({ ...w.men.Sal, witness: undefined })).toBe(before);
      if (n < span) expect(w.men.Sal.witness).toEqual({ id: "F1.07", since: start });
      else expect(w.men.Sal.witness).toBeUndefined();
      seen.push(witnessAt(w, "Sal", start + n, config)?.values.browDownLeft ?? 0);
      // Seek: a copy of the world read at the same tick gives the same face.
      if (n === 12) expect(witnessAt(JSON.parse(JSON.stringify(w)), "Sal", start + n, config)).toEqual(witnessAt(w, "Sal", start + n, config));
      w.game.happenings = [];
    }
    expect(Math.max(...seen)).toBeGreaterThan(0.3);
    expect(seen[0]).toBe(0);
    expect(seen[span]).toBe(0);
    // Replay: the same happenings give the same frown, value for value.
    const again = move(), replay: number[] = [];
    for (let n = 0; n <= span; ++n) {
      if (n === when) again.men.Sal.action = TURN_TO_PLAYER;
      advance(again, "Sal", start + n);
      replay.push(witnessAt(again, "Sal", start + n, config)?.values.browDownLeft ?? 0);
      again.game.happenings = [];
    }
    expect(replay).toEqual(seen);
  }
  // Under the turn, everything that ended the frown before still ends it on its own tick.
  const enders: Partial<ManState>[] = [
    { action: "turn to a man" }, { action: "nudge" }, { action: "puff his cigar" }, { action: "call" },
    { lineId: "B1.10", lineSince: start + 10, lineUntil: start + 60 }, { faceLineId: "B1.10" },
    { gesture: { id: "H1.17", cue: start + 9, since: start + 10, until: start + 65 } },
    { startledAt: start + 10 }, { busyUntil: start + 40 },
  ];
  for (const ender of enders) for (const when of [0, 10]) {
    const w = move();
    w.men.Sal.action = TURN_TO_PLAYER;
    if (when) advance(w, "Sal");
    w.game.happenings = when ? [] : w.game.happenings;
    Object.assign(w.men.Sal, when ? ender : { ...ender, ...(ender.startledAt ? { startledAt: start } : {}) });
    advance(w, "Sal", start + when);
    if (when) expect(w.men.Sal.witness?.cut).toBe(start + when);
    else expect(w.men.Sal.witness).toBeUndefined();
  }
  // A line of the room's talk by Sal himself ends it too, and the siren still blocks it.
  const spoken = move();
  spoken.men.Sal.action = TURN_TO_PLAYER;
  advance(spoken, "Sal");
  spoken.talk.speaking = [{ lineId: "B1.10", speaker: "Sal", startTick: start + 11, endTick: start + 109, cutTick: null }] as World["talk"]["speaking"];
  advance(spoken, "Sal", start + 11);
  expect(spoken.men.Sal.witness?.cut).toBe(start + 11);
  const street = move();
  street.men.Sal.action = TURN_TO_PLAYER;
  advance(street, "Sal", start, true);
  expect(street.men.Sal.witness).toBeUndefined();
  // The pass is F1.07's alone: Sal's F1.09 and Donnie's F1.43 are still missed and still cut by the same action.
  for (const [man, raw] of [["Sal", table()], ["Donnie", move({ raisedWhose: "Donnie" })]] as const) {
    const missed = structuredClone(raw);
    missed.men[man].action = TURN_TO_PLAYER;
    advance(missed, man);
    expect(missed.men[man].witness).toBeUndefined();
    const cut = structuredClone(raw);
    advance(cut, man);
    expect(cut.men[man].witness?.id).toBe(man === "Sal" ? "F1.09" : "F1.43");
    cut.men[man].action = TURN_TO_PLAYER;
    advance(cut, man, start + 2);
    expect(cut.men[man].witness?.cut).toBe(start + 2);
  }
});

it("a played night, seed 1987: Donnie raises Sal's bet, the turn passes to the player, and the frown runs whole", async () => {
  await readTheList();
  const play = () => {
    const engine = startNight({ preset: "night.first", mode: "capture", seed: 1987, autoplay: true }).engine;
    const w = engine.world, since = 16847, rows: [number, string, number][] = [];
    while (!w.game.over && w.tick < since + span + 2) {
      engine.step(1);
      const a = w.men.Sal.witness;
      if (w.tick < since) expect(a).toBeUndefined();
      if (w.tick >= since && w.tick < since + span) {
        expect(a).toEqual({ id: "F1.07", since });
        const read = (world: World) => faceAt({ world, man: "Sal", tick: world.tick, config, stepped: false });
        rows.push([w.tick, w.men.Sal.action, read(w).shapes.browDownLeft! - read(bare(w, "Sal")).shapes.browDownLeft!]);
      }
      if (w.tick === since) {
        // The public cue and nothing else: Donnie's raise of Sal's bet a tick before, and the player's turn begun.
        const raise = w.game.happenings.find((e) => e.kind === "move");
        expect(raise).toMatchObject({ seat: "Donnie", move: "raise", raisedWhose: "Sal", tick: since - 1 });
        expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
      }
      if (w.tick >= since + span) expect(a).toBeUndefined();
    }
    return rows;
  };
  const rows = play();
  expect(rows.length).toBe(span);
  expect(rows[0]![1]).toBe("idle");
  // His turn to the player begins on the next tick and plays through the whole frown.
  expect(rows.slice(1).every((r) => r[1] === TURN_TO_PLAYER)).toBe(true);
  expect(Math.max(...rows.map((r) => r[2]))).toBeGreaterThan(0.3);
  expect(rows[span - 1]![2]).toBe(0);
  expect(play()).toEqual(rows);
}, 180_000);

it("a new night clears even a live marker and an old take with none plays nothing", () => {
  const w = table("push_pot", "flush");
  expect(witnessAt(w, "Donnie", start + 20, config)).toBeNull();
  stepWitness(w, "Donnie", start, config);
  expect(w.men.Donnie.witness?.id).toBe("F1.38");
  w.men.Donnie.lastLullHand = 1;
  const ctx = { config, random: createRandom(w.seed), clock: clockNumbers(config) };
  for (const system of menSystems()) system.init(w, ctx);
  expect(w.men.Donnie.witness).toBeUndefined();
  expect(w.men.Donnie.lastLullHand).toBeUndefined();
});

it("a delayed ante gets one aside even through repeated quiet windows; a fresh hand gets another", async () => {
  await readTheList();
  const engine = startNight({ preset: "night.first", mode: "capture", seed: 2, byHands: true, autoplay: false }).engine;
  const w = engine.world, starts: string[] = [];
  let windows = 0;
  while (!w.game.over && w.tick < 9000) {
    if (ticksToFiller(w) === span) ++windows;
    engine.step(1);
    const a = w.men.Donnie.witness;
    if (a?.since === w.tick) starts.push(a.id);
    if (a && a.since + ease === w.tick) {
      const read = (world: World) => faceAt({ world, man: "Donnie", tick: world.tick, config, stepped: false });
      expect(read(w).shapes.browInnerUp).toBeGreaterThan(read(bare(w, "Donnie")).shapes.browInnerUp);
      expect(w.game.view?.stage).toBe("ante");
    }
  }
  expect(windows).toBeGreaterThan(1);
  expect(starts).toEqual(["F1.40"]);
  const next = quiet();
  next.men.Donnie.lastLullHand = w.men.Donnie.lastLullHand;
  advance(next, "Donnie");
  expect(next.men.Donnie.witness).toBeUndefined();
  next.game.view = { ...next.game.view!, handNumber: 2 };
  advance(next, "Donnie");
  expect(next.men.Donnie.witness?.id).toBe("F1.39");
}, 90_000);

it("a live announcement, an interruption and its release: seek backwards and replay without a drawer", async () => {
  await readTheList();
  const play = () => startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true }).engine;
  const engine = play(), w = engine.world;
  const frame = (world: World) => faceAt({ world, man: "Sal", tick: world.tick, config, stepped: false });
  while (!w.game.over && w.men.Sal.witness?.id !== "F1.09") engine.step(1);
  expect(w.game.happenings.some(e => e.kind === "pot_ended" && e.tick === w.tick - 1)).toBe(true);
  expect(w.men.Sal.witness).toEqual({ id: "F1.09", since: w.tick });
  const samples: { saved: World; face: ReturnType<typeof frame> }[] = [];
  const since = w.tick;
  let cut: number | undefined, speech = false;
  for (let t = 0; t <= span; t++) {
    if (t) engine.step(1);
    cut ??= w.men.Sal.witness?.cut;
    if (t === ease) expect(frame(w).shapes.browInnerUp - frame(bare(w, "Sal")).shapes.browInnerUp).toBeGreaterThan(.2);
    if (firstRowSince(w, "Sal", since - 1, w.tick) !== null) {
      speech = true;
      expect(frame(w)).toEqual(frame(bare(w, "Sal")));
    }
    if (cut && w.tick >= cut + ease) expect(w.men.Sal.witness).toBeUndefined();
    if (t === 0 || t === ease || t === span || (cut && (w.tick === cut || w.tick === cut + ease)))
      samples.push({ saved: JSON.parse(JSON.stringify(w)), face: frame(w) });
  }
  expect(cut).toBeDefined();
  expect(speech).toBe(true);
  for (const sample of [...samples].reverse()) expect(frame(sample.saved)).toEqual(sample.face);
  const repeat = play();
  for (const sample of samples) {
    const again = repeat.step(sample.saved.tick - repeat.world.tick);
    expect(again.men.Sal.witness).toEqual(sample.saved.men.Sal.witness);
    expect(frame(again)).toEqual(sample.face);
  }
  while (!w.game.over && w.tick < 24_000 && w.men.Donnie.witness?.id !== "F1.43") engine.step(1);
  expect(w.game.happenings.some(e => e.kind === "move" && e.move === "raise" &&
    e.raisedWhose === "Donnie" && e.tick === w.tick - 1)).toBe(true);
  const sinceRaise = w.tick;
  engine.step(ease);
  expect(w.men.Donnie.witness).toEqual({ id: "F1.43", since: sinceRaise });
  const see = (world: World) => faceAt({ world, man: "Donnie", tick: world.tick, config, stepped: false });
  expect(see(w).shapes.eyeSquintLeft).toBeGreaterThan(see(bare(w, "Donnie")).shapes.eyeSquintLeft);
  expect(see(repeat.step(w.tick - repeat.world.tick))).toEqual(see(w));
}, 120_000);

for (const [id, man, raw, key, peak] of examples) {
  const w = structuredClone(raw);
  advance(w, man);
  const at = (t: number, world: FaceWorld = w) => witnessAt(world, man, start + t, config);
  const read = (t: number, world: FaceWorld = w) => faceAt({ world, man, tick: start + t, config, stepped: false });
  const off = bare(w, man);
  it(id + " adds its file's gesture, with no line, gaze, blink timing, breath or pose change", () => {
    const snapshot = JSON.stringify(w);
    expect(at(-1)).toBeNull();
    expect(at(span)).toBeNull();
    expect(at(peak)?.id).toBe(id);
    expect(read(peak).shapes[key] - read(peak, off).shapes[key]).toBeGreaterThan(.2);
    let prior: Record<string, number> = {};
    for (let t = 0; t <= span; t++) {
      const a = read(t), b = read(t, off), now = at(t)?.values ?? {};
      expect({ ...a, shapes: {}, act: undefined }).toEqual({ ...b, shapes: {}, act: undefined });
      expect(a.act).toEqual(at(t) ? { id, frame: t } : undefined);
      if (!t || t === span) expect(a).toEqual(b);
      for (const name in a.shapes) {
        if (a.shapes[name] !== b.shapes[name]) {
          expect(isMouthShape(name, man, config) || isEyeLook(name)).toBe(false);
          expect(name in now || name.startsWith("eyeBlink"), name).toBe(true);
        }
        expect(Math.abs((now[name] ?? 0) - (prior[name] ?? 0))).toBeLessThan(.08);
      }
      prior = now;
    }
    expect(read(peak)).toEqual(read(peak, JSON.parse(snapshot)));
    expect(JSON.stringify(w)).toBe(snapshot);
  });
  it(id + " has no substitute if just its file is absent or all its channels are zero", () => {
    const baseline = read(peak, off);
    const loaded = read(peak);
    expect(loaded.act).toEqual({ id, frame: peak });
    expect(loaded.shapes[key]).toBeGreaterThan(baseline.shapes[key]);
    forgetActFiles();
    files.filter(f => f.id !== id).forEach(giveActFile);
    expect(at(peak)).toBeNull();
    expect(read(peak)).toEqual(baseline);
    const f = files.find(f => f.id === id)!;
    giveActFile({ ...f, curves: Object.fromEntries(Object.keys(f.curves).map(n => [n, 0])) });
    expect(read(peak)).toEqual(baseline);
    giveActFile(f);
    expect(read(peak)).toEqual(loaded);
  });
  it(id + " yields to the first new row or flinch and does not restart", () => {
    const cut = start + peak;
    const rows = [cut, cut + 7].map(tick => ({ tick, source: man + ".mouth", action: "play", kind: "line" } as const));
    const speaking = { ...w, sound: { events: rows } };
    const hit = { ...w, men: { ...w.men, [man]: { ...w.men[man], startledAt: cut } } };
    if (man === "Donnie") expect(faceActsAt(hit, man, cut, config).map(a => a.id)).toEqual(["F1.42"]);
    for (const input of [speaking, hit]) {
      expect(at(peak, input)).toEqual(at(peak));
      let prev = at(peak)!.values[key];
      for (let t = peak + 1; t < span; t++) {
        const value = at(t, input)?.values[key] ?? 0;
        expect(value).toBeLessThanOrEqual(prev);
        expect(prev - value).toBeLessThan(.08);
        if (t >= peak + ease) expect(read(t, input)).toEqual(read(t, bare(input, man)));
        prev = value;
      }
    }
    expect(at(peak, { ...w, sound: { events: [{ ...rows[0], tick: start - 1 }] } })).toBeNull();
  });
}

it("both builds: the named shapes move actual vertices, with identical hands and head transforms", async () => {
  for (const tier of ["rough", "film"] as const) {
    const seat = await seatThree(tier, false);
    try {
      for (const [id, man, raw, key, peak] of examples) {
        const w = structuredClone(raw);
        advance(w, man);
        const body = seat.men[man] as unknown as BuiltSal | BuiltDonnie;
        body.stepped = false;
        const skin = body.head!.skins.find(s => s.mesh.name === "head")!;
        const sample = (world: FaceWorld) => {
          const face = body.drawAt(world, start + peak).face!;
          const wrists = Object.values(seat.bones[man]).map(b => b.getWorldPosition(new Vector3()));
          const head = body.head!.root.matrixWorld.toArray();
          const vertices = Array.from({ length: skin.mesh.geometry.attributes.position.count },
            (_, i) => skin.mesh.getVertexPosition(i, new Vector3()));
          return { wrists, head, vertices, face };
        };
        const plain = sample(bare(w, man)), moved = sample(w);
        expect(moved.face.shapes[key] - plain.face.shapes[key], tier + id).toBeGreaterThan(.2);
        expect(moved.wrists).toEqual(plain.wrists);
        expect(moved.head).toEqual(plain.head);
        expect(moved.vertices.some((v, i) => v.distanceTo(plain.vertices[i]) > 1e-5), tier + id).toBe(true);
      }
    } finally { seat.leave(); }
  }
}, 60_000);
