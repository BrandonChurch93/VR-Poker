// PROBE ONLY (B5706), never committed; as b5693.nights.list.probe (the same text into the same one sha256 a night), and beside it,
// of every tick's text with every `"span":<number>` taken out, an md5, one a line, into out/work/men/holds/ticks/<commit>.<seed>.txt
// (and the sha256 of that file, the night with no `span`): the nights of seeds 1, 2, 3 and 1987 by sha256. After EVERY tick the
// eight slices a world take writes (TAKE_SLICES of src/capture/worldtake.ts), as JSON, go into one hash a night.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { startNight, TAKE_SLICES } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
it("the four nights by sha256, the list of shipped lines read first", async () => {
  const list = await readTheList();
  console.log(`THE LIST: ${JSON.stringify(list).length} characters of its read`);
  for (const seed of [1, 2, 3, 1987]) {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world as unknown as Record<string, unknown> & { tick: number; game: { over: boolean } };
    const h = createHash("sha256");
    let bytes = 0;
    let spans = 0;
    const ticks: string[] = [];
    let firstSpan = -1, withSpan = 0;
    const put = () => {
      const t = `${world.tick} ` + JSON.stringify(TAKE_SLICES.map((k) => world[k])) + "\n"; bytes += t.length; h.update(t);
      const t2 = t.replace(/,"span":-?[0-9.eE+-]+/g, "").replace(/"span":-?[0-9.eE+-]+,?/g, "");
      if (t2 !== t) { withSpan++; if (firstSpan < 0) firstSpan = world.tick; }
      ticks.push(`${world.tick} ${createHash("md5").update(t2).digest("hex")}`);
    };
    put();
    while (!world.game.over) { night.engine.step(1); put(); }
    for (const m of ["Sal", "Vince", "Donnie"]) for (const b of ((world.men as Record<string, { beforesLong: { span?: number }[] }>)[m]!.beforesLong)) if (b.span !== undefined) spans++;
    mkdirSync("out/work/men/holds/ticks", { recursive: true });
    const file = ticks.join("\n") + "\n";
    writeFileSync(`out/work/men/holds/ticks/${process.env.B5706_C ?? "unnamed"}.${seed}.txt`, file);
    console.log(`NIGHT seed ${seed}: over at tick ${world.tick}, ${bytes} characters hashed, entries with a span in the three long lists at the end ${spans}, sha256 ${h.digest("hex")}`);
    console.log(`NOSPAN seed ${seed}: over at tick ${world.tick}, ${ticks.length} ticks' texts, sha256 of their md5s ${createHash("sha256").update(file).digest("hex")}; ticks whose text holds a span ${withSpan}, the first ${firstSpan}`);
  }
}, 3_600_000);
