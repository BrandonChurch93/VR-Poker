// WHICH PERFORMANCES OF THE THREE MEN'S BODY FILES THE GAME DRAWS IN A WHOLE NIGHT (the lead's B8028 rule i and
// B8030, Dec 15, 2026: a part is built where the real thing is what loads in the game). A reading, no bar.
//   npx tsx src/scenes/men/drawnnight.tool.ts --seed 1987 [--preset night.first] [--most 400000] > out/work/men/drawn.1987.txt
//   npx tsx src/scenes/men/drawnnight.tool.ts --merge a.txt,b.txt --commit <hash> --at "Dec 15, 2026, 2:40 AM MT"
// The first form plays the night on the page's own clock (the list read, B810), the three built men seated, rough
// files, and counts for every tick the name of the performance each man's own `drawAt` says it drew. The second
// reads what the first printed and writes src/scenes/men/drawnnight.rows.json, which partsrows.tool.ts reads.
// No wall clock is read: the time of the reading is given on the command line, as read from the clock.
import { readFileSync, writeFileSync } from "node:fs";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { seatThree } from "./nightwrists.tool";
import { checkStart, MEN, mergeNights } from "./nightproof.tool";

const ROWS = "src/scenes/men/drawnnight.rows.json";
const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

const play = async (): Promise<void> => {
  await readTheList();
  const seed = Number(arg("seed") ?? 1987);
  const most = Number(arg("most") ?? 400000);
  const preset = arg("preset") ?? "night.first";
  checkStart(preset, seed, most);
  const seated = await seatThree("rough");
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const drawn = new Map<string, number>();
  const actions = new Map<string, number>();
  let n = 0;
  for (; n < most && !world.game.over; n++) {
    night.engine.step(1);
    for (const man of MEN) {
      const shown = (seated.men[man] as unknown as { drawAt(w: World, t: number): { drawn?: { name?: string | null }; now?: { name?: string | null } } }).drawAt(world, world.tick);
      const name = shown.drawn?.name ?? shown.now?.name ?? "(none)";
      drawn.set(`${man}\t${name}`, (drawn.get(`${man}\t${name}`) ?? 0) + 1);
      const action = `${man}\t${world.men[man]!.action}`;
      actions.set(action, (actions.get(action) ?? 0) + 1);
    }
  }
  console.log(`NIGHT\t${preset}\t${seed}\t${n}\t${world.game.over}`);
  for (const [k, ticks] of [...drawn].sort()) console.log(`DRAWN\t${k}\t${ticks}`);
  for (const [k, ticks] of [...actions].sort()) console.log(`ACTION\t${k}\t${ticks}`);
  seated.leave();
};

const merge = (files: string[]): void => {
  const out = mergeNights(files.map(file => ({ file, text: readFileSync(file, "utf8") })), arg("commit") ?? "", arg("at") ?? "");
  writeFileSync(ROWS, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`${ROWS}: ${out.nights.length} nights, ${Object.values(out.drawn).reduce((n, of) => n + Object.keys(of).length, 0)} performances drawn`);
};

const files = arg("merge");
if (process.argv.includes("--merge")) merge(files ? files.split(",") : []);
else void play();
