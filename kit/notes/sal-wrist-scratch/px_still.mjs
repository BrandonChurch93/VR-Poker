// SCRATCH (the lead's B4029 (2), B4054): one still of night.first at one tick, the whole frame, on the tiers
// named, from the working tree as it stands. node /tmp/zz/px_still.mjs LABEL TICK [SEED] [WxH] [tiers]
import { writeFileSync } from "node:fs";
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const [label, tickText, seedText = "2", size = "1280x720", tiersText = "rough,film"] = process.argv.slice(2);
const tick = Number(tickText), seed = Number(seedText);
const [width, height] = size.split("x").map(Number);
for (const tier of tiersText.split(",")) {
  const t0 = Date.now();
  const { page, close } = await openPage({ width, height, tier, seed, query: { preset: "night.first" } });
  try {
    const made = await page.evaluate(async ({ seed, ticks, tick }) => {
      const t = await window.vrPoker.makeTake({ preset: "night.first", seed, autoplay: true, ticks });
      const take = JSON.parse(t.text);
      let sal = null;
      for (const [at, men] of take.slices.men) { if (at > tick) break; sal = men.Sal; }
      const loaded = await window.vrPoker.loadTake(t.text);
      return { sha256: t.sha256, ticks: t.ticks, bytes: t.bytes, action: sal && sal.action, since: sal && sal.actionSince, frames: loaded.frames };
    }, { seed, ticks: tick + 40, tick });
    const info = await page.evaluate(() => window.vrPoker.info());
    const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame: tick / 2 });
    const out = `/tmp/zz/px/${label}.${tier}.s${seed}.t${tick}.png`;
    writeFileSync(out, pngOf(dataUrl));
    console.log(`PXSTILL ${label} ${tier} seed ${seed} tick ${tick} (frame ${tick / 2}) ${width}x${height}: take ${made.sha256.slice(0, 12)} ${made.ticks} ticks ${made.bytes} bytes; Sal at the tick: "${made.action}" since ${made.since}; samples ${info.samples}; renderer ${info.renderer}; ${((Date.now() - t0) / 1000).toFixed(1)} s; ${out}`);
  } finally {
    await close();
  }
}
process.exit(0);
