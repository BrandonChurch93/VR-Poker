// Scratch print (B4556 (3)): which piece of the struck flare ends on the level row 94 px under its bright end.
// gag.use.flare.strike, tick 950 (frame 475), eyes, 1360x765; each piece taken out in turn by a throwaway line
// (globalThis.__flareSkip, a prefix of the piece's name; src/shop/pieces3d.ts put and src/shop/flare3d.ts putGlare).
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const tier = process.argv[2] ?? "film";
const SKIPS = ["", "shop.flare.glare", "shop.flare.glow", "shop.flare.pool", "shop.flare.core", "shop.flare.spark", "shop.flare.puff", "shop.flare.haze", "shop.flare"];
for (const skip of SKIPS) {
  const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
  const out = await page.evaluate(async ({ skip }) => {
    globalThis.__flareSkip = skip;
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
    await v.loadTake(t.text);
    const url = await v.still("eyes", 475);
    return { url, calls: v.stats().calls };
  }, { skip });
  const tag = skip === "" ? "all-in" : skip === "shop.flare" ? "none-in" : "no-" + skip.split(".").pop();
  writeFileSync(`/dev/shm/edge/${tier}.${tag}.png`, pngOf(out.url));
  console.log(tier, tag, "draws", out.calls);
  await close();
}
