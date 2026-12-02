// THE GAME'S SCENE IS THE SCENE OF THE TIER IN USE (the lead's ruling B208, 2a). kit/05: a drawn frame is a
// function of the tier, and `setTier` is of the frame interface. What a system builds reads the tier (the
// look's materials; which pair of a built man's files), so a scene built at one tier is not the scene of
// another: when the tier asked for is not the tier the scene was built at, the scene is BUILT AGAIN.
// Why built again and not one scene kept for each tier: the room's and the table's systems keep the drawer of
// their LAST build for the whole page (src/scenes/room/index.ts `drawing`, src/scenes/table/index.ts
// `drawer`), and so does the built Sal's `builtState()`. MEASURED with a scene kept for each tier (headless
// desktop browser, software drawing, hand.ante, seed 2, 640 by 360, room.v1): film, then rough, then film
// again drew other bytes (sha256 99f25944…) than film drew at first (b5076287…).
// Builds never overlap: one ends before the next starts. No three.js here: the builder is given.
import type { Tier } from "../core/config";

export interface TierScenes<S> {
  /** The scene of this tier: the one in use if it was built at this tier, else built now. A tier that is no longer the one asked for last is not built. */
  use(tier: Tier): Promise<S>;
  /** The scene in use, or null before the first is ready. */
  current(): S | null;
  /** The tier the scene in use was built at. */
  currentTier(): Tier | null;
  /** The tier of every build so far, in order. */
  builds(): Tier[];
}

export const tierScenes = <S>(build: (tier: Tier, first: boolean) => Promise<S>, drop: (old: S) => void = () => {}): TierScenes<S> => {
  const built: Tier[] = [];
  let wanted: Tier | null = null;
  let now: { tier: Tier; scene: S } | null = null;
  let last: Promise<unknown> = Promise.resolve();
  return {
    use(tier) {
      wanted = tier;
      const mine = last.then(async () => {
        if (now && (now.tier === tier || wanted !== tier)) return now.scene;
        built.push(tier);
        const scene = await build(tier, built.length === 1);
        const old = now;
        now = { tier, scene };
        if (old) drop(old.scene);
        return scene;
      });
      last = mine.catch(() => undefined);
      return mine;
    },
    current: () => now?.scene ?? null,
    currentTier: () => now?.tier ?? null,
    builds: () => [...built],
  };
};
