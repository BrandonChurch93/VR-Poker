// B3830 (3): the decodes for nothing with the row's want (the pushed branch) beside the same tool on a scratch tree
// where the player's part of a53b15bd is taken out (git apply -R of firstway.player.patch on 113a7c84). A print only.
import fs from "node:fs";
const a = JSON.parse(fs.readFileSync("/tmp/look/mend/b3783/heldlines-byplay.json", "utf8"));
const b = JSON.parse(fs.readFileSync("/tmp/look/mend/b3830/heldlines-nowant.json", "utf8"));
for (const i of [0, 3, 6]) {
  const x = a[i], y = b[i];
  const c = {}; for (const f of x.forNothing) c[f] = (c[f] || 0) + 1;
  const pre = {}; for (const f of x.forNothing) { const p = f.split(".")[0]; pre[p] = (pre[p] || 0) + 1; }
  const e = Object.entries(c).sort((p, q) => q[1] - p[1]);
  console.log(`seed ${x.seed} (decode x${x.factor}):`);
  console.log(`  with the want:    ${x.nightDecodes} decodes in the night, ${x.forNothing.length} for nothing; held ${x.held.length}; most decoded ${x.mostMb.toFixed(2)} MB`);
  console.log(`  without the want: ${y.nightDecodes} decodes in the night, ${y.forNothing.length} for nothing; held ${y.held.length}; most decoded ${y.mostMb.toFixed(2)} MB`);
  console.log(`  the want's own: ${x.nightDecodes - y.nightDecodes} more decodes, ${x.forNothing.length - y.forNothing.length} more for nothing, ${y.held.length - x.held.length} fewer lines held`);
  console.log(`  the ${x.forNothing.length} for nothing: ${e.length} different lines, ${e.filter((v) => v[1] > 1).length} of them more than once; by the id's head: ${Object.entries(pre).map((p) => p.join(" x")).join(", ")}`);
  console.log(`  each: ${e.map((v) => v.join(" x")).join(", ")}`);
}
