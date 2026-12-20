import { expect, it } from "vitest";
import { nightKeeper } from "../../src/capture/remember";
import { config } from "../../src/core/config";
import { STORAGE_KEY, type Store } from "../../src/core/storage";
import { emptyWorld } from "../../src/core/world";
import { writeMemory, type TalkMemory } from "../../src/talk";

it("a failed write carries both tabs' finishes into the same page's next successful night", () => {
  const seven = { nightsPlayed: 7, lastNightBust: false, heard: ["D1.m01"] };
  let saved = writeMemory(seven);
  const attempts: string[] = [];
  function tab() {
    const store: Store = {
      getItem: key => key === STORAGE_KEY ? saved : null,
      setItem(key, value) {
        if (key !== STORAGE_KEY) throw new Error(key);
        attempts.push(value);
        if (attempts.length === 2) throw new Error("quota exceeded once");
        saved = value;
      },
    };
    return nightKeeper("live", () => store);
  }
  function finish(before: TalkMemory, bust: boolean, story?: string) {
    const w = emptyWorld(config, 1987, "live");
    w.game.over = true;
    w.talk.memory = {
      nightsPlayed: before.nightsPlayed + 1,
      lastNightBust: bust,
      heard: story ? [...before.heard, story] : [...before.heard],
    };
    return w;
  }

  const a = tab(), b = tab();
  const one = finish(a.start(), false, "E4.m01");
  const two = finish(b.start(), true, "D1.m02");
  const eight = writeMemory(one.talk.memory);
  const nine = { nightsPlayed: 9, lastNightBust: true, heard: ["D1.m01", "D1.m02", "E4.m01"] };
  expect(a.keep(one)).toBe(true);
  expect(a.kept()).toBe("storage");
  expect(b.keep(two, "pagehide")).toBe(true);
  expect(b.kept()).toBe("page");
  expect(b.keep(two, "pagehide")).toBe(false);
  expect(b.keep(two)).toBe(false);
  expect(two.talk.memory).toEqual({ nightsPlayed: 8, lastNightBust: true, heard: ["D1.m01", "D1.m02"] });
  expect(tab().start()).toEqual(one.talk.memory);

  const restart = b.start();
  expect(attempts).toEqual([eight, writeMemory(nine)]);
  expect(saved).toBe(eight);
  expect(restart).toEqual(nine);
  const ten = { ...nine, nightsPlayed: 10, lastNightBust: false };
  expect(b.keep(finish(restart, false))).toBe(true);
  expect(b.kept()).toBe("storage");
  expect(attempts).toEqual([eight, writeMemory(nine), writeMemory(ten)]);
  expect(b.start()).toEqual(ten);
  expect(tab().start()).toEqual(ten);
});
