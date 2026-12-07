// Scratch: the ways in whose even step is over 60 mm: npx tsx soon.ts <tree> [tier] [seeds]
import { join as pjoin } from "node:path";
const tree = process.argv[2]!; const tier = process.argv[3] ?? "rough";
const seeds = (process.argv[4] ?? "2,1987,3").split(",").map(Number);
const at = (p: string) => pjoin(tree, p);
const main = async () => {
  const { seatMen, measureNight, evenStepM } = await import(at("tests/men.reach.helpers.ts"));
  const seated = await seatMen(tier);
  const mm = (x: number) => (x * 1000).toFixed(1);
  for (const seed of seeds) {
    const n = await measureNight(seated, "night.first", seed);
    for (const who of ["Vince", "Donnie"]) {
      const ways = n.wayIn[who].ways.filter((w: any) => w.steps > 0 && !w.foreign);
      const soon = ways.filter((w: any) => evenStepM(w) > 0.06);
      console.log(`seed ${seed} ${who}: ways ${ways.length}, with an even step over 60 mm ${soon.length}; of all ways: drawn way minus counted way, largest ${mm(Math.max(...ways.map((w: any) => w.wayM - w.closedM)))} mm`);
      for (const w of soon) {
        const drawn = new Set(w.on).size;
        console.log(`  ${w.at}: drawn way ${mm(w.wayM)} mm on ${drawn} steps of the clip (${w.steps} ticks moved), even ${mm(evenStepM(w))} mm, longest ${mm(w.mostM)} mm, over 60: ${w.over60}; counted way (home wrist to the touch) ${mm(w.closedM)} mm, late ${w.late}; the count gives ceil((${mm(w.closedM)} + 35) / 60) = ${Math.ceil((w.closedM + 0.035) / 0.06)} steps; steps the drawn way needs at 60 mm: ${Math.ceil(w.wayM / 0.06)}; wrist from home's before the way ${mm(w.startM)} mm; top stack ${mm(w.highestM)} mm over the felt; clip steps arrived on [${w.on.join(",")}]`);
      }
    }
  }
  console.log("SOON_EXIT");
};
main();
