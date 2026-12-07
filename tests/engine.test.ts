// The engine, the takes, the storage and the address (kit/05-ARCHITECTURE.md). Every test steps ticks itself.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { makeWorldTake, parseWorldTake, startNight, worldAt, worldTakeText } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { readAddress, nearestName, readCards, type Known } from "../src/core/address";
import { config } from "../src/core/config";
import { createEngine, inOrder, stillSource } from "../src/core/engine";
import { STORAGE_KEY, loadMemory, saveMemory, type Store } from "../src/core/storage";
import { makeSystems } from "../src/core/systems";
import { SYSTEM_ORDER } from "../src/core/world";
import { paperNight } from "../src/capture/testing/papernight";
import { runNight } from "../src/game/night";
import { playerHands, tablePort } from "../src/hands";
import { autoplayHands } from "../src/hands/player-script";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { streetOff } from "../src/scenes/room";
import { firstNightMemory, sirensOf, writeMemory } from "../src/talk";
import { LINE } from "../src/talk/data";
import { nightHook } from "../src/talk/hook";

const text = (v: unknown) => JSON.stringify(v);
/** A test that steps a whole night, or to a late preset, only counts ticks and waits on nothing. With the real
 *  men, room, sound and ui in the list that is several seconds of stepping (MEASURED 7 to 12 s beside the other
 *  test files on the shared machine, Dec 2, 2026), so these get their own limit, well clear of it. */
const LONG = 180_000;
// With the real table in the list as well, a test that steps a few thousand ticks three times over passed
// 5 s (MEASURED 5.5 s in the whole run): every test of this file gets the limit, none of them waits.
vi.setConfig({ testTimeout: LONG });
const night = (seed: number, autoplay = true) => {
  const set = makeSystems();
  return { set, engine: createEngine({ seed, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay }) };
};

describe("the engine", () => {
  it("steps the systems in the fixed order, whatever order they were given in", () => {
    const { systems } = makeSystems();
    const sorted = inOrder([...systems].reverse());
    const slots = sorted.map((s) => SYSTEM_ORDER.indexOf(s.slot));
    expect(slots).toEqual([...slots].sort((a, b) => a - b));
    expect(() => inOrder([systems[0], systems[0]])).toThrow(/Two systems/);
  });

  it("gives the same state at tick N whether the ticks ran one at a time or in groups", () => {
    const N = 9000;
    const one = night(1987).engine;
    for (let i = 0; i < N; i++) one.step(1);
    const groups = night(1987).engine;
    let left = N;
    for (const size of [1, 7, 60, 613, 2000, 5000, 10000]) {
      const n = Math.min(size, left);
      groups.step(n);
      left -= n;
    }
    expect(left).toBe(0);
    expect(groups.world.tick).toBe(N);
    expect(text(groups.world)).toBe(text(one.world));
    // And by live play's way: real milliseconds turned into whole ticks, never more than the catch-up limit for a frame.
    const live = night(1987).engine;
    let frames = 0;
    while (live.world.tick < N) {
      const stepped = live.follow(frames % 3 === 0 ? 1000 : 16.7);
      expect(stepped).toBeLessThanOrEqual(live.ctx.clock.maxCatchUpTicks);
      frames++;
      if (live.world.tick > N) throw new Error("stepped past N");
      if (N - live.world.tick < live.ctx.clock.maxCatchUpTicks) {
        live.step(N - live.world.tick);
      }
    }
    expect(text(live.world)).toBe(text(one.world));
  });

  it("plays one whole hand to its end in capture by scripted inputs, and the state shows it", () => {
    const { engine } = night(1987);
    const seen: string[] = [];
    let ticks = 0;
    while (!seen.includes("hand_ended") && ticks < 60000) {
      engine.step(1);
      ticks++;
      for (const e of engine.world.game.happenings) seen.push(e.kind);
    }
    for (const kind of ["night_started", "hand_started", "ante_called", "deal_done", "turn_started", "move", "hand_ended"]) expect(seen).toContain(kind);
    const world = engine.world;
    expect(world.mode).toBe("capture");
    expect(world.game.view?.handNumber).toBe(1);
    expect(world.game.happenings.some((e) => e.kind === "hand_ended")).toBe(true);
    expect(seen.filter((k) => k === "move").length).toBeGreaterThan(0);
    // The player's own moves came through the move reader's list, not from inside the game.
    expect(world.sound.events.length).toBeGreaterThan(0);
    expect(world.talk.said).toBeGreaterThan(0);
    // The table laid its things out: the cards of the deck are there, and the hand's pot was pushed to its winner.
    expect(world.things.list.filter((t) => t.kind === "card").length).toBeGreaterThanOrEqual(52);
    expect(seen).toContain("pot_pushed");
  });

  it("plays a hand from moves a script names by tick, with no made-up player", () => {
    // The script's rows are read off a night the made-up player played: his moves, each on its tick.
    const first = night(2);
    const rows: { tick: number; presses: string[] }[] = [];
    let ended = -1;
    while (ended < 0 && first.engine.world.tick < 60000) {
      const tick = first.engine.world.tick;
      first.engine.step(1);
      if (first.engine.world.hands.moves.length) rows.push({ tick, presses: first.engine.world.hands.moves.map((m) => `move:${JSON.stringify(m)}`) });
      if (first.engine.world.game.happenings.some((e) => e.kind === "hand_ended")) ended = first.engine.world.tick;
    }
    expect(ended).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    const again = startNight({ preset: "night.first", seed: 2, script: rows, autoplay: false });
    expect(again.autoplay).toBe(false);
    again.engine.step(ended);
    // A night told by named moves has no move reading: world.hands.reading stays empty, because nothing was
    // read off a hand. Everything else of the world, every slice of every man with it, is the same to the byte.
    const strip = (w: typeof again.engine.world) => text({ ...w, hands: { ...w.hands, autoplay: false, reading: [] } });
    expect(strip(again.engine.world)).toBe(strip(first.engine.world));
    // The game itself is the same, happening for happening.
    expect(text(again.set.game.night()!.events)).toBe(text(first.set.game.night()!.events));
  });

  it("plays one whole hand by the made-up player's hands, read by the real move reader", () => {
    // A night played by hands: the real hands and the real reader of src/hands are in the list, the two
    // stand-ins are not; the made-up player moves the stacks and the cards with scripted hands.
    for (const seed of [2, 4]) {
      const set = makeSystems({ playerByHands: true });
      expect(set.standIns).toEqual([]);
      expect(set.systems.map((sy) => sy.slot).filter((slot) => slot === "moves").length).toBe(1);
      const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
      const hands = playerHands(config, tablePort, engine.ctx.random);
      engine.setSource(autoplayHands(hands, stillSource(config)));
      const seen: string[] = [];
      while (!seen.includes("hand_ended") && engine.world.tick < 40000) {
        engine.step(1);
        for (const e of engine.world.game.happenings) seen.push(e.kind);
      }
      expect(seen).toContain("hand_ended");
      expect(seen).not.toContain("move_refused");
      expect(hands.notScripted).toEqual([]);
    }
  });

  it("the preset hand.whole holds one whole hand, played by the real hands, and its end", () => {
    const run = startNight({ preset: "hand.whole", seed: config.seed });
    expect(run.set.standIns).toEqual([]);
    const ticks = gamePresets["hand.whole"].seconds * 60;
    const seen: string[] = [];
    let ended = -1;
    for (let t = 1; t <= ticks; t++) {
      run.engine.step(1);
      for (const e of run.engine.world.game.happenings) {
        seen.push(e.kind);
        if (e.kind === "hand_ended" && ended < 0) ended = t;
      }
    }
    expect(seen).not.toContain("move_refused");
    expect(ended).toBeGreaterThan(0);
    // A short tail after the hand's end is in the take.
    expect(ticks - ended).toBeGreaterThanOrEqual(120);
  });

  // THE ROOM'S STREET IS ON IN THE ENGINE'S NIGHT (src/scenes/room/street.ts; the lead's B2382 (2), Dec 7, 2026, and
  // his ruling of Dec 2, 6:35 PM MT, way 1). The night the player gets has the street's sirens, which change what
  // the men say and when, so the paper must hold that night: the night on paper is given the same sirens
  // (`paperNight`, src/capture/testing/papernight.ts), due from the start of the hands the room's schedule names by
  // the seed and told to the talk as the room tells it. MEASURED Dec 7 on c4161835 with the plain paper (`runNight`
  // with the talk's hook, no siren): seed 2, 998 happenings against the paper's 996, first differ at index 458 (the
  // engine says D1.164 at tick 31,750, the paper E4.04 at 31,658); seed 3, 1,387 against 1,383, at index 319.
  it("plays the night on paper, happening for happening, with the real talk joined", () => {
    const manifestSeconds = lineSecondsFrom(readManifest(JSON.parse(readFileSync(resolve(__dirname, "../public/audio/manifest.json"), "utf8"))).manifest);
    for (const seed of [2, 3]) {
      const { engine, set } = night(seed);
      let ticks = 0;
      while (!engine.world.game.over && ticks++ < 400000) engine.step(1);
      expect(engine.world.game.over).toBe(true);
      const onPaper = paperNight(seed);
      const paper = onPaper.result.events
        .filter((e) => e.kind !== "reader_cards")
        .map((e) => {
          const { readerWhy: _why, ...rest } = e as typeof e & { readerWhy?: unknown };
          return rest;
        });
      // The sirens themselves: the night has the room's, each one due was taken, and the engine's start on the paper's ticks.
      expect(onPaper.sirens.length, `seed ${seed}: sirens in the night on paper`).toBeGreaterThan(0);
      expect(onPaper.due.every((d) => d.taken), `seed ${seed}: each siren due on paper was taken`).toBe(true);
      expect(sirensOf(engine.world).map((s) => s.startTick), `seed ${seed}: the engine's sirens start on the paper's ticks`).toEqual(onPaper.sirens.map((s) => s.startTick));
      expect(text(set.game.night()!.events)).toBe(text(paper));
      const paperSaid = paper.filter((e) => e.kind === "line_said");
      // B679 (2) / B922 (1): wordless cue/sound rows with neither play id nor sound_id in the shipped list are not said.
      const unshippedWordless = paperSaid.filter((e) => {
        const id = (e as { line?: { lineId?: string } }).line?.lineId;
        const row = id ? LINE.get(id) : undefined;
        if (!row || (row.kind !== "cue" && row.kind !== "sound")) return false;
        return manifestSeconds(row.id) === undefined && (!row.sound_id || manifestSeconds(row.sound_id) === undefined);
      }).length;
      expect(engine.world.talk.said).toBe(paperSaid.length - unshippedWordless);
    }
  }, LONG);

  // THE CONTROL, the second road (the lead's B2382 (2)): with the street switched off (`streetOff`, for tests only)
  // no siren starts and the engine's night is the plain night on paper, the one that stood before the street.
  it("with the street switched off the engine's night is the plain night on paper: seed 2 to the end, 996 happenings, no siren", () => {
    const { engine, set } = night(2);
    streetOff(engine.world);
    let ticks = 0;
    while (!engine.world.game.over && ticks++ < 400000) engine.step(1);
    expect(engine.world.game.over).toBe(true);
    const paper = runNight({ seed: 2, hook: nightHook(2) })
      .events.filter((e) => e.kind !== "reader_cards")
      .map((e) => {
        const { readerWhy: _why, ...rest } = e as typeof e & { readerWhy?: unknown };
        return rest;
      });
    expect(sirensOf(engine.world)).toEqual([]);
    expect(paper.length).toBe(996);
    expect(set.game.night()!.events.length).toBe(996);
    expect(text(set.game.night()!.events)).toBe(text(paper));
  }, LONG);
});

describe("takes", () => {
  it("a take made twice is the same file", () => {
    const a = worldTakeText(makeWorldTake({ preset: "hand.whole", seed: 1987, ticks: 3000 }));
    const b = worldTakeText(makeWorldTake({ preset: "hand.whole", seed: 1987, ticks: 3000 }));
    expect(b).toBe(a);
    expect(worldTakeText(parseWorldTake(a))).toBe(a);
    expect(worldTakeText(makeWorldTake({ preset: "hand.whole", seed: 1988, ticks: 3000 }))).not.toBe(a);
  }, LONG);

  it("a frame read alone from the take is the frame of a run", () => {
    const take = makeWorldTake({ preset: "hand.whole", seed: 1987, ticks: 3000 });
    const run = startNight({ preset: "hand.whole", seed: 1987 });
    expect(run.startTick).toBe(take.startTick);
    const wanted = [0, 1, 59, 600, 1234, 2999, 3000];
    // Out of order first: a frame never needs the one before it.
    const alone = new Map([...wanted].reverse().map((t) => [t, text(worldAt(take, t))]));
    let at = 0;
    for (const t of wanted) {
      run.engine.step(t - at);
      at = t;
      expect(alone.get(t)).toBe(text(run.engine.world));
    }
  });

  it("writes down every sound event of the night so far", () => {
    const take = makeWorldTake({ preset: "hand.whole", seed: 1987, ticks: 3000 });
    const run = startNight({ preset: "hand.whole", seed: 1987 });
    run.engine.step(3000);
    expect(text(take.sound)).toBe(text(run.engine.world.sound.events));
    expect(take.sound.some((e) => e.kind === "line")).toBe(true);
    expect(take.sound.some((e) => e.id === "bed.room_tone" && e.tick === 0)).toBe(true);
    for (let i = 1; i < take.sound.length; i++) expect(take.sound[i].tick).toBeGreaterThanOrEqual(take.sound[i - 1].tick);
  });

  it("every preset of the game starts where it says", () => {
    const stageAt: Record<string, string> = { "hand.before-draw": "before_draw", "hand.draw": "draw", "hand.after-draw": "after_draw", "hand.showdown": "showdown" };
    for (const name of Object.keys(gamePresets)) {
      const started = startNight({ preset: name });
      expect(started.notes).toEqual([]);
      const world = started.engine.world;
      expect(world.preset).toBe(name);
      if (gamePresets[name].reached) expect(gamePresets[name].reached!(world)).toBe(true);
      else expect(world.tick).toBe(0);
      if (stageAt[name]) expect(world.game.view?.stage).toBe(stageAt[name]);
      if (name.startsWith("keys.")) expect(world.game.view?.keysHand || world.game.view?.stage === "keys_offer" || world.game.happenings.some((e) => e.kind === "keys_offered")).toBeTruthy();
    }
    expect(startNight({ preset: "night.later" }).engine.world.talk.memory.nightsPlayed).toBeGreaterThan(0);
    expect(startNight({ preset: "night.first" }).engine.world.talk.memory.nightsPlayed).toBe(0);
    // A preset name that is not one is repaired, with a note.
    const odd = startNight({ preset: "hand.nothing" });
    expect(odd.preset).toBe("night.first");
    expect(odd.notes.length).toBe(1);
  }, LONG);

  it("deals the player the cards the address names", () => {
    const cards = readCards("As,Ks,Qs,Js,10s").cards;
    const started = startNight({ preset: "hand.before-draw", seed: 5, cards });
    const mine = started.engine.world.game.view!.seats.You.cards.map((c) => `${c.rank}${c.suit}`).sort();
    expect(mine).toEqual(cards.map((c) => `${c.rank}${c.suit}`).sort());
  });
});

describe("the modes and the review menu's line", () => {
  it("autopilot plays by itself; live play waits for the player and takes his moves by name", () => {
    const auto = startNight({ preset: "night.first", seed: 7, mode: "autopilot" });
    expect(auto.autoplay).toBe(true);
    expect(auto.engine.world.mode).toBe("autopilot");
    const live = startNight({ preset: "night.first", seed: 7, mode: "live" });
    expect(live.autoplay).toBe(false);
    // With nobody at the keys the night comes to the player's ante and stays there, nudges and all.
    live.engine.step(20000);
    const waiting = live.engine.world.game;
    expect(waiting.pending?.actor).toBe("You");
    expect(waiting.view?.handNumber).toBe(1);
    expect(waiting.view?.stage).toBe("ante");
    // A move named outright is taken on the tick it is given.
    const at = live.engine.world.tick;
    live.engine.setSource({ name: "scripted", at: (tick) => ({ ...live.engine.lastInputs!, tick, presses: tick === at ? ['move:{"do":"push_stacks","stacks":1}'] : [] }) });
    live.engine.step(1);
    expect(live.engine.world.game.happenings.some((e) => e.kind === "ante_paid" && e.seat === "You")).toBe(true);
  });

  it("the keys hand is played to its end from its preset", () => {
    const started = startNight({ preset: "keys.hand" });
    expect(started.seed).toBe(3);
    const seen: string[] = [];
    let ticks = 0;
    while (!started.engine.world.game.over && ticks++ < 60000) {
      started.engine.step(1);
      for (const e of started.engine.world.game.happenings) seen.push(e.kind);
    }
    expect(started.engine.world.game.over).toBe(true);
    expect(seen.some((k) => k === "keys_won" || k === "keys_lost")).toBe(true);
    expect(seen).toContain("night_ended");
    // A seed whose night never comes to the keys is repaired to the preset's own, with a note.
    const other = startNight({ preset: "keys.offer", seed: 1987 });
    expect(other.notes.length + (other.seed === 1987 ? 1 : 0)).toBeGreaterThan(0);
    expect(gamePresets["keys.offer"].reached!(other.engine.world)).toBe(true);
  }, LONG);

  it("says a chosen line at the preset's start, with its sound row and its caption", () => {
    const started = startNight({ preset: "hand.deal", seed: 11, line: "E2.02" });
    expect(started.notes).toEqual([]);
    started.engine.step(1);
    const world = started.engine.world;
    expect(world.talk.started.some((l) => l.lineId === "E2.02" && l.speaker === "Sal" && l.startTick === started.startTick)).toBe(true);
    expect(world.sound.events.some((e) => e.kind === "line" && e.id === "E2.02" && e.tick === started.startTick)).toBe(true);
    expect(world.ui.captions.some((cap) => cap.lineId === "E2.02" && cap.text.length > 0)).toBe(true);
    expect(startNight({ preset: "hand.deal", seed: 11, line: "Z9.99" }).notes.length).toBe(1);
    // With the captions switched off, none is shown.
    const quiet = startNight({ preset: "hand.deal", seed: 11, line: "E2.02", captions: false });
    quiet.engine.step(1);
    expect(quiet.engine.world.ui.captions).toEqual([]);
  });
});

describe("what is remembered across nights", () => {
  const store = (start: Record<string, string> = {}): Store & { kept: Record<string, string> } => {
    const kept = { ...start };
    return { kept, getItem: (k) => (k in kept ? kept[k] : null), setItem: (k, v) => void (kept[k] = v) };
  };
  it("goes round: what is saved is what is read", () => {
    const s = store();
    const memory = { nightsPlayed: 4, lastNightBust: true, heard: ["C1", "D3"] };
    expect(saveMemory("live", s, memory)).toBe(true);
    expect(JSON.parse(s.kept[STORAGE_KEY]).version).toBe(1);
    expect(loadMemory("live", s)).toEqual(memory);
    expect(loadMemory("autopilot", s)).toEqual(memory);
  });
  it("reads broken or missing storage as a first night", () => {
    const first = firstNightMemory();
    expect(loadMemory("live", null)).toEqual(first);
    expect(loadMemory("live", store())).toEqual(first);
    for (const broken of ["", "{", "null", "[]", '{"version":2,"nightsPlayed":3,"lastNightBust":false,"heard":[]}', '{"version":1,"nightsPlayed":-1,"lastNightBust":false,"heard":[]}', '{"version":1,"nightsPlayed":2,"lastNightBust":"no","heard":[]}', '{"version":1,"nightsPlayed":2,"lastNightBust":false,"heard":[1]}'])
      expect(loadMemory("live", store({ [STORAGE_KEY]: broken }))).toEqual(first);
    const throwing: Store = {
      getItem: () => {
        throw new Error("storage is turned off");
      },
      setItem: () => {
        throw new Error("storage is full");
      },
    };
    expect(loadMemory("live", throwing)).toEqual(first);
    expect(saveMemory("live", throwing, first)).toBe(false);
  });
  it("is not read and not written in capture", () => {
    let reads = 0;
    const watched: Store = { getItem: () => (reads++, writeMemory({ nightsPlayed: 9, lastNightBust: true, heard: [] })), setItem: () => void reads++ };
    expect(loadMemory("capture", watched)).toEqual(firstNightMemory());
    expect(loadMemory("capture", watched, { nightsPlayed: 3, lastNightBust: false, heard: [] }).nightsPlayed).toBe(3);
    expect(saveMemory("capture", watched, firstNightMemory())).toBe(false);
    expect(reads).toBe(0);
  });
  it("a night that ends is remembered as one more night played", () => {
    const { engine } = night(2);
    let ticks = 0;
    while (!engine.world.game.over && ticks++ < 400000) engine.step(1);
    expect(engine.world.talk.memory.nightsPlayed).toBe(1);
  }, LONG);
});

describe("the address", () => {
  const known: Known = {
    modes: ["live", "autopilot", "capture"],
    stubModes: ["probe", "face"],
    tiers: ["rough", "preview", "film"],
    presets: Object.keys(gamePresets),
    views: ["none", "standins", "normals", "linear"],
    cameras: ["eyes", "wide"],
    lines: ["A1.01", "E2.02", "B12.22"],
    gags: [],
    defaults: { mode: "live", tier: "rough", preset: "night.first", view: "none", camera: "eyes", seed: 1987, width: 1280, height: 720, captions: true },
  };
  it("reads good values as they are, with no note", () => {
    const a = readAddress("?mode=capture&tier=film&seed=42&preset=hand.draw&cards=As,Kd,10h,9c,2s&line=E2.02&captions=0&stats=1&view=normals", known);
    expect(a.notes).toEqual([]);
    expect(a).toMatchObject({ mode: "capture", tier: "film", seed: 42, preset: "hand.draw", line: "E2.02", gag: null, captions: false, stats: true, view: "normals" });
    expect(a.cards).toEqual([{ rank: 14, suit: "s" }, { rank: 13, suit: "d" }, { rank: 10, suit: "h" }, { rank: 9, suit: "c" }, { rank: 2, suit: "s" }]);
    const none = readAddress("", known);
    expect(none.notes).toEqual([]);
    expect(none).toMatchObject({ mode: "live", tier: "rough", seed: null, preset: "night.first", cards: null, line: null, gag: null, captions: true, stats: false, view: "none" });
  });
  it("repairs a bad value to the nearest good one, with a note for each", () => {
    const a = readAddress("?mode=captur&tier=FILM&seed=-5&preset=hand.drw&cards=As,As,Zz&line=e2.2&gag=cigar&captions=maybe&stats=2&view=normal&w=3&h=abc", known);
    expect(a).toMatchObject({ mode: "capture", tier: "film", seed: 0, preset: "hand.draw", line: "E2.02", gag: null, captions: true, stats: false, view: "normals", width: 16, height: 720 });
    expect(a.cards).toEqual([{ rank: 14, suit: "s" }]);
    for (const name of ["mode", "tier", "seed", "preset", "cards", "line", "gag", "captions", "stats", "view", "w", "h"]) expect(a.notes.some((n) => n.includes(`${name}=`))).toBe(true);
    expect(readAddress("?seed=1e99", known).seed).toBe(4294967295);
    expect(readAddress("?seed=12.6", known).seed).toBe(13);
    expect(readAddress("?seed=", known).seed).toBe(1987);
    expect(readAddress("?tier=xyzzy", known).tier).toBe("rough");
    expect(readAddress("?preset=keys", known).preset).toBe("night.first");
  });
  it("answers probe and face with a note that they are stubs", () => {
    for (const mode of ["probe", "face"] as const) {
      const a = readAddress(`?mode=${mode}`, known);
      expect(a.mode).toBe(mode);
      expect(a.notes.join(" ")).toMatch(/stub/);
    }
  });
  it("finds the nearest name", () => {
    expect(nearestName("Preview", ["rough", "preview", "film"], "rough")).toBe("preview");
    expect(nearestName("flim", ["rough", "preview", "film"], "rough")).toBe("film");
    expect(nearestName("", ["rough", "preview", "film"], "rough")).toBe("rough");
  });
});
