// `setTier` AT THE REAL PAGE (the lead's ruling B208, 2a and 2b; kit/05: a drawn frame is a function of the
// tier): a page opened at one tier and moved to another by `setTier` says the same `info().assets`,
// `info().men` and scene's tier as a page opened at that other tier, and draws the same bytes of a still.
// In the workspace's headless browser (a desktop browser drawing in software, NOT a headset). The built
// men's files are not on this machine: the men drawn here are the stand-ins of both tiers.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage, pngOf } from "../tools/lib/page.mjs";

type Tier = "rough" | "film";
interface Said {
  tier: string;
  sceneTier: string | null;
  assets: string;
  men: Record<string, { drawn: string; why: string; set: string | null }> | null;
  samples: number;
  /** How many shapes the page holds on the card after the still (three.js's own count). */
  geometries: number;
  still: string;
}
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const other = (t: Tier): Tier => (t === "rough" ? "film" : "rough");

/** Opens the page at one tier, moves it by `setTier` through the tiers given, and reads what it says and draws. */
const run = async (openedAt: Tier, then: Tier[]): Promise<Said[]> => {
  // B800 (2): 320x180 keeps all 16 film samples, all 4 rough MSAA samples, and every still/assertion intact
  // while holding each symmetric half well under the 240 s bar (300 s limit each, 600 s sum).
  const opened = await openPage({ width: 320, height: 180, tier: openedAt, seed: 2, query: { mode: "capture", preset: "hand.ante" } });
  try {
    const said: Said[] = [];
    const read = async (): Promise<Said> => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const r = await opened.page.evaluate(async () => {
        const v = (window as any).vrPoker;
        await v.ready;
        const still: string = v.still("room.v1");
        const i = v.info();
        return { tier: i.tier, sceneTier: i.sceneTier, assets: i.assets, men: i.men, samples: i.samples, geometries: v.stats().geometries, still };
      });
      /* eslint-enable @typescript-eslint/no-explicit-any */
      return { ...r, still: sha(pngOf(r.still)) };
    };
    said.push(await read());
    for (const t of then) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await opened.page.evaluate((to: string) => (window as any).vrPoker.setTier(to), t);
      said.push(await read());
    }
    return said;
  } finally {
    await opened.close();
  }
};

describe("setTier at the page draws the scene of that tier (B208, 2a)", () => {
  // B779 (5): split the two symmetric directions (to film, to rough) into two tests in the same file
  // so each stays well under the 480 s bar (limit 600 s unchanged; no assertion lost or weakened).
  for (const x of ["film", "rough"] as Tier[]) {
    it(
      `after setTier(${x}) the page says and draws what a page opened at tier ${x} says and draws; going back gives the first bytes again`,
      async () => {
        const [openedAtX] = await run(x, []);
        const [before, after, back] = await run(other(x), [x, other(x)]);
        expect(openedAtX!.tier).toBe(x);
        expect(openedAtX!.sceneTier).toBe(x);
        expect(after!.sceneTier).toBe(x);
        expect(after!.tier).toBe(x);
        expect(after!.assets).toBe(openedAtX!.assets);
        expect(after!.men).toEqual(openedAtX!.men);
        expect(after!.samples).toBe(openedAtX!.samples);
        expect(after!.still).toBe(openedAtX!.still);
        // The other tier's scene is still the other tier's when the page goes back to it.
        expect(before!.sceneTier).toBe(other(x));
        expect(back!.sceneTier).toBe(other(x));
        expect(back!.still).toBe(before!.still);
        expect(back!.men).toEqual(before!.men);
        // The scene that is no longer drawn is given back: the page holds no more shapes than a page opened at that tier.
        expect(after!.geometries).toBeLessThanOrEqual(openedAtX!.geometries);
        expect(back!.geometries).toBeLessThanOrEqual(before!.geometries);
        console.log(
          `MEASURED setTier(${x}) on a page opened at ${other(x)} (hand.ante, seed 2, 320 by 180, view room.v1, software drawing): still sha256 ${after!.still.slice(0, 16)} = the page opened at ${x} (${openedAtX!.still.slice(0, 16)}); before setTier ${before!.still.slice(0, 16)} (${before!.still === after!.still ? "the same bytes as after" : "other bytes than after"}); back at ${other(x)} ${back!.still.slice(0, 16)}; info().assets ${after!.assets}, info().men ${JSON.stringify(after!.men)}; shapes held on the card: opened at ${x} ${openedAtX!.geometries}, opened at ${other(x)} ${before!.geometries}, after setTier(${x}) ${after!.geometries}, back ${back!.geometries}`,
        );
      },
      300_000,
    );
  }
});
