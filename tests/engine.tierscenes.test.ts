// THE GAME'S SCENE IS THE SCENE OF THE TIER IN USE (the lead's ruling B208, 2a; src/capture/tierscenes.ts),
// with made-up scenes: after a tier is asked for, the scene in use is one built at that tier, as on a page
// opened at it. The real page's side is tests/page.settier.test.ts.
import { describe, expect, it } from "vitest";
import type { Tier } from "../src/core/config";
import { tierScenes } from "../src/capture/tierscenes";

const madeUp = (tier: Tier) => ({ builtAt: tier, men: tier === "rough" ? "the rough pair" : "the film pair" });

describe("the game's scene by tier (B208, 2a)", () => {
  it("the scene in use after a tier is asked for is built at that tier; the same tier again builds nothing; the old scene is dropped", async () => {
    const dropped: string[] = [];
    const firsts: boolean[] = [];
    const scenes = tierScenes(
      async (tier: Tier, first: boolean) => (firsts.push(first), madeUp(tier)),
      (old) => void dropped.push(old.builtAt),
    );
    expect(scenes.current()).toBe(null);
    const rough = await scenes.use("rough");
    expect(scenes.current()).toBe(rough);
    expect(await scenes.use("rough")).toBe(rough);
    expect(scenes.builds()).toEqual(["rough"]);
    await scenes.use("film");
    expect(scenes.currentTier()).toBe("film");
    // the same as where film was asked for first (a page opened at film)
    const opened = tierScenes(async (tier: Tier) => madeUp(tier));
    await opened.use("film");
    expect(scenes.current()).toEqual(opened.current());
    expect(dropped).toEqual(["rough"]);
    // back to rough: built again (the systems keep the drawer of their last build), and not the scene of before
    const again = await scenes.use("rough");
    expect(again).toEqual(rough);
    expect(again).not.toBe(rough);
    expect(scenes.builds()).toEqual(["rough", "film", "rough"]);
    expect(firsts).toEqual([true, false, false]);
    expect(dropped).toEqual(["rough", "film"]);
  });

  it("builds never overlap, and a tier that is no longer the one asked for last is not built", async () => {
    const going: Tier[] = [];
    let most = 0;
    const ready: (() => void)[] = [];
    const scenes = tierScenes(async (tier: Tier) => {
      going.push(tier);
      most = Math.max(most, going.length);
      await new Promise<void>((r) => ready.push(r));
      going.splice(going.indexOf(tier), 1);
      return madeUp(tier);
    });
    const settle = async () => {
      for (let i = 0; i < 20; i++) await Promise.resolve();
    };
    const a = scenes.use("rough");
    const b = scenes.use("film");
    const c = scenes.use("preview");
    await settle();
    expect(going).toEqual(["rough"]);
    ready.shift()!();
    await a;
    await settle();
    // film was asked for and then preview: film is not built, preview is
    expect(going).toEqual(["preview"]);
    ready.shift()!();
    await Promise.all([b, c]);
    expect(most).toBe(1);
    expect(scenes.builds()).toEqual(["rough", "preview"]);
    expect(scenes.currentTier()).toBe("preview");
    expect(await b).toEqual(madeUp("rough"));
  });

  it("a build that fails does not stop the next one", async () => {
    let fail = true;
    const scenes = tierScenes(async (tier: Tier) => {
      if (fail) throw new Error("made-up failure");
      return madeUp(tier);
    });
    await expect(scenes.use("film")).rejects.toThrow("made-up failure");
    fail = false;
    expect(await scenes.use("film")).toEqual(madeUp("film"));
  });
});
