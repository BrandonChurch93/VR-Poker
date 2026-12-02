// The frame's cost, as one command: `node src/world/bench/cost.mjs` (30 s, alone on the machine).
// It draws the first seat's view once at the film tier and twice at the rough tier (1280x720, frame 33 of
// hand.before-draw) with tools/still.mjs, reads each still's record, and prints one row a still beside the aims of
// config/showcase.json, budgets.rough. Run it before and after every pass of the look and keep both prints.
// What it measures: the counters of the page (window.vrPoker.stats()) and the seconds the still took to draw, on
// whatever draws the page here (the row names it: software drawing on a machine with no graphics chip).
// What it does not measure: a headset (UNKNOWN until one has run the game), and texture memory in bytes (the
// row gives the count of textures only).
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const out = join(root, "out/work/world/cost");
mkdirSync(out, { recursive: true });
const aims = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8")).budgets.rough;
const rows = [];
for (const [name, tier] of [["film", "film"], ["rough, first", "rough"], ["rough, second", "rough"]]) {
  const png = join(out, `${name.replace(/[ ,]+/g, "-")}.png`);
  const run = spawnSync("node", ["tools/still.mjs", "--view", "room.v1", "--preset", "hand.before-draw", "--format", "1280x720", "--tier", tier, "--out", png], { cwd: root, encoding: "utf8" });
  if (run.status !== 0) {
    console.error(run.stdout + run.stderr);
    process.exit(1);
  }
  const r = JSON.parse(readFileSync(png + ".record.json", "utf8"));
  rows.push({ name, r });
}
const first = rows[0].r;
console.log(`The frame's cost at ${first.commit}, ${first.made}. Drawn by: ${first.renderer}. ${first.machine.cores} cores.`);
console.log(`View room.v1, frame ${first.frame} of ${first.preset}, 1280x720. One row a still.`);
console.log("| still | samples | draws a sample | triangles a sample | textures | programs | geometries | drawn in | loaded in |");
console.log("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
for (const { name, r } of rows) {
  const s = r.stats;
  console.log(`| ${name} | ${r.samples} | ${s.perSample.calls} | ${s.perSample.triangles} | ${s.textures} | ${s.programs} | ${s.geometries} | ${r.drawSeconds.toFixed(2)} s | ${r.loadSeconds.toFixed(1)} s |`);
}
const rough = rows[1].r.stats.perSample;
const say = (n, aim) => (n > aim ? "OVER" : "under");
console.log(`Against budgets.rough (STATED aims, recorded, no gate; kit/07): drawCalls ${rough.calls} against ${aims.drawCalls}: ${say(rough.calls, aims.drawCalls)}. triangles ${rough.triangles} against ${aims.triangles}: ${say(rough.triangles, aims.triangles)}. textureMb: not measured here (${rows[1].r.stats.textures} textures) against ${aims.textureMb}.`);
