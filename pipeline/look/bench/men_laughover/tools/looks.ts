import { join as pjoin } from "node:path";
const tree = process.argv[2]!;
const seed = Number(process.argv[3]);
const imp = (p: string) => import(pjoin(tree, p));
const main = async () => {
  const { startNight } = await imp("src/capture/worldtake.ts");
  const { readTheList } = await imp("src/sound/testing/listread.ts");
  await readTheList();
  const n = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const was: Record<string, string> = {};
  for (let t = 0; t < 5400; t++) {
    n.engine.step(1);
    for (const m of ["Sal", "Vince", "Donnie"]) {
      const s: any = world.men[m];
      const key = `${s.lookAt}@${s.lookSince}|${s.action}.${s.variant}@${s.actionSince}|${s.lineId}@${s.lineSince}`;
      if (was[m] !== key) console.log(`${world.tick} ${m} look ${s.lookAt} since ${s.lookSince} until ${s.lookUntil}; ${s.action}.${s.variant} since ${s.actionSince}; line ${s.lineId} ${s.lineSince}`);
      was[m] = key;
    }
  }
};
void main();
