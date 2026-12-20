import { beforeAll, expect, it } from "vitest";
import { nightKeeper } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { STORAGE_KEY, type Store } from "../src/core/storage";
import { emptyWorld, stillInputs } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { writeMemory, type TalkMemory } from "../src/talk";

beforeAll(async () => { await readTheList(); });

// Each tab has its own handle to the same origin's one key. No notification
// has to arrive before a background page saves its settled result.
function origin(initial?: TalkMemory) {
  let text = initial ? writeMemory(initial) : null;
  const writes: string[] = [];
  const tab = () => {
    const storage: Store = {
      getItem: key => key === STORAGE_KEY ? text : null,
      setItem(key, value) {
        if (key !== STORAGE_KEY) throw new Error(key);
        writes.push(value);
        text = value;
      },
    };
    return nightKeeper("live", () => storage);
  };
  return { tab, writes };
}

it("two live tabs start on night one: A finishes twice before B leaves during its farewell", () => {
  const { tab, writes } = origin();
  const a = tab(), b = tab();
  function sit(keeper: typeof a) {
    const night = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, memory: keeper.start() });
    night.setSource({ name: "mouse", at: tick => ({
      ...stillInputs(tick, config), presses: tick === 300 ? ["watch.leave"] : [],
    }) });
    return night.engine;
  }
  function leave(keeper: typeof a, engine: ReturnType<typeof sit>, hide = false) {
    const w = engine.world;
    let saved = 0;
    while (!w.game.over && w.tick < 3000) {
      engine.step(1);
      if (keeper.keep(w)) saved++;
      if (hide && w.game.view?.nightOver && !w.game.over) {
        if (keeper.keep(w, "pagehide")) saved++;
        expect(keeper.kept()).toBe("storage");
      }
    }
    expect(w.game.over).toBe(true);
    expect(saved).toBe(1);
    expect(keeper.keep(w, "pagehide")).toBe(false);
  }
  const first = sit(a), stale = sit(b);
  expect([first, stale].map(e => e.world.talk.memory.nightsPlayed)).toEqual([0, 0]);
  leave(a, first);
  leave(a, sit(a));
  leave(b, stale, true);
  expect(stale.world.talk.memory.nightsPlayed).toBe(1); // no rewrite of the played night
  expect(writes.map(s => JSON.parse(s).nightsPlayed)).toEqual([1, 2, 3]);
  expect(tab().start().nightsPlayed).toBe(3);
});

it("each completion adds one, keeps both tabs' stories and takes bust only from the last finish", () => {
  const { tab, writes } = origin({ nightsPlayed: 7, lastNightBust: false, heard: ["D1.m01"] });
  const a = tab(), b = tab();
  // Isolate the keeper's input boundary for two different settled stories.
  function settled(keeper: typeof a, id: string, bust: boolean) {
    const before = keeper.start(), w = emptyWorld(config, 1987, "live");
    w.game.over = true;
    w.talk.memory = { nightsPlayed: before.nightsPlayed + 1, lastNightBust: bust, heard: [...before.heard, id] };
    return w;
  }
  const one = settled(a, "E4.m01", false), two = settled(b, "D1.m02", true);
  expect(a.keep(one)).toBe(true);
  expect(b.keep(two)).toBe(true);
  expect(b.keep(two)).toBe(false);
  const expected = { nightsPlayed: 9, lastNightBust: true, heard: ["D1.m01", "D1.m02", "E4.m01"] };
  expect(writes).toEqual([writeMemory(one.talk.memory), writeMemory(expected)]);
  expect(two.talk.memory.heard).toEqual(["D1.m01", "D1.m02"]);
  expect(a.start()).toEqual(expected);
  expect(b.start()).toEqual(expected);
  expect(tab().start()).toEqual(expected);
});
