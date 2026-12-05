// B795 (2): the tests' night of a seed (startNight, as the whole-night tests call it), one row on every tick on which the row changes.
import { readFileSync, writeFileSync } from "node:fs";
import { startNight } from "../../../../../../src/capture/worldtake";
import { readTheList } from "../../../../../../src/sound/testing/listread";
const seed = Number(process.argv[2] ?? 2), out = process.argv[3]!, how = process.argv[4] ?? "tests", limit = Number(process.argv[5] ?? 80000);
const row = (0, eval)(readFileSync(new URL("./rowfn.txt", import.meta.url), "utf8")) as (w: unknown) => string;
if (how.startsWith("list")) console.log((await readTheList({ wordTimes: how !== "list-nowords" })).said);
const night = how === "tests" || how.startsWith("list") ? startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }) : startNight({ preset: "night.first", seed, mode: "capture", captions: how === "late+captions" ? true : undefined });
const w: any = night.engine.world;
const rows: [number, string][] = [[w.tick, "AT START: " + row(w)]];
if (how === "late") w.hands.autoplay = true;
let last = "";
for (let i = 0; i < limit; i++) {
  night.engine.step(1);
  const r = row(w);
  if (r !== last) { rows.push([w.tick, r]); last = r; }
  if (w.game.over) break;
}
writeFileSync(out, rows.map(([t, r]) => `${t}\t${r}`).join("\n") + "\n");
console.log(`node (${how}): seed ${w.seed} mode ${w.mode} preset ${w.preset}; ${rows.length} rows; last tick ${w.tick}; over ${w.game.over}`);
