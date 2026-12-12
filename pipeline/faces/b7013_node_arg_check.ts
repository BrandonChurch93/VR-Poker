import { startNight } from "../../src/capture/worldtake";
import type { World } from "../../src/core/world";

const TICKS = 18000;
const t0 = Date.now();
const played = startNight({
  preset: "night.first",
  seed: 2,
  mode: "capture",
  autoplay: true,
  captions: false,
});
played.set.shop.takeEndsAt(played.startTick + TICKS - 1);

const laughWindows: Array<{ since: number; until: number; dur: number; cut: boolean; openAtEnd?: boolean }> = [];
let activeSince: number | null = null;

for (let t = 0; t <= TICKS; t++) {
  const w = played.engine.world as World;
  const sal = w.men.Sal;
  if (sal.action === "laugh") {
    if (activeSince !== sal.actionSince) {
      if (activeSince !== null) {
        laughWindows.push({ since: activeSince, until: w.tick, dur: w.tick - activeSince, cut: true });
      }
      activeSince = sal.actionSince;
    }
  } else if (activeSince !== null) {
    const wasCut = Boolean(sal.cut && sal.cutOf?.action === "laugh");
    laughWindows.push({ since: activeSince, until: w.tick, dur: w.tick - activeSince, cut: wasCut });
    activeSince = null;
  }
  if (t < TICKS) played.engine.step(1);
}
if (activeSince !== null) {
  laughWindows.push({ since: activeSince, until: TICKS, dur: TICKS - activeSince, cut: false, openAtEnd: true });
}

const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
console.log(
  JSON.stringify(
    {
      preset: played.preset,
      seed: played.seed,
      autoplay: played.autoplay,
      captionsOn: (played.engine.world as World).ui.captionsOn,
      startTick: played.startTick,
      ticks: TICKS,
      takeEndsAt: played.startTick + TICKS - 1,
      elapsed_s,
      firstLaugh: laughWindows[0] ?? null,
      laughWindows,
    },
    null,
    2,
  ),
);
