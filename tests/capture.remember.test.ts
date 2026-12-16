// B8396, B8399, B8405: the night's end kept once and "Sit down" pressed again (src/capture/remember.ts).
// The night is the game's own (startNight, live, played by hands); the leaving is the watch's press; every
// bar counts ticks. The storage is the test's own: one that works, one that throws, none at all.
import { describe, expect, it } from "vitest";
import { nightKeeper, readyForLobby, startsAgain } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { STORAGE_KEY, type Store } from "../src/core/storage";
import { stillInputs, type InputSource, type World } from "../src/core/world";

const SEED = 1987;
const LEAVE_AT = 300;
const MOST = 3000;

interface Counted extends Store {
  sets(): number;
  gets(): number;
  text(): string | null;
}
const working = (): Counted => {
  const kept = new Map<string, string>();
  let sets = 0;
  let gets = 0;
  return { getItem: (k) => (gets++, kept.get(k) ?? null), setItem: (k, v) => (sets++, void kept.set(k, v)), sets: () => sets, gets: () => gets, text: () => kept.get(STORAGE_KEY) ?? null };
};
const refusing = (): Counted => {
  let sets = 0;
  let gets = 0;
  return {
    getItem: () => {
      gets++;
      throw new Error("storage is refused");
    },
    setItem: () => {
      sets++;
      throw new Error("storage is refused");
    },
    sets: () => sets,
    gets: () => gets,
    text: () => null,
  };
};

interface Played {
  startedWith: number;
  /** Ids of the lines started before the leaving, and after it. */
  before: string[];
  farewell: string[];
  leftAt: number;
  overAt: number;
  /** The ticks on which keep() said it kept the night, asked after every tick. */
  keptAt: number[];
  /** Asked on each tick from the leaving until the night was over: did "Sit down" start a fresh night there. */
  againBeforeOver: boolean[];
  world: World;
}
/** One night from sitting down: the watch's leave is pressed at `leaveAt` (never, when null), stepped a tick at a time to the night's end or `most` ticks. */
const play = (keeper: ReturnType<typeof nightKeeper>, o: { leaveAt?: number | null; most?: number; mode?: "live" | "capture" } = {}): Played => {
  const memory = keeper.start();
  const night = startNight({ preset: "night.first", seed: SEED, mode: o.mode ?? "live", memory, byHands: true });
  const owed: string[] = [];
  const source: InputSource = {
    name: "mouse",
    at: (tick) => {
      const still = stillInputs(tick, config);
      return owed.length ? { ...still, presses: [...still.presses, ...owed.splice(0)] } : still;
    },
  };
  night.setSource(source);
  const world = night.engine.world;
  const leaveAt = o.leaveAt === undefined ? LEAVE_AT : o.leaveAt;
  const out: Played = { startedWith: memory.nightsPlayed, before: [], farewell: [], leftAt: -1, overAt: -1, keptAt: [], againBeforeOver: [], world };
  for (let i = 0; i < (o.most ?? MOST) && out.overAt < 0; i++) {
    if (world.tick === leaveAt) owed.push("watch.leave");
    night.engine.step(1);
    for (const l of world.talk.speaking) if (l.what === "line" && l.startTick === world.tick - 1) (out.leftAt < 0 ? out.before : out.farewell).push(l.lineId);
    if (out.leftAt < 0 && world.game.view?.nightOver) out.leftAt = world.tick;
    if (keeper.keep(world)) out.keptAt.push(world.tick);
    if (world.game.over) out.overAt = world.tick;
    else if (out.leftAt >= 0) out.againBeforeOver.push(startsAgain(world));
  }
  return out;
};

describe("the night's end is kept once, and the next Sit down is the next night (B8396, B8399, B8405)", () => {
  it("a live night fades to dark after saving; a stopped tool clock needs no extra tick", () => {
    const store = working();
    const keeper = nightKeeper("live", () => store);
    const night = startNight({ preset: "night.first", seed: SEED, mode: "live", memory: keeper.start(), byHands: true });
    night.setSource({ name: "mouse", at: tick => ({
      ...stillInputs(tick, config), presses: tick === LEAVE_AT ? ["watch.leave"] : [],
    }) });
    const w = night.engine.world;
    let fading = 0, last = 1;
    for (let t = 0; t < MOST; ++t) {
      night.engine.step(1);
      keeper.keep(w);
      if (!w.game.over) {
        if (w.game.view?.nightOver) expect(readyForLobby(w, false) || readyForLobby(w, true)).toBe(false);
        continue;
      }
      expect(store.sets()).toBe(1);
      expect(readyForLobby(w, true)).toBe(true);
      expect(w.room.lamp.on).toBe(false);
      expect(w.room.lamp.level).toBeLessThan(last);
      last = w.room.lamp.level;
      if (readyForLobby(w, false)) break;
      ++fading;
    }
    expect(fading).toBeGreaterThan(1);
    expect(last).toBe(0);
    expect(readyForLobby(w, false)).toBe(true);
    expect(store.sets()).toBe(1);
  });

  it("a night left by the watch, stepped: the farewell is said before the night is over, and it is kept on that tick alone", () => {
    const store = working();
    const keeper = nightKeeper("live", () => store);
    const n = play(keeper);
    console.log(`MEASURED seed ${SEED}: leave pressed at tick ${LEAVE_AT}, nightOver at ${n.leftAt}, game.over at ${n.overAt} (${n.overAt - n.leftAt} ticks later), farewell ${n.farewell.join(" ")}, kept at ${n.keptAt.join(" ")}`);
    expect(n.leftAt).toBe(LEAVE_AT + 1);
    expect(n.overAt).toBeGreaterThan(n.leftAt);
    // The farewell is not cut: lines start between the leaving and the night's end, and none of them is still sounding at it.
    expect(n.farewell.length).toBeGreaterThan(0);
    expect(n.world.talk.speaking.filter((l) => l.what === "line" && l.endTick >= n.world.tick)).toEqual([]);
    // Not kept, and not a fresh night's start, on any tick of the farewell; kept on the tick the night is over.
    expect(n.againBeforeOver.length).toBe(n.overAt - n.leftAt);
    expect(n.againBeforeOver.every((again) => !again)).toBe(true);
    expect(n.keptAt).toEqual([n.overAt]);
    expect(startsAgain(n.world)).toBe(true);
    // Asked again (the frame after, the standing up): nothing more is written.
    expect(keeper.keep(n.world)).toBe(false);
    expect(keeper.keep(n.world)).toBe(false);
    expect(store.sets()).toBe(1);
    expect(keeper.kept()).toBe("storage");
    expect(JSON.parse(store.text() ?? "null")).toMatchObject({ version: 1, nightsPlayed: 1, lastNightBust: false });
  });

  it("a reload during the farewell keeps the settled night once, without ending or restarting it", () => {
    const store = working();
    const keeper = nightKeeper("live", () => store);
    const n = play(keeper, { most: LEAVE_AT + 2 });
    expect(n.world.game.view?.nightOver).toBe(true);
    expect(n.world.game.over).toBe(false);
    expect(keeper.keep(n.world)).toBe(false);
    expect(store.sets()).toBe(0);
    expect(keeper.keep(n.world, "pagehide")).toBe(true);
    expect(keeper.keep(n.world, "pagehide")).toBe(false);
    expect(startsAgain(n.world)).toBe(false);
    expect(store.sets()).toBe(1);
    const reload = nightKeeper("live", () => store);
    expect(reload.start()).toEqual(n.world.talk.memory);
    expect(n.world.talk.memory.nightsPlayed).toBe(1);
  });

  it("a night in progress is never started again and nothing is kept: sat 200 ticks, the session lost, sat again", () => {
    const store = working();
    const keeper = nightKeeper("live", () => store);
    const n = play(keeper, { leaveAt: null, most: 200 });
    expect(n.world.tick).toBe(200);
    expect(n.world.game.started).toBe(true);
    expect(n.world.game.over).toBe(false);
    // Standing up asks the keeper (api.stand): no night is over, so nothing is kept and "Sit down" goes on with this night.
    expect(keeper.keep(n.world)).toBe(false);
    expect(keeper.keep(n.world, "pagehide")).toBe(false);
    expect(startsAgain(n.world)).toBe(false);
    expect(startsAgain(null)).toBe(false);
    expect(store.sets()).toBe(0);
    expect(keeper.kept()).toBe(null);
  });

  it("three nights in a row in one page: each starts from the one before and is written once", () => {
    const store = working();
    const keeper = nightKeeper("live", () => store);
    const nights = [play(keeper), play(keeper), play(keeper)];
    expect(nights.map((n) => n.startedWith)).toEqual([0, 1, 2]);
    expect(nights.map((n) => n.keptAt.length)).toEqual([1, 1, 1]);
    expect(nights.map((n) => n.world.talk.memory.nightsPlayed)).toEqual([1, 2, 3]);
    expect(store.sets()).toBe(3);
    expect(JSON.parse(store.text() ?? "null")).toMatchObject({ nightsPlayed: 3 });
    // The second night is not the first played over: its first line is another.
    expect(nights[1].before[0]).not.toBe(nights[0].before[0]);
  });

  const refusals: [string, () => Counted | null][] = [
    ["a storage that throws on every read and write", refusing],
    ["no storage at all", () => null],
  ];
  it.each(refusals)("%s: no throw, the page keeps the count itself, and the next Sit down is night 2", (_name, make) => {
    const store: Counted | null = make();
    const keeper = nightKeeper("live", () => store);
    const first = play(keeper);
    expect(first.startedWith).toBe(0);
    expect(first.keptAt).toEqual([first.overAt]);
    expect(keeper.kept()).toBe("page");
    const second = play(keeper);
    expect(second.startedWith).toBe(1);
    expect(second.keptAt).toEqual([second.overAt]);
    expect(second.world.talk.memory.nightsPlayed).toBe(2);
    // One write tried a night, never a second for the same night.
    if (store) expect(store.sets()).toBe(2);
    // A page loaded anew has no such count where the storage refuses: a first night again, as before this change.
    expect(nightKeeper("live", () => store).start().nightsPlayed).toBe(0);
  });

  it("the same seed again: night 2 in the same page is tick for tick the night 2 of a page loaded anew on what was stored", () => {
    const store = working();
    const samePage = nightKeeper("live", () => store);
    play(samePage);
    const again = play(samePage, { most: 900, leaveAt: null });
    // Loaded anew: its own keeper, the storage as the first night left it (the second above was not ended, so not written).
    expect(JSON.parse(store.text() ?? "null")).toMatchObject({ nightsPlayed: 1 });
    const reloaded = play(nightKeeper("live", () => store), { most: 900, leaveAt: null });
    // And where the storage refused, from what the page kept itself.
    const none = nightKeeper("live", () => null);
    play(none);
    const carried = play(none, { most: 900, leaveAt: null });
    const told = (n: Played) => JSON.stringify({ tick: n.world.tick, seed: n.world.seed, lines: n.before, view: n.world.game.view, memory: n.world.talk.memory, events: n.world.sound.events.length });
    expect(again.world.tick).toBe(900);
    expect(again.before.length).toBeGreaterThan(0);
    expect(told(again)).toBe(told(reloaded));
    expect(told(carried)).toBe(told(reloaded));
  });

  it("capture: the storage is neither read nor written", () => {
    const store = working();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 1, nightsPlayed: 7, lastNightBust: true, heard: [] }));
    const keeper = nightKeeper("capture", () => store);
    expect(keeper.start().nightsPlayed).toBe(0);
    const n = play(keeper, { mode: "capture" });
    expect(n.keptAt).toEqual([n.overAt]);
    expect(store.gets()).toBe(0);
    expect(store.sets()).toBe(1);
    expect(keeper.kept()).toBe(null);
    expect(JSON.parse(store.text() ?? "null")).toMatchObject({ nightsPlayed: 7 });
  });
});
