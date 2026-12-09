// READER 5 OF 5: THE FIRST ROWS' WAITS, THE SMALL DRAW AGAINST THE CLIP'S READING. For each row: the ticks from the
// tick its sound begins to the first drawn frame with the jaw over the rest band, as the small draw read it
// (platesound.mjs --mouths: mouths.starts) and as the clip's frames read it (the plate's reader: rows[].mouth); and
// whether the ten longest waits are the same rows with the same ticks.
// node waits.mjs --live <pm20.live.json> --rows <pm-first20.read.json> [--out file.json]
import fs from "node:fs";
import { readJson, arg } from "./common.mjs";
const live = readJson(arg("--live")).mouths.starts, clip = readJson(arg("--rows")).rows;
const rows = clip.map((r) => { const l = live.find((s) => s.id === r.id && s.soundBeginsTick === r.sound.beginsTick) ?? null; return { id: r.id, begins: r.sound.beginsTick, clipTick: r.mouth?.firstOffRestTick ?? null, clipWait: r.mouth?.afterSoundBeginsTicks ?? null, smallTick: l?.jawLeavesRestTick ?? null, smallWait: l?.afterSoundBeginsTicks ?? null }; });
const ten = (k) => [...rows].filter((r) => r[k] !== null).sort((a, b) => b[k] - a[k] || a.begins - b.begins).slice(0, 10).map((r) => `${r.id} ${r[k]}`);
const a = ten("clipWait"), b = ten("smallWait");
const out = { rows: rows.length, sameTick: rows.filter((r) => r.clipTick !== null && r.clipTick === r.smallTick).length, differ: rows.filter((r) => r.clipTick !== r.smallTick), tenLongestOfTheClip: a, tenLongestOfTheSmallDraw: b, theSameTen: a.join("|") === b.join("|") };
if (arg("--out")) fs.writeFileSync(arg("--out"), JSON.stringify(out, null, 1));
console.log(`${out.sameTick} of ${out.rows} rows: the jaw leaves rest on the same tick in both readings; the ten longest waits are ${out.theSameTen ? "the same rows with the same ticks" : "NOT the same"}.`);
console.log("clip: " + a.join(", ")); console.log("small draw: " + b.join(", "));
for (const r of out.differ) console.log(`differs: ${r.id} clip ${r.clipTick} small draw ${r.smallTick}`);
