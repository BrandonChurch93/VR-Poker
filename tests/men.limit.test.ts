// THE LIMIT ON THE MEN'S BUILT FILES (the lead's ruling B208, 3a; src/scenes/sal/puppet/limit.ts and the
// build of the puppet's system): a request that never answers gives the stand-in when the limit ends, with
// the reason kept, and what that drawer adds afterwards is not let into the scene. The timer is stepped by
// the test: nothing here waits by the wall's clock.
import { describe, expect, it, vi } from "vitest";
import { buildGameScene } from "../src/capture/gamescene";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, Stage, System, World } from "../src/core/world";
import { SAL } from "../src/scenes/sal/character";
import { lateWhy, limitOf, menDrawn, MEN_FILES_LIMIT_SECONDS, startLimit, useFilesTimer, within, type Timer } from "../src/scenes/sal/puppet/limit";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";

type Drawer = { draw(world: Readonly<World>, frame: FrameInfo): void };
/** A timer the test fires by hand. */
const handTimer = () => {
  const waiting: { ms: number; fire: () => void }[] = [];
  const timer: Timer = (ms, fire) => void waiting.push({ ms, fire });
  return { timer, waiting, fireAll: () => waiting.splice(0).forEach((w) => w.fire()) };
};
const stageOf = () => {
  const added: unknown[] = [];
  const root = { name: "the game", add: (...things: unknown[]) => (added.push(...things), root) };
  return { stage: { tier: "film", root, standIn: () => {} } as unknown as Stage, added };
};
const ctx = { config } as unknown as Ctx;
/** Lets every promise that can go on go on, without a clock. */
const settle = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

describe("the limit on the men's built files of one page (B208, 3a)", () => {
  it("the number is 30 seconds, named, with the ruling beside it", () => {
    expect(MEN_FILES_LIMIT_SECONDS).toBe(30);
    const t = handTimer();
    expect(startLimit(undefined, t.timer).seconds).toBe(30);
    expect(t.waiting.map((w) => w.ms)).toEqual([30000]);
  });

  it("the men's code holds no wall clock: the page's scene gives the timer, and with none given there is no limit", async () => {
    // none given (a build outside a page): the limit never ends, and a work is waited for as before
    useFilesTimer(null);
    const none = startLimit();
    expect(none.over).toBe(false);
    expect(await within(Promise.resolve(7), none)).toEqual({ value: 7 });
    // the page's scene gives the wall's timer before it builds the systems: here the test's clock stands in for the wall's
    vi.useFakeTimers();
    try {
      let limit: ReturnType<typeof limitOf> | null = null;
      const asks = { name: "made-up", slot: "men", init: () => {}, step: () => {}, build: (stage: Stage) => void (limit = limitOf(stage)) } as unknown as System;
      await buildGameScene([asks], ctx, "rough");
      expect(limit!.seconds).toBe(MEN_FILES_LIMIT_SECONDS);
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersByTime(MEN_FILES_LIMIT_SECONDS * 1000 - 1);
      expect(limit!.over).toBe(false);
      vi.advanceTimersByTime(1);
      expect(limit!.over).toBe(true);
    } finally {
      vi.useRealTimers();
      useFilesTimer(null);
    }
  });

  it("a request that never answers: the build waits, and when the limit ends the stand-in is drawn and the reason kept", async () => {
    const t = handTimer();
    const { stage, added } = stageOf();
    const standIn: Drawer = { draw: () => {} };
    const builds: unknown[][] = [];
    let late!: (d: Drawer) => void;
    let stageGiven: Stage | null = null;
    const system = makeManSystem(SAL, {
      drawer: (_ch, s) => ((stageGiven = s), new Promise<Drawer>((r) => (late = r))),
      filesTimer: t.timer,
      standIn: (...a) => (builds.push(a), standIn),
    });
    let done = false;
    const building = Promise.resolve(system.build!(stage, ctx)).then(() => (done = true));
    await settle();
    expect(done).toBe(false);
    expect(builds).toHaveLength(0);
    expect(t.waiting.map((w) => w.ms)).toEqual([MEN_FILES_LIMIT_SECONDS * 1000]);
    t.fireAll();
    await building;
    expect(done).toBe(true);
    expect(builds).toHaveLength(1);
    expect(builds[0]![0]).toBe(SAL);
    expect(builds[0]![1]).toBe(stage);
    expect(menDrawn("Sal")).toEqual({ drawn: "stand-in", why: lateWhy(30) });
    expect(menDrawn("Sal").why).toContain("30 seconds");
    // The late drawer comes after all: what it adds to the stage it was given is not let into the scene.
    stageGiven!.root.add({ name: "the late man" } as never);
    late({ draw: () => {} });
    await settle();
    expect(added).toEqual([]);
    expect(menDrawn("Sal").drawn).toBe("stand-in");
    console.log(`MEASURED a drawer that never answers: the build ended when the test fired the ${t.waiting.length === 0 ? MEN_FILES_LIMIT_SECONDS : "?"} second timer by hand (no wall time), the stand-in was built once, kept: "${menDrawn("Sal").why}"`);
  });

  it("a drawer that comes within the limit is the one that draws, and what it adds goes into the scene", async () => {
    const t = handTimer();
    const { stage, added } = stageOf();
    const man = { name: "the built man" };
    const given: Drawer = { draw: () => {} };
    let stood = 0;
    const system = makeManSystem(SAL, {
      drawer: async (_ch, s) => (s.root.add(man as never), given),
      filesTimer: t.timer,
      standIn: () => ((stood += 1), given),
    });
    await system.build!(stage, ctx);
    expect(added).toEqual([man]);
    expect(stood).toBe(0);
    expect(menDrawn("Sal")).toEqual({ drawn: "given", why: "" });
    // the limit ending later changes nothing
    t.fireAll();
    await settle();
    expect(menDrawn("Sal").drawn).toBe("given");
  });

  it("one limit for all the men's files of one page: a second man asked later on the same stage waits on the same timer", async () => {
    const t = handTimer();
    const { stage } = stageOf();
    const first = limitOf(stage, t.timer);
    expect(limitOf(stage, t.timer)).toBe(first);
    expect(t.waiting).toHaveLength(1);
    const never = new Promise<number>(() => {});
    const a = within(never, first);
    t.fireAll();
    expect(await a).toBe(null);
    // after the limit a work is not waited for at all
    expect(await within(never, first)).toBe(null);
    // another page (another stage) has a limit of its own
    expect(limitOf(stageOf().stage, t.timer)).not.toBe(first);
  });

  it("a man with no drawer is the stand-in as before, with no timer started", async () => {
    const t = handTimer();
    const { stage } = stageOf();
    const standIn: Drawer = { draw: () => {} };
    await makeManSystem(VINCE, { filesTimer: t.timer, standIn: () => standIn }).build!(stage, ctx);
    expect(t.waiting).toHaveLength(0);
    expect(menDrawn("Vince").drawn).toBe("stand-in");
  });
});
