import { expect, it } from "vitest";
import { nightKeeper } from "../../src/capture/remember";
import { config } from "../../src/core/config";
import { STORAGE_KEY, type Store } from "../../src/core/storage";
import { emptyWorld } from "../../src/core/world";
import { writeMemory, type TalkMemory } from "../../src/talk";

function origin(refusals: number) {
  let text: string | null = writeMemory({ nightsPlayed: 7, lastNightBust: false, heard: [] });
  const attempts: string[] = [];
  function tab(refuse = 0) {
    const store: Store = {
      getItem: key => key === STORAGE_KEY ? text : null,
      setItem(key, value) {
        if (key !== STORAGE_KEY) throw new Error(key);
        attempts.push(value);
        if (refuse-- > 0) throw new Error("write refused");
        text = value;
      },
    };
    return nightKeeper("live", () => store);
  }
  return { a: tab(), b: tab(refusals), attempts, read: () => tab().start(), replace: (value: string | null) => { text = value; } };
}

function finish(before: TalkMemory, id: string, bust = false) {
  const w = emptyWorld(config, 1987, "live");
  w.game.over = true;
  w.talk.memory = { nightsPlayed: before.nightsPlayed + 1, lastNightBust: bust, heard: [...before.heard, id].sort() };
  return w;
}

it.each([1, 2])("counts both tabs while B carries its own finishes through %i refusal(s)", refusals => {
  const { a, b, read, attempts } = origin(refusals);
  const first = finish(a.start(), "E4.m01"), stale = finish(b.start(), "D1.m02", true);
  expect(a.keep(first)).toBe(true);
  expect(b.keep(stale)).toBe(true);
  const nine = { nightsPlayed: 9, lastNightBust: true, heard: ["D1.m02", "E4.m01"] };
  const again = b.start();
  expect(again).toEqual(nine);
  const other = finish(a.start(), "D1.m01");
  expect(a.keep(other)).toBe(true);
  const local = finish(again, "E4.m02");
  expect(b.keep(local, "pagehide")).toBe(true);
  expect(b.keep(local)).toBe(false);
  expect(local.talk.memory).toEqual({ nightsPlayed: 10, lastNightBust: false, heard: ["D1.m02", "E4.m01", "E4.m02"] });
  const eleven = { nightsPlayed: 11, lastNightBust: false, heard: ["D1.m01", "D1.m02", "E4.m01", "E4.m02"] };
  expect(attempts).toEqual([first.talk.memory, nine, other.talk.memory, eleven].map(writeMemory));
  expect(b.kept()).toBe(refusals === 1 ? "storage" : "page");
  expect(read()).toEqual(refusals === 1 ? eleven : other.talk.memory);

  // After either outcome, overlap again. A successful save must clear
  // the backlog; a second refusal must retain both pending finishes.
  const next = b.start();
  expect(next).toEqual(eleven);
  const third = finish(a.start(), "E4.m03");
  expect(a.keep(third)).toBe(true);
  expect(b.keep(finish(next, "D1.m03", true))).toBe(true);
  const final = { nightsPlayed: 13, lastNightBust: true, heard: ["D1.m01", "D1.m02", "D1.m03", "E4.m01", "E4.m02", "E4.m03"] };
  expect(b.kept()).toBe("storage");
  expect(read()).toEqual(final);
  expect(attempts.slice(4)).toEqual([writeMemory(third.talk.memory), writeMemory(final)]);
});

it.each([null, "{broken"])("does not infer extra visits from invalidated storage (%s)", replacement => {
  const { a, b, read, replace, attempts } = origin(1);
  const first = finish(a.start(), "E4.m01"), stale = finish(b.start(), "D1.m02");
  a.keep(first);
  b.keep(stale);
  replace(replacement);
  expect(read()).toEqual({ nightsPlayed: 0, lastNightBust: false, heard: [] });
  const next = finish(b.start(), "D1.m03", true);
  expect(next.talk.memory.nightsPlayed).toBe(10);
  expect(b.keep(next)).toBe(true);
  expect(read()).toEqual(next.talk.memory);
  expect(attempts).toHaveLength(3);
});
