// B3593 (3), B3601 (3): from a gag's own take (made by tools/take.mjs on the checked-out tree), takes of parts of
// its rows, for a print of each through the player's chain (src/sound/testing/takepeak.mjs). Nothing of the tree
// is written. node variants.mjs <gag take> <name> <loop ids, comma>
import fs from "node:fs";
const B = "/tmp/look/mend/b3593/takes";
const [file, name, loopsArg] = process.argv.slice(2);
const g = JSON.parse(fs.readFileSync(file, "utf8"));
const loops = loopsArg.split(",");
const count = (sound, ticks) => { const out = []; for (let t = 0; t <= ticks; t++) { const n = sound.filter((r) => r.tick < t || (t === 0 && r.tick === 0)).length; if (!out.length || out[out.length - 1][1] !== n) out.push([t, n]); } return out; };
const keysOf = new Set(g.sound.filter((r) => r.action === "play" && loops.includes(r.id)).map((r) => r.key));
const isLoopRow = (r) => loops.includes(r.id) || (r.key !== null && keysOf.has(r.key));
const isBed = (r) => typeof r.id === "string" && r.id.startsWith("bed.");
const write = (variant, keep) => {
  const sound = g.sound.filter(keep);
  const t = { ...g, preset: `${name}.${variant}`, sound, soundCount: count(sound, g.ticks) };
  fs.writeFileSync(`${B}/${name}.${variant}.take.json`, JSON.stringify(t));
  const ids = {}; for (const r of sound) ids[`${r.id}${r.action === "play" ? "" : ":" + r.action}`] = (ids[`${r.id}${r.action === "play" ? "" : ":" + r.action}`] ?? 0) + 1;
  console.log(`${name}.${variant}: ${sound.length} rows of ${g.sound.length}: ${Object.entries(ids).map(([k, v]) => (v > 1 ? `${k} x${v}` : k)).join(", ").slice(0, 400)}`);
};
write("loops", isLoopRow);
write("loops+beds", (r) => isLoopRow(r) || isBed(r));
for (const r of g.sound.filter((r) => isLoopRow(r))) console.log(`  the loop's row: ${JSON.stringify(r)}`);
