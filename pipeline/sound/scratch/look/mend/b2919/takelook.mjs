import fs from "node:fs";
import { fromSrc } from "/home/user/workspace/VR-Poker/tools/lib/src.mjs";
const { makeWorldTake } = await fromSrc("capture", "worldtake.ts");
const cfg = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const take = makeWorldTake({ preset: "night.later", seed: cfg.seed, line: "B12.06", ticks: 248, cards: null, gag: null, captions: true });
console.log(Object.keys(take).join(","), take.startTick);
for (const r of take.sound ?? []) console.log(JSON.stringify(r).slice(0, 200));
