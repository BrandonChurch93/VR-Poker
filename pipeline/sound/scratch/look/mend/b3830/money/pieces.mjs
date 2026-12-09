// B3849: which piece the row money.drop draws at the table's speeds. The game's own forceOfSpeed, gainOfForce and
// poolOfForce (src/sound/log.ts, through tsx), the shipped list's order of the pieces (bookFromManifest) and the plan's.
// A print; nothing of the tree is written. Run in the clone's root on a tree with the table's call or without: the
// functions are the same.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const root = "/home/user/workspace/VR-Poker";
const { register } = await import(`${root}/node_modules/tsx/dist/esm/api/index.mjs`);
register();
const imp = (p) => import(pathToFileURL(`${root}/${p}`).href);
const { forceOfSpeed, gainOfForce, poolOfForce, rankedOf, useBook } = await imp("src/sound/log.ts");
const { readManifest, bookFromManifest } = await imp("src/sound/manifest.ts");
const { TUNING } = await imp("src/sound/tuning.ts");
const planned = [...rankedOf("money.drop")];
const { manifest } = readManifest(JSON.parse(fs.readFileSync(`${root}/public/audio/manifest.json`, "utf8")));
useBook(bookFromManifest(manifest));
const shipped = [...rankedOf("money.drop")];
const name = (i) => `piece ${i + 1}`;
console.log(`money.drop's pieces from soft to hard: by the shipped list ${shipped.map(name).join(", ")}; by the plan (no list read) ${planned.map(name).join(", ")}`);
console.log(`full speed for money ${TUNING.speedAtFullForce.money} m/s; softest gain ${TUNING.softestGain}; the level's seeded spread +-${TUNING.levelSpreadDb} dB`);
const say = (pool) => { const c = {}; for (const p of pool) c[p] = (c[p] || 0) + 1; return Object.entries(c).map(([p, n]) => `${name(+p)} ${n} of ${pool.length}`).join(", "); };
for (const [what, speed, gain] of [["a tossed stack", 1.48, 0.951], ["the script's put-down", 0.62, 0.393], ["dropped where the hand is", 0.64, 0.412], ["a tossed roll, first landing", 1.39, 0.878], ["the roll's bounce, 22 ticks later", 0.49, 0.363]]) {
  const force = forceOfSpeed("money.drop", speed);
  const g = gainOfForce(force);
  console.log(`${what}: ${speed} m/s, force ${force.toFixed(2)}, gain before the spread ${g.toFixed(3)} (the table's row ${gain}: ${(20 * Math.log10(gain / g)).toFixed(2)} dB from it)`);
  for (const [book, ranked] of [["shipped list", shipped], ["plan", planned]]) {
    const target = Math.round(force * (ranked.length - 1));
    console.log(`  ${book}: the force names ${name(ranked[target])}; the draw, no piece played before: ${say(poolOfForce(ranked, force, undefined))}`);
    for (const last of ranked) console.log(`    after ${name(last)}: ${say(poolOfForce(ranked, force, last))}`);
  }
}
